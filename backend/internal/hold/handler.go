package hold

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
	var a *APIError
	if errors.As(e, &a) {
		response.Error(w, a.Status, a.Message)
		return
	}
	log.Printf("hold API: %v", e)
	response.Error(w, 500, "Internal server error")
}
func (h *Handler) Create(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	id, e := strconv.ParseUint(chi.URLParam(r, "id"), 10, 63)
	if e != nil || id == 0 || uint64(uint(id)) != id {
		fail(w, apiError(400, "Invalid show ID"))
		return
	}
	var p CreateRequest
	d := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20))
	d.DisallowUnknownFields()
	if e = d.Decode(&p); e != nil {
		fail(w, apiError(400, "Invalid JSON"))
		return
	}
	if d.Decode(new(any)) != io.EOF {
		fail(w, apiError(400, "Expected one JSON object"))
		return
	}
	out, e := h.service.Create(r.Context(), int64(id), p)
	if e != nil {
		fail(w, e)
		return
	}
	response.JSON(w, 201, out)
}
func (h *Handler) access(w http.ResponseWriter, r *http.Request, release bool) {
	w.Header().Set("Cache-Control", "no-store")
	out, e := h.service.Access(r.Context(), chi.URLParam(r, "id"), release)
	if e != nil {
		fail(w, e)
		return
	}
	response.JSON(w, 200, out)
}
func (h *Handler) Get(w http.ResponseWriter, r *http.Request)     { h.access(w, r, false) }
func (h *Handler) Release(w http.ResponseWriter, r *http.Request) { h.access(w, r, true) }
