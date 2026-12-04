package theater

import (
	"booking-platform/internal/response"
	"encoding/json"
	"errors"
	"github.com/go-chi/chi/v5"
	"io"
	"log"
	"net/http"
	"strconv"
)

type Handler struct{ service *Service }

func NewHandler(s *Service) *Handler { return &Handler{s} }
func fail(w http.ResponseWriter, e error) {
	var v ValidationError
	switch {
	case errors.As(e, &v):
		response.Error(w, 400, e.Error())
	case errors.Is(e, ErrTheaterNotFound):
		response.Error(w, 404, e.Error())
	case errors.Is(e, ErrDuplicate), errors.Is(e, ErrLayoutConflict):
		response.Error(w, 409, e.Error())
	default:
		log.Printf("theater API: %v", e)
		response.Error(w, 500, "Internal server error")
	}
}
func readID(w http.ResponseWriter, r *http.Request) (uint, bool) {
	id, e := strconv.ParseUint(chi.URLParam(r, "id"), 10, 63)
	if e != nil || id == 0 || uint64(uint(id)) != id {
		response.Error(w, 400, "Invalid theater ID")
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
func (h *Handler) GetTheaters(w http.ResponseWriter, r *http.Request) {
	ts, e := h.service.GetTheaters(r.Context())
	if e != nil {
		fail(w, e)
		return
	}
	response.JSON(w, 200, ToTheaterResponses(ts))
}
func (h *Handler) GetTheaterByID(w http.ResponseWriter, r *http.Request) {
	id, ok := readID(w, r)
	if !ok {
		return
	}
	t, e := h.service.GetTheaterByID(r.Context(), id)
	if e != nil {
		fail(w, e)
		return
	}
	response.JSON(w, 200, ToTheaterResponse(*t))
}
func (h *Handler) Create(w http.ResponseWriter, r *http.Request) {
	var q CreateRequest
	if !decode(w, r, &q) {
		return
	}
	t, e := h.service.Create(r.Context(), q)
	if e != nil {
		fail(w, e)
		return
	}
	w.Header().Set("Location", "/api/v1/theaters/"+strconv.FormatUint(uint64(t.ID), 10))
	response.JSON(w, 201, ToTheaterResponse(*t))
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
	t, e := h.service.Update(r.Context(), id, q)
	if e != nil {
		fail(w, e)
		return
	}
	response.JSON(w, 200, ToTheaterResponse(*t))
}
func (h *Handler) GetLayout(w http.ResponseWriter, r *http.Request) {
	id, ok := readID(w, r)
	if !ok {
		return
	}
	v, e := h.service.GetLayout(r.Context(), id)
	if e != nil {
		fail(w, e)
		return
	}
	response.JSON(w, 200, v)
}
func (h *Handler) PutLayout(w http.ResponseWriter, r *http.Request) {
	id, ok := readID(w, r)
	if !ok {
		return
	}
	var q LayoutRequest
	if !decode(w, r, &q) {
		return
	}
	v, e := h.service.PutLayout(r.Context(), id, q)
	if e != nil {
		fail(w, e)
		return
	}
	response.JSON(w, 200, v)
}
