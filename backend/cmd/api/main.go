package main

import (
	"log"
	"net/http"

	"booking-platform/internal/config"
	"booking-platform/internal/database"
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

	// Start HTTP server
	r := router.New(db)

	log.Println("Server running on port 8080")

	if err := http.ListenAndServe(":8080", r); err != nil {
		log.Fatal(err)
	}
}
