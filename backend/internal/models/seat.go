package models

import "time"

// Seat is one cell of a theater's layout template. Disabled cells are
// aisles or empty space: they keep their grid position but have no label
// and are never copied into show_seats.
type Seat struct {
	ID         int64     `gorm:"primaryKey" json:"id"`
	TheaterID  int64     `gorm:"not null;uniqueIndex:idx_seats_theater_pos;uniqueIndex:idx_seats_theater_label" json:"theater_id"`
	RowIndex   int       `gorm:"not null;uniqueIndex:idx_seats_theater_pos;check:row_index >= 1" json:"row_index"`
	ColIndex   int       `gorm:"not null;uniqueIndex:idx_seats_theater_pos;check:col_index >= 1" json:"col_index"`
	RowLabel   string    `gorm:"size:5;not null" json:"row_label"`
	Label      *string   `gorm:"size:10;uniqueIndex:idx_seats_theater_label" json:"label"` // e.g. "A5"; NULL when disabled
	IsDisabled bool      `gorm:"not null;default:false;check:chk_seats_label_disabled,(is_disabled AND label IS NULL) OR (NOT is_disabled AND label IS NOT NULL AND label <> '')" json:"is_disabled"`
	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`
}
