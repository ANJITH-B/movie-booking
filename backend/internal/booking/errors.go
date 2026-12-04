package booking

type APIError struct {
	Status  int
	Message string
}

func (e *APIError) Error() string    { return e.Message }
func apiError(s int, m string) error { return &APIError{s, m} }
