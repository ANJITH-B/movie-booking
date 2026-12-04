package booking

import "time"

type ConfirmRequest struct {
	HoldID       string `json:"hold_id"`
	CustomerName string `json:"customer_name"`
	Phone        string `json:"phone"`
}
type LookupRequest struct {
	BookingCode string `json:"booking_code"`
	Phone       string `json:"phone"`
}
type Seat struct {
	ShowSeatID int64  `json:"show_seat_id"`
	Label      string `json:"label"`
}
type Movie struct {
	ID    int64  `json:"id"`
	Title string `json:"title"`
}
type Theater struct {
	ID   int64  `json:"id"`
	Name string `json:"name"`
}
type Show struct {
	ID        int64   `json:"id"`
	ShowDate  string  `json:"show_date"`
	StartTime string  `json:"start_time"`
	Movie     Movie   `json:"movie"`
	Theater   Theater `json:"theater"`
}
type Result struct {
	ID           int64     `json:"id"`
	BookingCode  string    `json:"booking_code"`
	Status       string    `json:"status"`
	CustomerName string    `json:"customer_name"`
	Phone        string    `json:"phone"`
	CreatedAt    time.Time `json:"created_at"`
	Show         Show      `json:"show" gorm:"-"`
	Seats        []Seat    `json:"seats" gorm:"-"`
}
