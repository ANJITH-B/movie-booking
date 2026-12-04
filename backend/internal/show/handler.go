package show

import (
	"booking-platform/internal/response"
	"encoding/json"
	"errors"
	"github.com/go-chi/chi/v5"
	"io"
	"log"
	"net/http"
	"strconv"
	"time"
)

type Handler struct{ service *Service }

func NewHandler(s *Service) *Handler { return &Handler{s} }
func fail(w http.ResponseWriter, e error) {
	var v *APIError
	switch {
	case errors.As(e, &v):
		response.Error(w, v.Status, e.Error())
	default:
		log.Printf("show API: %v", e)
		response.Error(w, 500, "Internal server error")
	}
}
func readID(w http.ResponseWriter, r *http.Request) (uint, bool) {
	id, e := strconv.ParseUint(chi.URLParam(r, "id"), 10, 63)
	if e != nil || id == 0 || uint64(uint(id)) != id {
		response.Error(w, 400, "Invalid show ID")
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
func (h *Handler) List(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	f := Filters{Page: 1, Limit: 10, Date: q.Get("date"), Status: q.Get("status")}
	for _, p := range []struct {
		k string
		v *uint
	}{{"movie_id", &f.MovieID}, {"theater_id", &f.TheaterID}} {
		if q.Has(p.k) {
			n, e := strconv.ParseUint(q.Get(p.k), 10, 63)
			if e != nil || n == 0 || uint64(uint(n)) != n {
				fail(w, bad("Invalid "+p.k))
				return
			}
			*p.v = uint(n)
		}
	}
	for _, p := range []struct {
		k   string
		v   *int
		max int
	}{{"page", &f.Page, 1000000}, {"limit", &f.Limit, 100}} {
		if q.Has(p.k) {
			n, e := strconv.Atoi(q.Get(p.k))
			if e != nil || n < 1 || n > p.max {
				fail(w, bad("Invalid "+p.k))
				return
			}
			*p.v = n
		}
	}
	if f.Date != "" {
		if _, e := time.Parse("2006-01-02", f.Date); e != nil {
			fail(w, bad("Invalid date"))
			return
		}
	}
	if f.Status != "" && f.Status != "scheduled" && f.Status != "cancelled" {
		fail(w, bad("Invalid status"))
		return
	}
	if q.Has("upcoming") {
		v := q.Get("upcoming")
		if v != "true" && v != "false" {
			fail(w, bad("Invalid upcoming"))
			return
		}
		b := v == "true"
		f.Upcoming = &b
	}
	v, e := h.service.List(r.Context(), f)
	if e != nil {
		fail(w, e)
		return
	}
	response.JSON(w, 200, v)
}
func (h *Handler) Get(w http.ResponseWriter, r *http.Request) {
	id, ok := readID(w, r)
	if !ok {
		return
	}
	v, e := h.service.Get(r.Context(), id)
	if e != nil {
		fail(w, e)
		return
	}
	response.JSON(w, 200, v)
}
func (h *Handler) Create(w http.ResponseWriter, r *http.Request) {
	var p CreateRequest
	if !decode(w, r, &p) {
		return
	}
	v, e := h.service.Create(r.Context(), p)
	if e != nil {
		fail(w, e)
		return
	}
	response.JSON(w, 201, v)
}
func (h *Handler) Update(w http.ResponseWriter, r *http.Request) {
	id, ok := readID(w, r)
	if !ok {
		return
	}
	var p UpdateRequest
	if !decode(w, r, &p) {
		return
	}
	v, e := h.service.Update(r.Context(), id, p)
	if e != nil {
		fail(w, e)
		return
	}
	response.JSON(w, 200, v)
}
func (h *Handler) Seats(w http.ResponseWriter, r *http.Request) {
	id, ok := readID(w, r)
	if !ok {
		return
	}
	v, e := h.service.Seats(r.Context(), id)
	if e != nil {
		fail(w, e)
		return
	}
	response.JSON(w, 200, v)
}
