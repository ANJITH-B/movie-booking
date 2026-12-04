package database

import (
	"gorm.io/gorm"

	"booking-platform/internal/models"
)

func RunMigrations(db *gorm.DB) error {
	return db.AutoMigrate(
		&models.Theater{},
		&models.Movie{},
		&models.Seat{},
		&models.Show{},
		&models.SeatHold{},
		&models.Booking{},
		&models.ShowSeat{},
		&models.SeatHoldItem{},
		&models.BookingSeat{},
	)
}
