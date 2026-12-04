package show

type CreateRequest struct {
	MovieID   uint   `json:"movie_id"`
	TheaterID uint   `json:"theater_id"`
	ShowDate  string `json:"show_date"`
	StartTime string `json:"start_time"`
}
type UpdateRequest struct {
	ShowDate  *string `json:"show_date"`
	StartTime *string `json:"start_time"`
	Status    *string `json:"status"`
}
type Filters struct {
	MovieID, TheaterID uint
	Date, Status       string
	Upcoming           *bool
	Page, Limit        int
}
