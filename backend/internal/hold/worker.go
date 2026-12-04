package hold

import (
	"context"
	"log"
	"time"
)

func RunWorker(ctx context.Context, r *Repository) {
	ticker := time.NewTicker(5 * time.Second)
	defer ticker.Stop()
	for {
		if ctx.Err() != nil {
			return
		}
		run, cancel := context.WithTimeout(ctx, 10*time.Second)
		e := r.Sweep(run)
		cancel()
		if e != nil && ctx.Err() == nil {
			log.Printf("hold expiration: %v", e)
		}
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
		}
	}
}
