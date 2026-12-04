package hold

import "time"

type CreateRequest struct {
	ShowSeatIDs []uint `json:"show_seat_ids"`
}
type Seat struct {
	ShowSeatID uint   `json:"show_seat_id"`
	Label      string `json:"label"`
}
type Result struct {
	ID        string    `json:"id"`
	ShowID    int64     `json:"show_id"`
	Status    string    `json:"status"`
	ExpiresAt time.Time `json:"expires_at"`
	ExpiresIn int       `json:"expires_in"`
	Seats     []Seat    `json:"seats"`
}
