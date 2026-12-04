package models

import "time"

// Theater has exactly one hall. RowCount x ColCount is the layout grid;
// each cell is defined by a Seat.
type Theater struct {
	ID        int64     `gorm:"primaryKey" json:"id"`
	Name      string    `gorm:"size:150;not null;uniqueIndex" json:"name"`
	Address   string    `gorm:"size:255;not null;default:''" json:"address"`
	RowCount  int       `gorm:"not null;check:row_count > 0" json:"row_count"`
	ColCount  int       `gorm:"not null;check:col_count > 0" json:"col_count"`
	IsActive  bool      `gorm:"not null;default:true" json:"is_active"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`

	Seats []Seat `gorm:"constraint:OnDelete:CASCADE" json:"seats,omitempty"`
}
