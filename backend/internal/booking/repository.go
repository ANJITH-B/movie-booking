package booking

import (
	"booking-platform/internal/models"
	"context"
	"crypto/rand"
	"encoding/base32"
	"errors"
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
func load(tx *gorm.DB, id int64) (Result, error) {
	var out Result
	if e := tx.Table("bookings").Where("id=?", id).Take(&out).Error; e != nil {
		return out, e
	}
	var row struct {
		ShowID              int64
		ShowDate, StartTime string
		MovieID             int64
		Title               string
		TheaterID           int64
		Name                string
	}
	if e := tx.Table("bookings b").Select("s.id AS show_id, s.show_date::text AS show_date, s.start_time::text AS start_time, m.id AS movie_id, m.title, t.id AS theater_id, t.name").Joins("JOIN shows s ON s.id=b.show_id JOIN movies m ON m.id=s.movie_id JOIN theaters t ON t.id=s.theater_id").Where("b.id=?", id).Take(&row).Error; e != nil {
		return out, e
	}
	out.Show = Show{row.ShowID, row.ShowDate, row.StartTime, Movie{row.MovieID, row.Title}, Theater{row.TheaterID, row.Name}}
	out.Seats = []Seat{}
	e := tx.Table("booking_seats").Select("show_seat_id, seat_label AS label").Where("booking_id=?", id).Order("show_seat_id").Scan(&out.Seats).Error
	return out, e
}
func (r *Repository) Confirm(ctx context.Context, p ConfirmRequest) (Result, bool, error) {
	var out Result
	created := false
	e := r.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		var h models.SeatHold
		if e := tx.First(&h, "id=?", p.HoldID).Error; e != nil {
			if errors.Is(e, gorm.ErrRecordNotFound) {
				return apiError(404, "Hold not found")
			}
			return e
		}
		var show models.Show
		if e := tx.Clauses(clause.Locking{Strength: "UPDATE"}).First(&show, h.ShowID).Error; e != nil {
			return e
		}
		if e := tx.Clauses(clause.Locking{Strength: "UPDATE"}).First(&h, "id=?", p.HoldID).Error; e != nil {
			return e
		}
		if string(h.Status) == "confirmed" {
			var b models.Booking
			if e := tx.Where("hold_id=?", h.ID).First(&b).Error; e != nil {
				return e
			}
			if b.Phone != p.Phone || b.CustomerName != p.CustomerName {
				return apiError(409, "Hold already confirmed with different details")
			}
			var e error
			out, e = load(tx, b.ID)
			return e
		}
		var now time.Time
		if e := tx.Raw("SELECT clock_timestamp()").Scan(&now).Error; e != nil {
			return e
		}
		if string(h.Status) == "expired" || (string(h.Status) == "active" && !h.ExpiresAt.After(now)) {
			return apiError(410, "Hold expired")
		}
		if string(h.Status) != "active" {
			return apiError(409, "Hold is not active")
		}
		var count int64
		if e := tx.Table("shows s").Joins("JOIN movies m ON m.id=s.movie_id JOIN theaters t ON t.id=s.theater_id").Where("s.id=? AND s.status='scheduled' AND m.is_active AND t.is_active AND s.show_date+s.start_time > (CAST(? AS timestamptz) AT TIME ZONE 'Asia/Kolkata')", h.ShowID, now).Count(&count).Error; e != nil {
			return e
		}
		if count != 1 {
			return apiError(409, "Show is not bookable")
		}
		var items []models.SeatHoldItem
		if e := tx.Where("hold_id=?", h.ID).Find(&items).Error; e != nil {
			return e
		}
		if len(items) == 0 {
			return apiError(409, "Hold has no seats")
		}
		ids := make([]int64, 0, len(items))
		for _, i := range items {
			ids = append(ids, i.ShowSeatID)
		}
		var seats []models.ShowSeat
		if e := tx.Clauses(clause.Locking{Strength: "UPDATE"}).Preload("Seat").Where("show_id=? AND id IN ?", h.ShowID, ids).Order("id").Find(&seats).Error; e != nil {
			return e
		}
		if len(seats) != len(ids) {
			return apiError(409, "Hold seats missing")
		}
		for _, s := range seats {
			if string(s.Status) != "held" || s.HoldID == nil || *s.HoldID != h.ID || s.HeldUntil == nil || !s.HeldUntil.After(now) || s.BookingID != nil || s.Seat == nil || s.Seat.Label == nil || s.Seat.IsDisabled {
				return apiError(409, "Seat no longer belongs to hold")
			}
		}
		var b models.Booking
		for i := 0; i < 5; i++ {
			var buf [5]byte
			if _, e := rand.Read(buf[:]); e != nil {
				return e
			}
			b = models.Booking{BookingCode: base32.StdEncoding.EncodeToString(buf[:]), ShowID: h.ShowID, HoldID: &h.ID, Phone: p.Phone, CustomerName: p.CustomerName, Status: "confirmed"}
			u := tx.Clauses(clause.OnConflict{Columns: []clause.Column{{Name: "booking_code"}}, DoNothing: true}).Create(&b)
			if u.Error != nil {
				return u.Error
			}
			if u.RowsAffected == 1 {
				created = true
				break
			}
		}
		if !created {
			return apiError(503, "Could not allocate booking code; retry")
		}
		bs := make([]models.BookingSeat, 0, len(seats))
		for _, s := range seats {
			bs = append(bs, models.BookingSeat{BookingID: b.ID, ShowSeatID: s.ID, SeatLabel: *s.Seat.Label})
		}
		if e := tx.Create(&bs).Error; e != nil {
			return e
		}
		u := tx.Model(&models.ShowSeat{}).Where("show_id=? AND id IN ? AND hold_id=? AND status='held'", h.ShowID, ids, h.ID).Updates(map[string]any{"status": "booked", "hold_id": nil, "held_until": nil, "booking_id": b.ID})
		if u.Error != nil {
			return u.Error
		}
		if u.RowsAffected != int64(len(ids)) {
			return apiError(409, "Seat ownership changed")
		}
		u = tx.Model(&h).Where("status='active' AND expires_at>clock_timestamp()").Updates(map[string]any{"status": "confirmed", "phone": p.Phone})
		if u.Error != nil {
			return u.Error
		}
		if u.RowsAffected != 1 {
			return apiError(410, "Hold expired")
		}
		var e error
		out, e = load(tx, b.ID)
		return e
	})
	if e == nil && created {
		r.notify(out.Show.ID, "seats.updated")
	}
	return out, created, e
}
func (r *Repository) Lookup(ctx context.Context, p LookupRequest) (Result, error) {
	var b models.Booking
	tx := r.db.WithContext(ctx)
	if e := tx.Where("booking_code=? AND phone=?", p.BookingCode, p.Phone).First(&b).Error; e != nil {
		if errors.Is(e, gorm.ErrRecordNotFound) {
			return Result{}, apiError(404, "Booking not found")
		}
		return Result{}, e
	}
	return load(tx, b.ID)
}
