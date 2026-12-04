package movie

import "errors"

var ErrMovieNotFound = errors.New("Movie not found")

type ValidationError struct{ Message string }

func (e ValidationError) Error() string { return e.Message }
