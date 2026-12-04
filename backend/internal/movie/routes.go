package movie

import "github.com/go-chi/chi/v5"

func RegisterRoutes(r chi.Router, h *Handler) {
	r.Get("/movies", h.GetMovies)
	r.Get("/movies/{id}", h.GetMovieByID)
	r.Post("/movies", h.Create)
	r.Patch("/movies/{id}", h.Update)
}
