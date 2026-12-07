export interface SeatCell {
  seat_id: number;
  show_seat_id?: number;
  row_index: number;
  col_index: number;
  row_label: string;
  label: string | null;
  is_disabled: boolean;
  status: "available" | "held" | "booked" | "disabled";
}
export interface SeatLayout {
  show_id: number;
  row_count: number;
  col_count: number;
  bookable: boolean;
  seats: SeatCell[];
}
export interface HeldSeat {
  show_seat_id: number;
  label: string;
}
export interface Hold {
  id: string;
  show_id: number;
  status: string;
  expires_at: string;
  expires_in: number;
  seats: HeldSeat[];
}
export interface ConfirmRequest {
  hold_id: string;
  customer_name: string;
  phone: string;
}
export interface Booking {
  id: number;
  booking_code: string;
  status: string;
  customer_name: string;
  phone: string;
  created_at: string;
  show: {
    id: number;
    show_date: string;
    start_time: string;
    movie: { id: number; title: string };
    theater: { id: number; name: string };
  };
  seats: HeldSeat[];
}

export interface LookupRequest {
  booking_code: string;
  phone: string;
}
