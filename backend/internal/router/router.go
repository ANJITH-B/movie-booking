package router

import (
	"net/http"

	"booking-platform/internal/booking"
	"booking-platform/internal/hold"
	"booking-platform/internal/movie"
	"booking-platform/internal/response"
	"booking-platform/internal/show"
	"booking-platform/internal/theater"

	"booking-platform/internal/realtime"
	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"gorm.io/gorm"
)

func New(db *gorm.DB, hub *realtime.Hub) *chi.Mux {
	r := chi.NewRouter()

	r.Use(middleware.RequestID)
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)

	r.Get("/health", func(w http.ResponseWriter, r *http.Request) {
		response.JSON(w, http.StatusOK, map[string]string{
			"status": "ok",
		})
	})

	//  Theater dependencies
	theaterRepo := theater.NewRepository(db)
	theaterService := theater.NewService(theaterRepo)
	theaterHandler := theater.NewHandler(theaterService)

	//  Movie dependencies
	movieRepo := movie.NewRepository(db)
	movieService := movie.NewService(movieRepo)
	movieHandler := movie.NewHandler(movieService)

	//  Movie dependencies
	showRepo := show.NewRepository(db, hub.Publish)
	showService := show.NewService(showRepo)
	showHandler := show.NewHandler(showService)

	//  Hold dependencies
	holdRepo := hold.NewRepository(db, hub.Publish)
	holdService := hold.NewService(holdRepo)
	holdHandler := hold.NewHandler(holdService)

	//  Booking dependencies
	bookingRepo := booking.NewRepository(db, hub.Publish)
	bookingService := booking.NewService(bookingRepo)
	bookingHandler := booking.NewHandler(bookingService)

	// Register API routes
	r.Route("/api/v1", func(r chi.Router) {
		theater.RegisterRoutes(r, theaterHandler)
		movie.RegisterRoutes(r, movieHandler)
		show.RegisterRoutes(r, showHandler)
		hold.RegisterRoutes(r, holdHandler)
		booking.RegisterRoutes(r, bookingHandler)

		hub.Register(r)
	})

	return r
}
