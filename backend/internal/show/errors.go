package show

import "fmt"

type APIError struct {
	Status  int
	Message string
}

func (e *APIError) Error() string { return e.Message }
func bad(s string) error          { return &APIError{400, s} }
func conflict(s string) error     { return &APIError{409, s} }
func missing(s string) error      { return &APIError{404, fmt.Sprintf("%s not found", s)} }
