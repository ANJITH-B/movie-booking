package theater

import (
	"booking-platform/internal/models"
	"context"
	"fmt"
	"strings"
	"unicode/utf8"
)

type Service struct{ repo *Repository }

func NewService(r *Repository) *Service { return &Service{r} }
func (s *Service) GetTheaters(ctx context.Context) ([]models.Theater, error) {
	return s.repo.FindAll(ctx)
}
func (s *Service) GetTheaterByID(ctx context.Context, id uint) (*models.Theater, error) {
	return s.repo.FindByID(ctx, id)
}
func validateName(n string) error {
	if n == "" || utf8.RuneCountInString(n) > 150 {
		return ValidationError("name must contain 1 to 150 characters")
	}
	return nil
}
func validateAddress(a string) error {
	if utf8.RuneCountInString(a) > 255 {
		return ValidationError("address must not exceed 255 characters")
	}
	return nil
}
func disabledMap(rows, cols int, cells []Cell) (map[Cell]bool, error) {
	m := map[Cell]bool{}
	for _, c := range cells {
		if c.RowIndex < 1 || c.RowIndex > rows || c.ColIndex < 1 || c.ColIndex > cols {
			return nil, ValidationError("disabled cell outside grid")
		}
		if m[c] {
			return nil, ValidationError("duplicate disabled cell")
		}
		m[c] = true
	}
	if len(m) == rows*cols {
		return nil, ValidationError("at least one enabled seat is required")
	}
	return m, nil
}
func rowLabel(n int) string {
	out := ""
	for n > 0 {
		n--
		out = string(rune('A'+n%26)) + out
		n /= 26
	}
	return out
}
func makeSeat(id uint, row, col int, disabled bool) models.Seat {
	r := rowLabel(row)
	s := models.Seat{TheaterID: int64(id), RowIndex: row, ColIndex: col, RowLabel: r, IsDisabled: disabled}
	if !disabled {
		label := fmt.Sprintf("%s%d", r, col)
		s.Label = &label
	}
	return s
}
func (s *Service) Create(ctx context.Context, q CreateRequest) (*models.Theater, error) {
	q.Name = strings.TrimSpace(q.Name)
	q.Address = strings.TrimSpace(q.Address)
	if e := validateName(q.Name); e != nil {
		return nil, e
	}
	if e := validateAddress(q.Address); e != nil {
		return nil, e
	}
	if q.RowCount < 1 || q.RowCount > 100 || q.ColCount < 1 || q.ColCount > 100 {
		return nil, ValidationError("row_count and col_count must be between 1 and 100")
	}
	m, e := disabledMap(q.RowCount, q.ColCount, q.DisabledCells)
	if e != nil {
		return nil, e
	}
	t := &models.Theater{Name: q.Name, Address: q.Address, RowCount: q.RowCount, ColCount: q.ColCount, IsActive: true}
	e = s.repo.transaction(ctx, func(r *Repository) error {
		if e := r.create(ctx, t); e != nil {
			return e
		}
		seats := make([]models.Seat, 0, q.RowCount*q.ColCount)
		for i := 1; i <= q.RowCount; i++ {
			for j := 1; j <= q.ColCount; j++ {
				seats = append(seats, makeSeat(uint(t.ID), i, j, m[Cell{i, j}]))
			}
		}
		return r.insertSeats(ctx, seats)
	})
	return t, e
}
func (s *Service) Update(ctx context.Context, id uint, q UpdateRequest) (*models.Theater, error) {
	v := map[string]any{}
	if q.Name != nil {
		n := strings.TrimSpace(*q.Name)
		if e := validateName(n); e != nil {
			return nil, e
		}
		v["name"] = n
	}
	if q.Address != nil {
		a := strings.TrimSpace(*q.Address)
		if e := validateAddress(a); e != nil {
			return nil, e
		}
		v["address"] = a
	}
	if q.IsActive != nil {
		v["is_active"] = *q.IsActive
	}
	if len(v) == 0 {
		return nil, ValidationError("at least one update field is required")
	}
	var t *models.Theater
	e := s.repo.transaction(ctx, func(r *Repository) error {
		if _, e := r.lock(ctx, id); e != nil {
			return e
		}
		if e := r.update(ctx, id, v); e != nil {
			return e
		}
		var e error
		t, e = r.FindByID(ctx, id)
		return e
	})
	return t, e
}
func (s *Service) GetLayout(ctx context.Context, id uint) (LayoutResponse, error) {
	var out LayoutResponse
	e := s.repo.transaction(ctx, func(r *Repository) error {
		t, e := r.lock(ctx, id)
		if e != nil {
			return e
		}
		seats, e := r.seats(ctx, id)
		if e != nil {
			return e
		}
		out = LayoutResponse{ToTheaterResponse(*t), seats}
		return nil
	})
	return out, e
}
func (s *Service) PutLayout(ctx context.Context, id uint, q LayoutRequest) (LayoutResponse, error) {
	var out LayoutResponse
	if q.DisabledCells == nil {
		return out, ValidationError("disabled_cells is required (use [] to enable all)")
	}
	e := s.repo.transaction(ctx, func(r *Repository) error {
		t, e := r.lock(ctx, id)
		if e != nil {
			return e
		}
		m, e := disabledMap(t.RowCount, t.ColCount, *q.DisabledCells)
		if e != nil {
			return e
		}
		seats, e := r.seats(ctx, id)
		if e != nil {
			return e
		}
		if len(seats) != t.RowCount*t.ColCount {
			return ErrLayoutConflict
		}
		changed := false
		for _, seat := range seats {
			if seat.IsDisabled != m[Cell{seat.RowIndex, seat.ColIndex}] {
				changed = true
				break
			}
		}
		if changed {
			exists, e := r.hasShows(ctx, id)
			if e != nil {
				return e
			}
			if exists {
				return ErrLayoutConflict
			}
			for _, seat := range seats {
				disabled := m[Cell{seat.RowIndex, seat.ColIndex}]
				if seat.IsDisabled == disabled {
					continue
				}
				next := makeSeat(id, seat.RowIndex, seat.ColIndex, disabled)
				next.ID = seat.ID
				if e := r.updateSeat(ctx, next); e != nil {
					return e
				}
			}
			seats, e = r.seats(ctx, id)
			if e != nil {
				return e
			}
		}
		out = LayoutResponse{ToTheaterResponse(*t), seats}
		return nil
	})
	return out, e
}
