package show

import "github.com/go-chi/chi/v5"

func RegisterRoutes(r chi.Router, h *Handler) {
	r.Get("/shows", h.List)
	r.Post("/shows", h.Create)
	r.Get("/shows/{id}", h.Get)
	r.Patch("/shows/{id}", h.Update)
	r.Get("/shows/{id}/seats", h.Seats)
}
