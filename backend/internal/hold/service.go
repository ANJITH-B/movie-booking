package hold

import (
	"context"
	"regexp"
)

type Service struct{ repo *Repository }

func NewService(r *Repository) *Service { return &Service{r} }

var uuidPattern = regexp.MustCompile(`(?i)^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$`)

func (s *Service) Create(ctx context.Context, id int64, p CreateRequest) (Result, error) {
	if len(p.ShowSeatIDs) == 0 || len(p.ShowSeatIDs) > 10000 {
		return Result{}, apiError(400, "Select between 1 and 10000 seats")
	}
	seen := map[uint]bool{}
	for _, v := range p.ShowSeatIDs {
		if v == 0 || seen[v] {
			return Result{}, apiError(400, "Seat IDs must be positive and unique")
		}
		seen[v] = true
	}
	return s.repo.Create(ctx, id, p.ShowSeatIDs)
}
func (s *Service) Access(ctx context.Context, id string, release bool) (Result, error) {
	if !uuidPattern.MatchString(id) {
		return Result{}, apiError(400, "Invalid hold ID")
	}
	return s.repo.Access(ctx, id, release)
}
