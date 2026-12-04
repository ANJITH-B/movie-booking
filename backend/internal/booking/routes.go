package booking

import "github.com/go-chi/chi/v5"

func RegisterRoutes(r chi.Router, h *Handler) {
	r.Post("/bookings", h.Confirm)
	r.Post("/bookings/lookup", h.Lookup)
}
