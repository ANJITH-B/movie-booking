package models

import "time"

// HoldDuration is how long seats stay locked during checkout.
const HoldDuration = 5 * time.Minute

type SeatHoldStatus string

const (
	HoldActive    SeatHoldStatus = "active"
	HoldConfirmed SeatHoldStatus = "confirmed" // turned into a booking
	HoldReleased  SeatHoldStatus = "released"  // user gave the seats back
	HoldExpired   SeatHoldStatus = "expired"
)

// SeatHold is a temporary lock on seats during checkout. Its UUID is the
// token the client sends back to confirm or release the hold.
type SeatHold struct {
	ID        string         `gorm:"type:uuid;primaryKey;default:gen_random_uuid()" json:"id"`
	ShowID    int64          `gorm:"not null;index" json:"show_id"`
	Phone     *string        `gorm:"size:20;index" json:"phone,omitempty"` // may be filled in at checkout
	Status    SeatHoldStatus `gorm:"size:20;not null;default:active;check:status IN ('active','confirmed','released','expired')" json:"status"`
	ExpiresAt time.Time      `gorm:"not null;index" json:"expires_at"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`

	Show  *Show          `gorm:"constraint:OnDelete:CASCADE" json:"-"`
	Items []SeatHoldItem `gorm:"foreignKey:HoldID;constraint:OnDelete:CASCADE" json:"items,omitempty"`
}

// SeatHoldItem records which show seats a hold covered.
type SeatHoldItem struct {
	ID         int64  `gorm:"primaryKey" json:"id"`
	HoldID     string `gorm:"type:uuid;not null;uniqueIndex:idx_hold_items_hold_seat" json:"hold_id"`
	ShowSeatID int64  `gorm:"not null;uniqueIndex:idx_hold_items_hold_seat;index" json:"show_seat_id"`

	ShowSeat *ShowSeat `gorm:"constraint:OnDelete:CASCADE" json:"show_seat,omitempty"`
}
