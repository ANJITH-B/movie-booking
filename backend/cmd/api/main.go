package main

import (
	"log"

	"booking-platform/internal/config"
	"booking-platform/internal/database"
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
	log.Printf("Connected to PostgreSQL: %s", version)

	// Initialize application components here
	// repository := ...
	// service := ...
	// handler := ...

	// Start HTTP server here
	log.Println("Booking API started!")
}
