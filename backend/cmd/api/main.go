package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"

	"booking-platform/internal/config"
	"booking-platform/internal/database"
	"booking-platform/internal/hold"
	"booking-platform/internal/realtime"
	"booking-platform/internal/router"
)

func main() {
	// Load configuration
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("config: %v", err)
	}

	// Connect to PostgreSQL (retries until the database is ready)
	db, err := database.Connect(cfg.DB)
	if err != nil {
		log.Fatalf("database: %v", err)
	}
	defer database.Close(db)

	// Log the server version as a startup sanity check
	var version string
	if err := db.Raw("SELECT version()").Scan(&version).Error; err != nil {
		log.Fatalf("query version: %v", err)
	}
	log.Printf("Connected to PostgreSQL")

	// Create or update tables
	if err := database.RunMigrations(db); err != nil {
		log.Fatalf("migrate: %v", err)
	}
	log.Println("Database migration completed successfully!")

	// Insert sample data (skipped when the database already has data)
	if err := database.Seed(db); err != nil {
		log.Fatalf("Database seeding failed: %v", err)
	}
	log.Println("Database seeding completed successfully!")

	hub := realtime.New(
		db,
		"http://localhost:5173",
	)
	// Start the real-time notification service
	ctx, stop := signal.NotifyContext(
		context.Background(),
		os.Interrupt,
		syscall.SIGTERM,
	)
	defer stop()

	// Start seat hold expiration worker.
	holdRepo := hold.NewRepository(db, hub.Publish)

	go hold.RunWorker(ctx, holdRepo)

	// Start HTTP server
	r := router.New(db, hub)

	log.Println("Server running on port 8080")

	if err := http.ListenAndServe(":8080", r); err != nil {
		log.Fatal(err)
	}
}
