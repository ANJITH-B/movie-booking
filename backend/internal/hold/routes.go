package hold

import "github.com/go-chi/chi/v5"

func RegisterRoutes(r chi.Router, h *Handler) {
	r.Post("/shows/{id}/holds", h.Create)
	r.Get("/holds/{id}", h.Get)
	r.Delete("/holds/{id}", h.Release)
}
