package show

import (
	"booking-platform/internal/models"
	"context"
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

const futureSQL = "(show_date + start_time) > (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')"

func (r *Repository) List(ctx context.Context, f Filters) ([]models.Show, int64, error) {
	q := r.db.WithContext(ctx).Model(&models.Show{})
	if f.MovieID != 0 {
		q = q.Where("movie_id = ?", f.MovieID)
	}
	if f.TheaterID != 0 {
		q = q.Where("theater_id = ?", f.TheaterID)
	}
	if f.Date != "" {
		q = q.Where("show_date = ?", f.Date)
	}
	if f.Status != "" {
		q = q.Where("status = ?", f.Status)
	}
	if f.Upcoming != nil {
		if *f.Upcoming {
			q = q.Where(futureSQL).Where("status = ?", "scheduled").Where("EXISTS (SELECT 1 FROM movies m WHERE m.id = shows.movie_id AND m.is_active)").Where("EXISTS (SELECT 1 FROM theaters t WHERE t.id = shows.theater_id AND t.is_active)")
		} else {
			q = q.Where("NOT (" + futureSQL + ")")
		}
	}
	var total int64
	rows := []models.Show{}
	if e := q.Count(&total).Error; e != nil {
		return nil, 0, e
	}
	e := q.Preload("Movie").Preload("Theater").Order("show_date, start_time, id").Offset((f.Page - 1) * f.Limit).Limit(f.Limit).Find(&rows).Error
	return rows, total, e
}
func get(db *gorm.DB, id int64, lock bool) (models.Show, error) {
	var s models.Show
	q := db
	if lock {
		q = q.Clauses(clause.Locking{Strength: "UPDATE"})
	}
	e := q.First(&s, id).Error
	if errors.Is(e, gorm.ErrRecordNotFound) {
		e = missing("Show")
	}
	return s, e
}
func (r *Repository) Get(ctx context.Context, id int64) (models.Show, error) {
	return get(r.db.WithContext(ctx).Preload("Movie").Preload("Theater"), id, false)
}
func theaterLock(tx *gorm.DB, id int64) (models.Theater, error) {
	var t models.Theater
	e := tx.Clauses(clause.Locking{Strength: "UPDATE"}).First(&t, id).Error
	if errors.Is(e, gorm.ErrRecordNotFound) {
		e = missing("Theater")
	}
	return t, e
}
func movieGet(tx *gorm.DB, id int64) (models.Movie, error) {
	var m models.Movie
	e := tx.First(&m, id).Error
	if errors.Is(e, gorm.ErrRecordNotFound) {
		e = missing("Movie")
	}
	return m, e
}
func overlap(tx *gorm.DB, s models.Show, duration int) error {
	var n int64
	e := tx.Table("shows AS s").Joins("JOIN movies m ON m.id = s.movie_id").Where("s.theater_id = ? AND s.id <> ? AND s.status = 'scheduled'", s.TheaterID, s.ID).Where("s.show_date + s.start_time < CAST(? AS date) + CAST(? AS time) + ? * interval '1 minute'", s.ShowDate.Format("2006-01-02"), s.StartTime, duration).Where("s.show_date + s.start_time + m.duration_minutes * interval '1 minute' > CAST(? AS date) + CAST(? AS time)", s.ShowDate.Format("2006-01-02"), s.StartTime).Count(&n).Error
	if e != nil {
		return e
	}
	if n > 0 {
		return conflict("Show overlaps an existing show")
	}
	if e := tx.Model(&models.Show{}).Where("theater_id = ? AND id <> ? AND show_date = ? AND start_time = ?", s.TheaterID, s.ID, s.ShowDate.Format("2006-01-02"), s.StartTime).Count(&n).Error; e != nil {
		return e
	}
	if n > 0 {
		return conflict("Show slot already exists, including cancelled shows")
	}
	return nil
}
func (r *Repository) Create(ctx context.Context, s *models.Show) error {
	return r.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		t, e := theaterLock(tx, s.TheaterID)
		if e != nil {
			return e
		}
		m, e := movieGet(tx, s.MovieID)
		if e != nil {
			return e
		}
		if !t.IsActive || !m.IsActive {
			return conflict("Movie and theater must be active")
		}
		if e = overlap(tx, *s, m.DurationMinutes); e != nil {
			return e
		}
		if e = tx.Create(s).Error; e != nil {
			return e
		}
		var seats []models.Seat
		if e = tx.Where("theater_id = ? AND is_disabled = false", t.ID).Find(&seats).Error; e != nil {
			return e
		}
		if len(seats) == 0 {
			return conflict("Theater has no enabled seats")
		}
		rows := make([]models.ShowSeat, 0, len(seats))
		for _, seat := range seats {
			rows = append(rows, models.ShowSeat{ShowID: s.ID, SeatID: seat.ID, Status: models.ShowSeatAvailable})
		}
		return tx.CreateInBatches(&rows, 500).Error
	})
}
func (r *Repository) Update(ctx context.Context, id int64, p UpdateRequest) (models.Show, error) {
	var out models.Show
	e := r.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		old, e := get(tx, id, false)
		if e != nil {
			return e
		}
		t, e := theaterLock(tx, old.TheaterID)
		if e != nil {
			return e
		}
		s, e := get(tx, id, true)
		if e != nil {
			return e
		}
		if s.Status == models.ShowCancelled {
			return conflict("Cancelled shows cannot be changed")
		}
		if !isFuture(s.ShowDate, s.StartTime) {
			return conflict("Past shows cannot be changed")
		}
		var n int64
		if e = tx.Model(&models.ShowSeat{}).Where("show_id = ? AND (status = 'booked' OR (status = 'held' AND held_until > CURRENT_TIMESTAMP))", id).Count(&n).Error; e != nil {
			return e
		}
		if n > 0 {
			return conflict("Show has active holds or booked seats")
		}
		if p.ShowDate != nil {
			s.ShowDate, e = time.Parse("2006-01-02", *p.ShowDate)
			if e != nil {
				return bad("Invalid show_date")
			}
		}
		if p.StartTime != nil {
			s.StartTime, e = normalizeTime(*p.StartTime)
			if e != nil {
				return e
			}
		}
		if p.Status != nil {
			s.Status = models.ShowStatus(*p.Status)
		}
		if s.Status == models.ShowScheduled {
			m, e := movieGet(tx, s.MovieID)
			if e != nil {
				return e
			}
			if !m.IsActive || !t.IsActive {
				return conflict("Movie and theater must be active")
			}
			if !isFuture(s.ShowDate, s.StartTime) {
				return bad("Show must be in the future")
			}
			if e = overlap(tx, s, m.DurationMinutes); e != nil {
				return e
			}
		}
		if e = tx.Model(&s).Updates(map[string]any{"show_date": s.ShowDate, "start_time": s.StartTime, "status": s.Status}).Error; e != nil {
			return e
		}
		out = s
		return nil
	})
	if e == nil {
		r.notify(id, "show.updated")
	}
	return out, e
}
func (r *Repository) Seats(ctx context.Context, id int64) (models.Show, []models.Seat, []models.ShowSeat, error) {
	s, e := r.Get(ctx, id)
	if e != nil {
		return s, nil, nil, e
	}
	cells := []models.Seat{}
	rows := []models.ShowSeat{}
	db := r.db.WithContext(ctx)
	if e = db.Where("theater_id = ?", s.TheaterID).Order("row_index,col_index").Find(&cells).Error; e != nil {
		return s, nil, nil, e
	}
	e = db.Where("show_id = ?", id).Find(&rows).Error
	return s, cells, rows, e
}
