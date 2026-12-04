package theater

import "booking-platform/internal/models"

type TheaterResponse struct {
	ID       uint   `json:"id"`
	Name     string `json:"name"`
	Address  string `json:"address"`
	RowCount int    `json:"row_count"`
	ColCount int    `json:"col_count"`
	IsActive bool   `json:"is_active"`
}

func ToTheaterResponse(t models.Theater) TheaterResponse {
	return TheaterResponse{uint(t.ID), t.Name, t.Address, t.RowCount, t.ColCount, t.IsActive}
}
func ToTheaterResponses(ts []models.Theater) []TheaterResponse {
	out := make([]TheaterResponse, 0, len(ts))
	for _, t := range ts {
		out = append(out, ToTheaterResponse(t))
	}
	return out
}

type Cell struct {
	RowIndex int `json:"row_index"`
	ColIndex int `json:"col_index"`
}
type CreateRequest struct {
	Name          string `json:"name"`
	Address       string `json:"address"`
	RowCount      int    `json:"row_count"`
	ColCount      int    `json:"col_count"`
	DisabledCells []Cell `json:"disabled_cells"`
}
type UpdateRequest struct {
	Name     *string `json:"name"`
	Address  *string `json:"address"`
	IsActive *bool   `json:"is_active"`
}
type LayoutRequest struct {
	DisabledCells *[]Cell `json:"disabled_cells"`
}
type LayoutResponse struct {
	Theater TheaterResponse `json:"theater"`
	Seats   []models.Seat   `json:"seats"`
}
