package theater

import "errors"

var ErrTheaterNotFound = errors.New("theater not found")
var ErrDuplicate = errors.New("theater name already exists")
var ErrLayoutConflict = errors.New("layout cannot change after shows exist")

type ValidationError string

func (e ValidationError) Error() string { return string(e) }
