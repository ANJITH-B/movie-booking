package theater

import "github.com/go-chi/chi/v5"

func RegisterRoutes(r chi.Router, h *Handler) {
	r.Get("/theaters", h.GetTheaters)
	r.Post("/theaters", h.Create)

	r.Get("/theaters/{id}", h.GetTheaterByID)
	r.Patch("/theaters/{id}", h.Update)

	r.Get("/theaters/{id}/layout", h.GetLayout)
	r.Put("/theaters/{id}/layout", h.PutLayout)
}
