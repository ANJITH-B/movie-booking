package models

import "time"

type Movie struct {
	ID              int64      `gorm:"primaryKey" json:"id"`
	Title           string     `gorm:"size:200;not null;index" json:"title"`
	Description     string     `gorm:"type:text;not null;default:''" json:"description"`
	DurationMinutes int        `gorm:"not null;check:duration_minutes > 0" json:"duration_minutes"`
	Language        string     `gorm:"size:50;not null;default:''" json:"language"`
	Genre           string     `gorm:"size:100;not null;default:''" json:"genre"`
	Certificate     string     `gorm:"size:10;not null;default:''" json:"certificate"` // e.g. U, UA, A
	PosterURL       string     `gorm:"size:500;not null;default:''" json:"poster_url"`
	ReleaseDate     *time.Time `gorm:"type:date" json:"release_date"`
	IsActive        bool       `gorm:"not null;default:true" json:"is_active"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}
