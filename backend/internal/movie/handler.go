package movie

import (
	"booking-platform/internal/response"
	"encoding/json"
	"errors"
	"github.com/go-chi/chi/v5"
	"io"
	"log"
	"net/http"
	"strconv"
	"strings"
)

type Handler struct{ service *Service }

func NewHandler(s *Service) *Handler { return &Handler{s} }
func fail(w http.ResponseWriter, e error) {
	var v ValidationError
	switch {
	case errors.As(e, &v):
		response.Error(w, 400, e.Error())
	case errors.Is(e, ErrMovieNotFound):
		response.Error(w, 404, e.Error())
	default:
		log.Printf("movie API: %v", e)
		response.Error(w, 500, "Internal server error")
	}
}
func readID(w http.ResponseWriter, r *http.Request) (uint, bool) {
	id, e := strconv.ParseUint(chi.URLParam(r, "id"), 10, 63)
	if e != nil || id == 0 || uint64(uint(id)) != id {
		response.Error(w, 400, "Invalid movie ID")
		return 0, false
	}
	return uint(id), true
}
func decode(w http.ResponseWriter, r *http.Request, dst any) bool {
	r.Body = http.MaxBytesReader(w, r.Body, 1<<20)
	d := json.NewDecoder(r.Body)
	d.DisallowUnknownFields()
	if e := d.Decode(dst); e != nil {
		response.Error(w, 400, "Invalid JSON request body")
		return false
	}
	if e := d.Decode(new(any)); e != io.EOF {
		response.Error(w, 400, "Expected one JSON object")
		return false
	}
	return true
}
func (h *Handler) GetMovies(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	f := Filters{Search: strings.TrimSpace(q.Get("search")), Language: strings.TrimSpace(q.Get("language")), Genre: strings.TrimSpace(q.Get("genre")), Page: 1, Limit: 10}
	for _, p := range []struct {
		name string
		dst  *int
		max  int
	}{{"page", &f.Page, 1000000}, {"limit", &f.Limit, 100}} {
		if q.Has(p.name) {
			v, e := strconv.Atoi(q.Get(p.name))
			if e != nil || v < 1 || v > p.max {
				response.Error(w, 400, "Invalid "+p.name)
				return
			}
			*p.dst = v
		}
	}
	if q.Has("is_active") {
		v := q.Get("is_active")
		if v != "true" && v != "false" {
			response.Error(w, 400, "is_active must be true or false")
			return
		}
		b := v == "true"
		f.IsActive = &b
	}
	if q.Has("has_shows") {
		v := q.Get("has_shows")

		if v != "true" && v != "false" {
			response.Error(
				w,
				400,
				"has_shows must be true or false",
			)
			return
		}

		b := v == "true"
		f.HasShows = &b
	}
	result, e := h.service.GetMovies(r.Context(), f)
	if e != nil {
		fail(w, e)
		return
	}
	response.JSON(w, 200, result)
}
func (h *Handler) GetMovieByID(w http.ResponseWriter, r *http.Request) {
	id, ok := readID(w, r)
	if !ok {
		return
	}
	m, e := h.service.GetMovieByID(r.Context(), id)
	if e != nil {
		fail(w, e)
		return
	}
	response.JSON(w, 200, ToMovieResponse(*m))
}
func (h *Handler) Create(w http.ResponseWriter, r *http.Request) {
	var q CreateRequest
	if !decode(w, r, &q) {
		return
	}
	m, e := h.service.Create(r.Context(), q)
	if e != nil {
		fail(w, e)
		return
	}
	w.Header().Set("Location", "/api/v1/movies/"+strconv.FormatUint(uint64(m.ID), 10))
	response.JSON(w, 201, ToMovieResponse(*m))
}
func (h *Handler) Update(w http.ResponseWriter, r *http.Request) {
	id, ok := readID(w, r)
	if !ok {
		return
	}
	var q UpdateRequest
	if !decode(w, r, &q) {
		return
	}
	m, e := h.service.Update(r.Context(), id, q)
	if e != nil {
		fail(w, e)
		return
	}
	response.JSON(w, 200, ToMovieResponse(*m))
}
