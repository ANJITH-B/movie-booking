// Package database opens and configures the PostgreSQL connection via GORM.
package database

import (
	"context"
	"fmt"
	"log"
	"time"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"

	"booking-platform/internal/config"
)

const (
	connectTimeout = 30 * time.Second
	pingTimeout    = 3 * time.Second
	initialBackoff = 500 * time.Millisecond
	maxBackoff     = 5 * time.Second
)

// Connect opens a GORM connection to PostgreSQL, retrying until it is reachable.
func Connect(cfg config.DBConfig) (*gorm.DB, error) {
	// Skip GORM's ping on open; the retry loop below does it.
	db, err := gorm.Open(postgres.Open(cfg.DSN()), &gorm.Config{
		Logger:               logger.Default.LogMode(logger.Warn),
		DisableAutomaticPing: true,
	})
	if err != nil {
		return nil, fmt.Errorf("open postgres: %w", err)
	}

	sqlDB, err := db.DB()
	if err != nil {
		return nil, fmt.Errorf("get sql.DB: %w", err)
	}
	sqlDB.SetMaxOpenConns(25)
	sqlDB.SetMaxIdleConns(5)
	sqlDB.SetConnMaxLifetime(30 * time.Minute)

	ctx, cancel := context.WithTimeout(context.Background(), connectTimeout)
	defer cancel()

	backoff := initialBackoff
	for attempt := 1; ; attempt++ {
		pingCtx, pingCancel := context.WithTimeout(ctx, pingTimeout)
		err = sqlDB.PingContext(pingCtx)
		pingCancel()
		if err == nil {
			return db, nil
		}

		log.Printf("database not ready (attempt %d): %v; retrying in %s", attempt, err, backoff)

		select {
		case <-ctx.Done():
			_ = sqlDB.Close()
			return nil, fmt.Errorf("postgres at %s:%s not reachable after %s: %w",
				cfg.Host, cfg.Port, connectTimeout, err)
		case <-time.After(backoff):
		}

		backoff = min(backoff*2, maxBackoff)
	}
}

// Close closes the underlying connection pool.
func Close(db *gorm.DB) error {
	sqlDB, err := db.DB()
	if err != nil {
		return err
	}
	return sqlDB.Close()
}
