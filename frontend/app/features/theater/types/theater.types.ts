export interface Theater {
  id: number;
  name: string;
  address: string;
  row_count: number;
  col_count: number;
  is_active: boolean;
}

export interface TheaterCell {
  row_index: number;
  col_index: number;
}

export interface CreateTheaterRequest {
  name: string;
  address?: string;
  row_count: number;
  col_count: number;
  disabled_cells?: TheaterCell[];
}

export interface UpdateTheaterRequest {
  name?: string;
  address?: string;
  is_active?: boolean;
}

export interface UpdateTheaterLayoutRequest {
  disabled_cells: TheaterCell[];
}
