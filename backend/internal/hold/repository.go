package hold

import (
	"booking-platform/internal/models"
	"context"
	"crypto/rand"
	"errors"
	"fmt"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
	"time"
)

type Repository struct {
	db      *gorm.DB
	publish func(int64, string)
}

func NewRepository(db *gorm.DB, publishers ...func(int64, string)) *Repository {
	r := &Repository{db: db}
	if len(publishers) > 0 {
		r.publish = publishers[0]
	}
	return r
}
func (r *Repository) notify(id int64, kind string) {
	if r.publish != nil {
		r.publish(id, kind)
	}
}
func lockShow(tx *gorm.DB, id int64) error {
	var s models.Show
	e := tx.Clauses(clause.Locking{Strength: "UPDATE"}).First(&s, id).Error
	if errors.Is(e, gorm.ErrRecordNotFound) {
		return apiError(404, "Show not found")
	}
	return e
}
func dbNow(tx *gorm.DB) (time.Time, error) {
	var n time.Time
	e := tx.Raw("SELECT clock_timestamp()").Scan(&n).Error
	return n, e
}

// All writers acquire the show lock before changing holds or seats.
func expire(tx *gorm.DB, id int64, now time.Time) error {
	if e := tx.Exec(`UPDATE show_seats SET status='available', hold_id=NULL, held_until=NULL, updated_at=? WHERE show_id=? AND status='held' AND hold_id IN (SELECT id FROM seat_holds WHERE show_id=? AND status='active' AND expires_at<=?)`, now, id, id, now).Error; e != nil {
		return e
	}
	return tx.Exec(`UPDATE seat_holds SET status='expired',updated_at=? WHERE show_id=? AND status='active' AND expires_at<=?`, now, id, now).Error
}
func token() (string, error) {
	var b [16]byte
	if _, e := rand.Read(b[:]); e != nil {
		return "", e
	}
	b[6] = (b[6] & 15) | 64
	b[8] = (b[8] & 63) | 128
	return fmt.Sprintf("%x-%x-%x-%x-%x", b[:4], b[4:6], b[6:8], b[8:10], b[10:]), nil
}
func (r *Repository) Create(ctx context.Context, id int64, ids []uint) (Result, error) {
	var out Result
	e := r.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if e := lockShow(tx, id); e != nil {
			return e
		}
		now, e := dbNow(tx)
		if e != nil {
			return e
		}
		var count int64
		if e = tx.Table("shows s").Joins("JOIN movies m ON m.id=s.movie_id JOIN theaters t ON t.id=s.theater_id").Where("s.id=? AND s.status='scheduled' AND m.is_active AND t.is_active AND s.show_date+s.start_time > (CAST(? AS timestamptz) AT TIME ZONE 'Asia/Kolkata')", id, now).Count(&count).Error; e != nil {
			return e
		}
		if count != 1 {
			return apiError(409, "Show is not bookable")
		}
		if e = expire(tx, id, now); e != nil {
			return e
		}
		var seats []models.ShowSeat
		if e = tx.Clauses(clause.Locking{Strength: "UPDATE"}).Where("show_id=? AND id IN ?", id, ids).Order("id").Find(&seats).Error; e != nil {
			return e
		}
		if len(seats) != len(ids) {
			return apiError(400, "Invalid show seat IDs")
		}
		for _, s := range seats {
			if s.Status != models.ShowSeatAvailable {
				return apiError(409, "One or more seats are unavailable")
			}
		}
		key, e := token()
		if e != nil {
			return e
		}
		until := now.Add(5 * time.Minute)
		h := models.SeatHold{ID: key, ShowID: id, Status: models.HoldActive, ExpiresAt: until}
		if e = tx.Create(&h).Error; e != nil {
			return e
		}
		items := make([]models.SeatHoldItem, 0, len(ids))
		for _, s := range seats {
			items = append(items, models.SeatHoldItem{HoldID: key, ShowSeatID: s.ID})
		}
		if e = tx.Create(&items).Error; e != nil {
			return e
		}
		u := tx.Model(&models.ShowSeat{}).Where("show_id=? AND id IN ? AND status='available'", id, ids).Updates(map[string]any{"status": "held", "hold_id": key, "held_until": until})
		if u.Error != nil {
			return u.Error
		}
		if u.RowsAffected != int64(len(ids)) {
			return apiError(409, "Seats unavailable")
		}
		out, e = load(tx, key, now)
		return e
	})
	if e == nil {
		r.notify(out.ShowID, "seats.updated")
	}
	return out, e
}
func load(tx *gorm.DB, key string, now time.Time) (Result, error) {
	var h models.SeatHold
	if e := tx.First(&h, "id = ?", key).Error; e != nil {
		if errors.Is(e, gorm.ErrRecordNotFound) {
			return Result{}, apiError(404, "Hold not found")
		}
		return Result{}, e
	}
	out := Result{ID: h.ID, ShowID: h.ShowID, Status: string(h.Status), ExpiresAt: h.ExpiresAt, Seats: []Seat{}}
	if h.Status == models.HoldActive && h.ExpiresAt.After(now) {
		out.ExpiresIn = int((h.ExpiresAt.Sub(now) + time.Second - 1) / time.Second)
	}
	e := tx.Table("seat_hold_items i").Select("i.show_seat_id, s.label").Joins("JOIN show_seats ss ON ss.id=i.show_seat_id JOIN seats s ON s.id=ss.seat_id").Where("i.hold_id=?", key).Order("i.show_seat_id").Scan(&out.Seats).Error
	return out, e
}
func (r *Repository) Access(ctx context.Context, key string, release bool) (Result, error) {
	var out Result
	e := r.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		var h models.SeatHold
		if e := tx.First(&h, "id = ?", key).Error; e != nil {
			if errors.Is(e, gorm.ErrRecordNotFound) {
				return apiError(404, "Hold not found")
			}
			return e
		}
		if e := lockShow(tx, h.ShowID); e != nil {
			return e
		}
		now, e := dbNow(tx)
		if e != nil {
			return e
		}
		if e = expire(tx, h.ShowID, now); e != nil {
			return e
		}
		if e = tx.First(&h, "id = ?", key).Error; e != nil {
			return e
		}
		if release && h.Status == models.HoldConfirmed {
			return apiError(409, "Confirmed hold cannot be released")
		}
		if release && h.Status == models.HoldActive {
			if e = tx.Exec("UPDATE show_seats SET status='available',hold_id=NULL,held_until=NULL,updated_at=? WHERE show_id=? AND hold_id=? AND status='held'", now, h.ShowID, key).Error; e != nil {
				return e
			}
			if e = tx.Model(&h).Update("status", "released").Error; e != nil {
				return e
			}
		}
		out, e = load(tx, key, now)
		return e
	})
	if e == nil {
		r.notify(out.ShowID, "seats.updated")
	}
	return out, e
}
func (r *Repository) Sweep(ctx context.Context) error {
	var ids []int64
	if e := r.db.WithContext(ctx).Model(&models.SeatHold{}).Where("status='active' AND expires_at<=clock_timestamp()").Distinct("show_id").Order("show_id").Pluck("show_id", &ids).Error; e != nil {
		return e
	}
	for _, id := range ids {
		if e := r.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
			if e := lockShow(tx, id); e != nil {
				return e
			}
			now, e := dbNow(tx)
			if e != nil {
				return e
			}
			return expire(tx, id, now)
		}); e != nil {
			return e
		}
		r.notify(id, "seats.updated")
	}
	return nil
}
