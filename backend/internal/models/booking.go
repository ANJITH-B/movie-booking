package models

import "time"

type BookingStatus string

const (
	BookingConfirmed BookingStatus = "confirmed"
	BookingCancelled BookingStatus = "cancelled"
)

// Booking is a confirmed reservation, identified by phone number and a
// short human-readable code (no user accounts).
type Booking struct {
	ID           int64         `gorm:"primaryKey" json:"id"`
	BookingCode  string        `gorm:"size:12;not null;uniqueIndex" json:"booking_code"`
	ShowID       int64         `gorm:"not null;index" json:"show_id"`
	HoldID       *string       `gorm:"type:uuid;uniqueIndex" json:"-"` // one booking per hold
	Phone        string        `gorm:"size:20;not null;index" json:"phone"`
	CustomerName string        `gorm:"size:100;not null;default:''" json:"customer_name"`
	Status       BookingStatus `gorm:"size:20;not null;default:confirmed;check:status IN ('confirmed','cancelled')" json:"status"`
	CreatedAt    time.Time     `json:"created_at"`
	UpdatedAt    time.Time     `json:"updated_at"`

	Show  *Show         `gorm:"constraint:OnDelete:RESTRICT" json:"show,omitempty"`
	Hold  *SeatHold     `gorm:"constraint:OnDelete:SET NULL" json:"-"`
	Seats []BookingSeat `gorm:"constraint:OnDelete:CASCADE" json:"seats,omitempty"`
}

// BookingSeat links a booking to a show seat. SeatLabel is a snapshot so
// tickets still read correctly if the layout is edited later.
type BookingSeat struct {
	ID         int64  `gorm:"primaryKey" json:"id"`
	BookingID  int64  `gorm:"not null;uniqueIndex:idx_booking_seats_booking_seat" json:"booking_id"`
	ShowSeatID int64  `gorm:"not null;uniqueIndex:idx_booking_seats_booking_seat;index" json:"show_seat_id"`
	SeatLabel  string `gorm:"size:10;not null" json:"seat_label"`

	ShowSeat *ShowSeat `gorm:"constraint:OnDelete:RESTRICT" json:"-"`
}
