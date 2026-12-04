package theater

import (
	"booking-platform/internal/models"
	"context"
	"errors"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

type Repository struct{ db *gorm.DB }

func NewRepository(db *gorm.DB) *Repository { return &Repository{db} }
func translate(err error) error {
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return ErrTheaterNotFound
	}
	var state interface{ SQLState() string }
	if errors.Is(err, gorm.ErrDuplicatedKey) || (errors.As(err, &state) && state.SQLState() == "23505") {
		return ErrDuplicate
	}
	return err
}
func (r *Repository) transaction(ctx context.Context, fn func(*Repository) error) error {
	return translate(r.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error { return fn(NewRepository(tx)) }))
}
func (r *Repository) FindAll(ctx context.Context) ([]models.Theater, error) {
	ts := make([]models.Theater, 0)
	err := r.db.WithContext(ctx).Order("id ASC").Find(&ts).Error
	return ts, err
}
func (r *Repository) FindByID(ctx context.Context, id uint) (*models.Theater, error) {
	var t models.Theater
	err := r.db.WithContext(ctx).First(&t, id).Error
	return &t, translate(err)
}
func (r *Repository) lock(ctx context.Context, id uint) (*models.Theater, error) {
	var t models.Theater
	err := r.db.WithContext(ctx).Clauses(clause.Locking{Strength: "UPDATE"}).First(&t, id).Error
	return &t, translate(err)
}
func (r *Repository) create(ctx context.Context, t *models.Theater) error {
	return translate(r.db.WithContext(ctx).Create(t).Error)
}
func (r *Repository) update(ctx context.Context, id uint, values map[string]any) error {
	return translate(r.db.WithContext(ctx).Model(&models.Theater{}).Where("id = ?", id).Updates(values).Error)
}
func (r *Repository) seats(ctx context.Context, id uint) ([]models.Seat, error) {
	s := make([]models.Seat, 0)
	err := r.db.WithContext(ctx).Where("theater_id = ?", id).Order("row_index, col_index").Find(&s).Error
	return s, err
}
func (r *Repository) insertSeats(ctx context.Context, s []models.Seat) error {
	return r.db.WithContext(ctx).CreateInBatches(&s, 200).Error
}
func (r *Repository) hasShows(ctx context.Context, id uint) (bool, error) {
	var n int64
	err := r.db.WithContext(ctx).Model(&models.Show{}).Where("theater_id = ?", id).Count(&n).Error
	return n > 0, err
}
func (r *Repository) updateSeat(ctx context.Context, s models.Seat) error {
	return r.db.WithContext(ctx).Model(&models.Seat{}).Where("id = ?", s.ID).Updates(map[string]any{"is_disabled": s.IsDisabled, "label": s.Label}).Error
}
