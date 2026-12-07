# Movie Booking

A full-stack movie ticket booking application with a customer booking flow and an admin dashboard for managing movies, theatres and shows. Seat reservations use a five-minute hold and real-time availability updates.

## Run with Docker

**Prerequisites:** Git, Docker and Docker Compose (Docker Desktop is sufficient on Windows/macOS). Ensure ports 5173, 8080 and 5432 are available.

Clone this repository, open its root directory and run:

```bash
docker compose up --build
```

No `.env` file, manual database migration, seed command, or local Go/Node installation is required. Compose supplies development defaults, waits for PostgreSQL to become healthy, and starts the backend and frontend in order. The backend runs migrations and the seed routine on startup.

## Application URLs

| Service | URL / connection |
| --- | --- |
| Customer application | http://localhost:5173 |
| Admin dashboard | http://localhost:5173/admin |
| Backend API | http://localhost:8080/api/v1 |
| Backend health | http://localhost:8080/health |
| PostgreSQL (local access) | localhost:5432 |

The admin screen is accessible directly at `/admin`. This assessment build does not implement admin authentication.
