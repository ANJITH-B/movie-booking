package database

import (
	"fmt"
	"log"
	"time"

	"gorm.io/gorm"

	"booking-platform/internal/models"
)

type theaterLayout struct {
	name    string
	address string
	rows    int
	cols    int
	aisles  []int // grid columns left empty as aisles
}

var seedTheaters = []theaterLayout{
	{name: "Galaxy Cinemas", address: "MG Road, Kochi", rows: 8, cols: 12, aisles: []int{3, 10}},
	{name: "Starlight Theatre", address: "Beach Road, Kozhikode", rows: 6, cols: 11, aisles: []int{6}},
}

var seedMovies = []models.Movie{
	{Title: "Monsoon Letters", Description: "Two strangers fall in love through letters left in a village post office.", DurationMinutes: 142, Language: "Malayalam", Genre: "Drama", Certificate: "U", IsActive: true},
	{Title: "Orbit Nine", Description: "A stranded crew races to repair their station before it falls out of orbit.", DurationMinutes: 158, Language: "English", Genre: "Sci-Fi", Certificate: "UA", IsActive: true},
	{Title: "The Ferry at Dawn", Description: "A ferry captain uncovers a smuggling ring on the backwaters.", DurationMinutes: 131, Language: "Malayalam", Genre: "Thriller", Certificate: "UA", IsActive: true},
	{Title: "Spice Route Express", Description: "A family road trip across India goes hilariously wrong.", DurationMinutes: 124, Language: "Hindi", Genre: "Comedy", Certificate: "U", IsActive: true},
	{Title: "Silent Harbour", Description: "A retired detective returns for one last case.", DurationMinutes: 147, Language: "Tamil", Genre: "Crime", Certificate: "A", IsActive: false},
}

var seedShowTimes = []string{"10:00:00", "13:30:00", "17:00:00", "20:30:00"}

const seedDays = 3

type sampleBooking struct {
	code   string
	phone  string
	name   string
	labels []string
}

var seedBookings = []sampleBooking{
	{code: "SEED0001", phone: "+919876500001", name: "Arjun Menon", labels: []string{"D5", "D6"}},
	{code: "SEED0002", phone: "+919876500002", name: "Priya Nair", labels: []string{"E3", "E4", "E5"}},
}

// Seed fills an empty database with sample data. It does nothing if any
// theater already exists, and runs in one transaction.
func Seed(db *gorm.DB) error {
	var count int64
	if err := db.Model(&models.Theater{}).Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		log.Println("seed: database already has data, skipping")
		return nil
	}

	return db.Transaction(func(tx *gorm.DB) error {
		theaters := make([]models.Theater, len(seedTheaters))
		for i, t := range seedTheaters {
			theaters[i] = models.Theater{
				Name:     t.name,
				Address:  t.address,
				RowCount: t.rows,
				ColCount: t.cols,
				IsActive: true,
				Seats:    buildLayout(t),
			}
		}
		if err := tx.Create(&theaters).Error; err != nil {
			return fmt.Errorf("theaters: %w", err)
		}

		movies := append([]models.Movie(nil), seedMovies...)
		if err := tx.Create(&movies).Error; err != nil {
			return fmt.Errorf("movies: %w", err)
		}
		var active []models.Movie
		for _, m := range movies {
			if m.IsActive {
				active = append(active, m)
			}
		}

		now := time.Now()
		today := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, time.UTC)
		var shows []models.Show
		for day := 0; day < seedDays; day++ {
			for ti, th := range theaters {
				for si, start := range seedShowTimes {
					shows = append(shows, models.Show{
						MovieID:   active[(day+ti+si)%len(active)].ID,
						TheaterID: th.ID,
						ShowDate:  today.AddDate(0, 0, day),
						StartTime: start,
						Status:    models.ShowScheduled,
					})
				}
			}
		}
		if err := tx.Create(&shows).Error; err != nil {
			return fmt.Errorf("shows: %w", err)
		}

		showIDs := make([]int64, len(shows))
		for i, s := range shows {
			showIDs[i] = s.ID
		}
		res := tx.Exec(`INSERT INTO show_seats (show_id, seat_id, status, updated_at)
			SELECT sh.id, s.id, 'available', now()
			FROM shows sh
			JOIN seats s ON s.theater_id = sh.theater_id AND NOT s.is_disabled
			WHERE sh.id IN ?`, showIDs)
		if res.Error != nil {
			return fmt.Errorf("show seats: %w", res.Error)
		}

		// Sample bookings on tomorrow's first show in the first theater.
		bookedShow := shows[len(theaters)*len(seedShowTimes)]
		for _, b := range seedBookings {
			if err := createBooking(tx, bookedShow.ID, b); err != nil {
				return fmt.Errorf("booking %s: %w", b.code, err)
			}
		}

		log.Printf("seed: %d theaters, %d movies, %d shows, %d show seats, %d bookings",
			len(theaters), len(movies), len(shows), res.RowsAffected, len(seedBookings))
		return nil
	})
}

// buildLayout creates one seat per grid cell. Aisle cells are disabled and
// unlabeled; seats are numbered left to right, skipping aisles (A1, A2, ...).
func buildLayout(t theaterLayout) []models.Seat {
	aisle := make(map[int]bool, len(t.aisles))
	for _, c := range t.aisles {
		aisle[c] = true
	}

	seats := make([]models.Seat, 0, t.rows*t.cols)
	for r := 1; r <= t.rows; r++ {
		rowLabel := string(rune('A' + r - 1))
		number := 0
		for c := 1; c <= t.cols; c++ {
			seat := models.Seat{RowIndex: r, ColIndex: c, RowLabel: rowLabel}
			if aisle[c] {
				seat.IsDisabled = true
			} else {
				number++
				label := fmt.Sprintf("%s%d", rowLabel, number)
				seat.Label = &label
			}
			seats = append(seats, seat)
		}
	}
	return seats
}

func createBooking(tx *gorm.DB, showID int64, b sampleBooking) error {
	var seats []struct {
		ID    int64
		Label string
	}
	if err := tx.Raw(`SELECT ss.id, s.label
		FROM show_seats ss JOIN seats s ON s.id = ss.seat_id
		WHERE ss.show_id = ? AND s.label IN ? AND ss.status = 'available'`,
		showID, b.labels).Scan(&seats).Error; err != nil {
		return err
	}
	if len(seats) != len(b.labels) {
		return fmt.Errorf("expected %d available seats %v, found %d", len(b.labels), b.labels, len(seats))
	}

	booking := models.Booking{
		BookingCode:  b.code,
		ShowID:       showID,
		Phone:        b.phone,
		CustomerName: b.name,
		Status:       models.BookingConfirmed,
	}
	if err := tx.Create(&booking).Error; err != nil {
		return err
	}

	ids := make([]int64, len(seats))
	items := make([]models.BookingSeat, len(seats))
	for i, s := range seats {
		ids[i] = s.ID
		items[i] = models.BookingSeat{BookingID: booking.ID, ShowSeatID: s.ID, SeatLabel: s.Label}
	}
	if err := tx.Create(&items).Error; err != nil {
		return err
	}
	return tx.Model(&models.ShowSeat{}).Where("id IN ?", ids).
		Updates(map[string]any{"status": models.ShowSeatBooked, "booking_id": booking.ID}).Error
}
