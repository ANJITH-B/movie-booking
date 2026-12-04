package booking

import (
	"context"
	"regexp"
	"strings"
	"unicode/utf8"
)

type Service struct{ repo *Repository }

func NewService(r *Repository) *Service { return &Service{r} }

var uuidPattern = regexp.MustCompile(`(?i)^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$`)
var phonePattern = regexp.MustCompile(`^\+?[0-9]{7,15}$`)
var codePattern = regexp.MustCompile(`^[A-Z0-9]{1,12}$`)

func (s *Service) Confirm(ctx context.Context, p ConfirmRequest) (Result, bool, error) {
	p.HoldID = strings.TrimSpace(p.HoldID)
	p.Phone = strings.TrimSpace(p.Phone)
	p.CustomerName = strings.TrimSpace(p.CustomerName)
	if !uuidPattern.MatchString(p.HoldID) || !phonePattern.MatchString(p.Phone) || p.CustomerName == "" || utf8.RuneCountInString(p.CustomerName) > 100 {
		return Result{}, false, apiError(400, "Invalid hold ID, phone or customer name")
	}
	return s.repo.Confirm(ctx, p)
}
func (s *Service) Lookup(ctx context.Context, p LookupRequest) (Result, error) {
	p.BookingCode = strings.ToUpper(strings.TrimSpace(p.BookingCode))
	p.Phone = strings.TrimSpace(p.Phone)
	if !codePattern.MatchString(p.BookingCode) || !phonePattern.MatchString(p.Phone) {
		return Result{}, apiError(400, "Invalid booking code or phone")
	}
	return s.repo.Lookup(ctx, p)
}
