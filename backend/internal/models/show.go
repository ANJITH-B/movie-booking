package models

import "time"

type ShowStatus string

const (
	ShowScheduled ShowStatus = "scheduled"
	ShowCancelled ShowStatus = "cancelled"
)

// Show is one screening of a movie. A theater has one hall, so two shows
// cannot start at the same date and time in the same theater.
type Show struct {
	ID        int64      `gorm:"primaryKey" json:"id"`
	MovieID   int64      `gorm:"not null;index" json:"movie_id"`
	TheaterID int64      `gorm:"not null;uniqueIndex:idx_shows_theater_slot" json:"theater_id"`
	ShowDate  time.Time  `gorm:"type:date;not null;uniqueIndex:idx_shows_theater_slot;index" json:"show_date"`
	StartTime string     `gorm:"type:time without time zone;not null;uniqueIndex:idx_shows_theater_slot" json:"start_time"` // "HH:MM:SS"
	Status    ShowStatus `gorm:"size:20;not null;default:scheduled;check:status IN ('scheduled','cancelled')" json:"status"`
	CreatedAt time.Time  `json:"created_at"`
	UpdatedAt time.Time  `json:"updated_at"`

	Movie   *Movie   `gorm:"constraint:OnDelete:RESTRICT" json:"movie,omitempty"`
	Theater *Theater `gorm:"constraint:OnDelete:RESTRICT" json:"theater,omitempty"`
}
