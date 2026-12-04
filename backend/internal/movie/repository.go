package movie

import (
	"booking-platform/internal/models"
	"context"
	"errors"
	"gorm.io/gorm"
	"strings"
)

type Repository struct{ db *gorm.DB }

func NewRepository(db *gorm.DB) *Repository { return &Repository{db} }
func (r *Repository) FindAll(ctx context.Context, f Filters) ([]models.Movie, int64, error) {
	q := r.db.WithContext(ctx).Model(&models.Movie{})
	if f.Search != "" {
		pattern := strings.NewReplacer("\\", "\\\\", "%", "\\%", "_", "\\_").Replace(f.Search)
		q = q.Where("title ILIKE ?", "%"+pattern+"%")
	}
	if f.Language != "" {
		q = q.Where("LOWER(language) = LOWER(?)", f.Language)
	}
	if f.Genre != "" {
		q = q.Where("LOWER(genre) = LOWER(?)", f.Genre)
	}
	if f.IsActive != nil {
		q = q.Where("is_active = ?", *f.IsActive)
	}
	var total int64
	if f.HasShows != nil {
		subQuery := r.db.WithContext(ctx).
			Table("shows AS s").
			Select("1").
			Joins("JOIN theaters AS t ON t.id = s.theater_id").
			Where("s.movie_id = movies.id").
			Where("s.status = ?", "scheduled").
			Where("t.is_active = ?", true).
			Where(`
			(s.show_date + s.start_time) >
			(CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')
		`)

		if *f.HasShows {
			q = q.Where("EXISTS (?)", subQuery)
		} else {
			q = q.Where("NOT EXISTS (?)", subQuery)
		}
	}
	if e := q.Count(&total).Error; e != nil {
		return nil, 0, e
	}
	ms := make([]models.Movie, 0)
	e := q.Order("id ASC").Offset((f.Page - 1) * f.Limit).Limit(f.Limit).Find(&ms).Error
	return ms, total, e
}
func (r *Repository) FindByID(ctx context.Context, id uint) (*models.Movie, error) {
	var m models.Movie
	e := r.db.WithContext(ctx).First(&m, id).Error
	if errors.Is(e, gorm.ErrRecordNotFound) {
		return nil, ErrMovieNotFound
	}
	if e != nil {
		return nil, e
	}
	return &m, nil
}
func (r *Repository) Create(ctx context.Context, m *models.Movie) error {
	return r.db.WithContext(ctx).Create(m).Error
}
func (r *Repository) Update(ctx context.Context, id uint, fields map[string]any) (*models.Movie, error) {
	var m models.Movie
	e := r.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		result := tx.Model(&models.Movie{}).Where("id = ?", id).Updates(fields)
		if result.Error != nil {
			return result.Error
		}
		if result.RowsAffected == 0 {
			return ErrMovieNotFound
		}
		return tx.First(&m, id).Error
	})
	if e != nil {
		return nil, e
	}
	return &m, nil
}
