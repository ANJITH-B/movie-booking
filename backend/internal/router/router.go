package router

import (
	"net/http"

	"booking-platform/internal/response"
	"booking-platform/internal/theater"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"gorm.io/gorm"
)

func New(db *gorm.DB) *chi.Mux {
	r := chi.NewRouter()

	r.Use(middleware.RequestID)
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)

	r.Get("/health", func(w http.ResponseWriter, r *http.Request) {
		response.JSON(w, http.StatusOK, map[string]string{
			"status": "ok",
		})
	})

	// Initialize Theater dependencies
	theaterRepo := theater.NewRepository(db)
	theaterService := theater.NewService(theaterRepo)
	theaterHandler := theater.NewHandler(theaterService)

	// Register API routes
	r.Route("/api/v1", func(r chi.Router) {
		theater.RegisterRoutes(r, theaterHandler)
	})

	return r
}
