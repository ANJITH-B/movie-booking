package show

import (
	"booking-platform/internal/models"
	"context"
	"time"
)

type Service struct{ repo *Repository }

func NewService(r *Repository) *Service { return &Service{r} }

var india = time.FixedZone("IST", 19800)

func normalizeTime(v string) (string, error) {
	for _, layout := range []string{"15:04", "15:04:05"} {
		if t, e := time.Parse(layout, v); e == nil {
			return t.Format("15:04:05"), nil
		}
	}
	return "", bad("Invalid start_time")
}
func isFuture(d time.Time, v string) bool {
	t, e := time.ParseInLocation("2006-01-02 15:04:05", d.Format("2006-01-02")+" "+v, india)
	return e == nil && t.After(time.Now())
}
func (s *Service) Create(ctx context.Context, p CreateRequest) (models.Show, error) {
	var row models.Show
	if p.MovieID == 0 || p.TheaterID == 0 {
		return row, bad("movie_id and theater_id are required")
	}
	d, e := time.Parse("2006-01-02", p.ShowDate)
	if e != nil {
		return row, bad("Invalid show_date")
	}
	v, e := normalizeTime(p.StartTime)
	if e != nil {
		return row, e
	}
	if !isFuture(d, v) {
		return row, bad("Show must be in the future")
	}
	row = models.Show{MovieID: int64(p.MovieID), TheaterID: int64(p.TheaterID), ShowDate: d, StartTime: v, Status: models.ShowScheduled}
	e = s.repo.Create(ctx, &row)
	return row, e
}
func (s *Service) Update(ctx context.Context, id int64, p UpdateRequest) (models.Show, error) {
	if p.ShowDate == nil && p.StartTime == nil && p.Status == nil {
		return models.Show{}, bad("No fields to update")
	}
	if p.Status != nil && *p.Status != "scheduled" && *p.Status != "cancelled" {
		return models.Show{}, bad("Invalid status")
	}
	return s.repo.Update(ctx, id, p)
}
func (s *Service) List(ctx context.Context, f Filters) (any, error) {
	rows, n, e := s.repo.List(ctx, f)
	if e != nil {
		return nil, e
	}
	return map[string]any{"data": rows, "total": n, "page": f.Page, "limit": f.Limit, "total_pages": (n + int64(f.Limit) - 1) / int64(f.Limit)}, nil
}
func (s *Service) Get(ctx context.Context, id int64) (models.Show, error) { return s.repo.Get(ctx, id) }
func (s *Service) Seats(ctx context.Context, id int64) (any, error) {
	show, cells, rows, e := s.repo.Seats(ctx, id)
	if e != nil {
		return nil, e
	}
	bySeat := map[int64]models.ShowSeat{}
	for _, r := range rows {
		bySeat[r.SeatID] = r
	}
	out := make([]map[string]any, 0, len(cells))
	now := time.Now()
	for _, c := range cells {
		v := map[string]any{"seat_id": c.ID, "row_index": c.RowIndex, "col_index": c.ColIndex, "row_label": c.RowLabel, "label": c.Label, "is_disabled": c.IsDisabled, "status": "disabled"}
		if r, ok := bySeat[c.ID]; ok && !c.IsDisabled {
			status := r.Status
			if status == models.ShowSeatHeld && r.HeldUntil != nil && !r.HeldUntil.After(now) {
				status = models.ShowSeatAvailable
			}
			v["show_seat_id"] = r.ID
			v["status"] = status
		}
		out = append(out, v)
	}
	return map[string]any{"show_id": id, "row_count": show.Theater.RowCount, "col_count": show.Theater.ColCount, "bookable": show.Status == models.ShowScheduled && isFuture(show.ShowDate, show.StartTime) && show.Movie.IsActive && show.Theater.IsActive, "seats": out}, nil
}
