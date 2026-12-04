package models

import "time"

type ShowSeatStatus string

const (
	ShowSeatAvailable ShowSeatStatus = "available"
	ShowSeatHeld      ShowSeatStatus = "held"
	ShowSeatBooked    ShowSeatStatus = "booked"
)

// ShowSeat is the live state of one bookable seat for one show. Rows are
// created from the theater's enabled seats when a show is created.
//
// A seat can be taken when status = 'available', or when status = 'held'
// and held_until < now() (an expired hold), so holding seats is a single
// conditional UPDATE and expired holds need no cleanup job to be reusable.

type ShowSeat struct {
	ID        int64          `gorm:"primaryKey" json:"id"`
	ShowID    int64          `gorm:"not null;uniqueIndex:idx_show_seats_show_seat;index:idx_show_seats_show_status" json:"show_id"`
	SeatID    int64          `gorm:"not null;uniqueIndex:idx_show_seats_show_seat" json:"seat_id"`
	Status    ShowSeatStatus `gorm:"size:20;not null;default:available;index:idx_show_seats_show_status;check:status IN ('available','held','booked')" json:"status"`
	HoldID    *string        `gorm:"type:uuid;index" json:"-"`
	HeldUntil *time.Time     `json:"held_until,omitempty"`
	BookingID *int64         `gorm:"index" json:"-"`
	UpdatedAt time.Time      `json:"updated_at"`

	Show    *Show     `gorm:"constraint:OnDelete:CASCADE" json:"-"`
	Seat    *Seat     `gorm:"constraint:OnDelete:RESTRICT" json:"seat,omitempty"`
	Hold    *SeatHold `gorm:"constraint:OnDelete:SET NULL" json:"-"`
	Booking *Booking  `gorm:"constraint:OnDelete:SET NULL" json:"-"`
}
