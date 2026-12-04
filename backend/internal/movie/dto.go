package movie

import (
	"booking-platform/internal/models"
	"encoding/json"
	"time"
)

type MovieResponse struct {
	ID              uint    `json:"id"`
	Title           string  `json:"title"`
	Description     string  `json:"description"`
	DurationMinutes int     `json:"duration_minutes"`
	Language        string  `json:"language"`
	Genre           string  `json:"genre"`
	Certificate     string  `json:"certificate"`
	PosterURL       string  `json:"poster_url"`
	ReleaseDate     *string `json:"release_date"`
	IsActive        bool    `json:"is_active"`
}

func ToMovieResponse(m models.Movie) MovieResponse {
	var date *string
	if m.ReleaseDate != nil {
		v := m.ReleaseDate.Format("2006-01-02")
		date = &v
	}
	return MovieResponse{uint(m.ID), m.Title, m.Description, m.DurationMinutes, m.Language, m.Genre, m.Certificate, m.PosterURL, date, m.IsActive}
}

type ListResponse struct {
	Data       []MovieResponse `json:"data"`
	Page       int             `json:"page"`
	Limit      int             `json:"limit"`
	Total      int64           `json:"total"`
	TotalPages int64           `json:"total_pages"`
}
type Filters struct {
	Search, Language, Genre string
	IsActive                *bool
	HasShows                *bool
	Page, Limit             int
}
type CreateRequest struct {
	Title           string  `json:"title"`
	Description     string  `json:"description"`
	DurationMinutes int     `json:"duration_minutes"`
	Language        string  `json:"language"`
	Genre           string  `json:"genre"`
	Certificate     string  `json:"certificate"`
	PosterURL       string  `json:"poster_url"`
	ReleaseDate     *string `json:"release_date"`
	IsActive        *bool   `json:"is_active"`
}
type UpdateRequest struct {
	Title           *string         `json:"title"`
	Description     *string         `json:"description"`
	DurationMinutes *int            `json:"duration_minutes"`
	Language        *string         `json:"language"`
	Genre           *string         `json:"genre"`
	Certificate     *string         `json:"certificate"`
	PosterURL       *string         `json:"poster_url"`
	ReleaseDate     json.RawMessage `json:"release_date"`
	IsActive        *bool           `json:"is_active"`
}

func parseDate(v string) (*time.Time, error) {
	d, e := time.Parse("2006-01-02", v)
	if e != nil {
		return nil, ValidationError{"release_date must be YYYY-MM-DD"}
	}
	return &d, nil
}
