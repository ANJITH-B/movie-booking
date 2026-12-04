package movie

import (
	"booking-platform/internal/models"
	"context"
	"encoding/json"
	"strings"
	"unicode/utf8"
)

type Service struct{ repo *Repository }

func NewService(r *Repository) *Service { return &Service{r} }
func (s *Service) GetMovies(ctx context.Context, f Filters) (ListResponse, error) {
	ms, total, e := s.repo.FindAll(ctx, f)
	if e != nil {
		return ListResponse{}, e
	}
	out := make([]MovieResponse, 0, len(ms))
	for _, m := range ms {
		out = append(out, ToMovieResponse(m))
	}
	return ListResponse{out, f.Page, f.Limit, total, (total + int64(f.Limit) - 1) / int64(f.Limit)}, nil
}
func (s *Service) GetMovieByID(ctx context.Context, id uint) (*models.Movie, error) {
	return s.repo.FindByID(ctx, id)
}
func validateText(name, value string, max int, required bool) (string, error) {
	value = strings.TrimSpace(value)
	if required && value == "" {
		return "", ValidationError{name + " is required"}
	}
	if utf8.RuneCountInString(value) > max || strings.ContainsRune(value, 0) {
		return "", ValidationError{"Invalid " + name}
	}
	return value, nil
}
func validateDuration(v int) error {
	if v <= 0 {
		return ValidationError{"duration_minutes must be positive"}
	}
	return nil
}
func (s *Service) Create(ctx context.Context, q CreateRequest) (*models.Movie, error) {
	m := models.Movie{IsActive: true, DurationMinutes: q.DurationMinutes}
	if q.IsActive != nil {
		m.IsActive = *q.IsActive
	}
	if e := validateDuration(q.DurationMinutes); e != nil {
		return nil, e
	}
	for _, f := range []struct {
		name, value string
		max         int
		required    bool
		dst         *string
	}{
		{"title", q.Title, 200, true, &m.Title}, {"description", q.Description, 10000, false, &m.Description}, {"language", q.Language, 50, false, &m.Language}, {"genre", q.Genre, 100, false, &m.Genre}, {"certificate", q.Certificate, 10, false, &m.Certificate}, {"poster_url", q.PosterURL, 500, false, &m.PosterURL}} {
		v, e := validateText(f.name, f.value, f.max, f.required)
		if e != nil {
			return nil, e
		}
		*f.dst = v
	}
	if q.ReleaseDate != nil {
		d, e := parseDate(*q.ReleaseDate)
		if e != nil {
			return nil, e
		}
		m.ReleaseDate = d
	}
	if e := s.repo.Create(ctx, &m); e != nil {
		return nil, e
	}
	return &m, nil
}
func (s *Service) Update(ctx context.Context, id uint, q UpdateRequest) (*models.Movie, error) {
	fields := map[string]any{}
	for _, f := range []struct {
		name     string
		value    *string
		max      int
		required bool
	}{
		{"title", q.Title, 200, true}, {"description", q.Description, 10000, false}, {"language", q.Language, 50, false}, {"genre", q.Genre, 100, false}, {"certificate", q.Certificate, 10, false}, {"poster_url", q.PosterURL, 500, false}} {
		if f.value != nil {
			v, e := validateText(f.name, *f.value, f.max, f.required)
			if e != nil {
				return nil, e
			}
			fields[f.name] = v
		}
	}
	if q.DurationMinutes != nil {
		if e := validateDuration(*q.DurationMinutes); e != nil {
			return nil, e
		}
		fields["duration_minutes"] = *q.DurationMinutes
	}
	if q.IsActive != nil {
		fields["is_active"] = *q.IsActive
	}
	if q.ReleaseDate != nil {
		var v *string
		if e := json.Unmarshal(q.ReleaseDate, &v); e != nil {
			return nil, ValidationError{"release_date must be YYYY-MM-DD or null"}
		}
		if v == nil {
			fields["release_date"] = nil
		} else {
			d, e := parseDate(*v)
			if e != nil {
				return nil, e
			}
			fields["release_date"] = d
		}
	}
	if len(fields) == 0 {
		return nil, ValidationError{"No fields to update"}
	}
	return s.repo.Update(ctx, id, fields)
}
