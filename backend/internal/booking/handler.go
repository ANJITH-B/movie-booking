package booking

import (
	"booking-platform/internal/response"
	"encoding/json"
	"errors"
	"io"
	"net/http"
)

type Handler struct{ service *Service }

func NewHandler(s *Service) *Handler { return &Handler{s} }
func fail(w http.ResponseWriter, e error) {
	var a *APIError
	if errors.As(e, &a) {
		response.Error(w, a.Status, a.Message)
		return
	}
	response.Error(w, 500, "Internal server error")
}
func decode(w http.ResponseWriter, r *http.Request, p any) bool {
	w.Header().Set("Cache-Control", "no-store")
	d := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20))
	d.DisallowUnknownFields()
	if d.Decode(p) != nil || d.Decode(new(any)) != io.EOF {
		response.Error(w, 400, "Invalid JSON")
		return false
	}
	return true
}
func (h *Handler) Confirm(w http.ResponseWriter, r *http.Request) {
	var p ConfirmRequest
	if !decode(w, r, &p) {
		return
	}
	out, created, e := h.service.Confirm(r.Context(), p)
	if e != nil {
		fail(w, e)
		return
	}
	status := 200
	if created {
		status = 201
	}
	response.JSON(w, status, out)
}
func (h *Handler) Lookup(w http.ResponseWriter, r *http.Request) {
	var p LookupRequest
	if !decode(w, r, &p) {
		return
	}
	out, e := h.service.Lookup(r.Context(), p)
	if e != nil {
		fail(w, e)
		return
	}
	response.JSON(w, 200, out)
}
