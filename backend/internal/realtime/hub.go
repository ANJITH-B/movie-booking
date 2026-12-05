package realtime

import (
	"context"
	"github.com/go-chi/chi/v5"
	"github.com/gorilla/websocket"
	"gorm.io/gorm"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"sync"
	"time"
)

type Event struct {
	Type   string `json:"type"`
	ShowID int64  `json:"show_id"`
}
type Hub struct {
	mu       sync.Mutex
	rooms    map[int64]map[chan Event]struct{}
	db       *gorm.DB
	upgrader websocket.Upgrader
}

func New(db *gorm.DB, origins ...string) *Hub {
	h := &Hub{db: db, rooms: make(map[int64]map[chan Event]struct{})}
	h.upgrader = websocket.Upgrader{HandshakeTimeout: 5 * time.Second, CheckOrigin: func(r *http.Request) bool {
		o := r.Header.Get("Origin")
		if o == "" {
			return true
		}
		u, e := url.Parse(o)
		if e != nil {
			return false
		}
		if strings.EqualFold(u.Host, r.Host) {
			return true
		}
		for _, a := range origins {
			if o == a {
				return true
			}
		}
		return false
	}}
	return h
}
func (h *Hub) Publish(id int64, kind string) {
	h.mu.Lock()
	defer h.mu.Unlock()
	for c := range h.rooms[id] {
		select {
		case c <- Event{kind, id}:
		default: // Coalesce overflow into a full refresh.
			select {
			case <-c:
			default:
			}
			select {
			case c <- Event{"show.updated", id}:
			default:
			}
		}
	}
}
func (h *Hub) subscribe(id int64) chan Event {
	h.mu.Lock()
	defer h.mu.Unlock()
	c := make(chan Event, 1)
	if h.rooms[id] == nil {
		h.rooms[id] = make(map[chan Event]struct{})
	}
	h.rooms[id][c] = struct{}{}
	return c
}
func (h *Hub) unsubscribe(id int64, c chan Event) {
	h.mu.Lock()
	defer h.mu.Unlock()
	delete(h.rooms[id], c)
	if len(h.rooms[id]) == 0 {
		delete(h.rooms, id)
	}
}
func (h *Hub) Register(r chi.Router) { r.Get("/shows/{id}/ws", h.serve) }
func (h *Hub) serve(w http.ResponseWriter, r *http.Request) {
	n, e := strconv.ParseUint(chi.URLParam(r, "id"), 10, 63)
	if e != nil || n == 0 {
		http.Error(w, "Invalid show ID", 400)
		return
	}
	id := int64(n)
	var count int64
	if e = h.db.WithContext(r.Context()).Table("shows").Where("id=?", id).Count(&count).Error; e != nil {
		http.Error(w, "Database error", 500)
		return
	}
	if count == 0 {
		http.Error(w, "Show not found", 404)
		return
	}
	conn, e := h.upgrader.Upgrade(w, r, nil)
	if e != nil {
		return
	}
	defer conn.Close()
	c := h.subscribe(id)
	defer h.unsubscribe(id, c)
	ctx, cancel := context.WithCancel(r.Context())
	defer cancel()
	conn.SetReadLimit(1024)
	conn.SetReadDeadline(time.Now().Add(60 * time.Second))
	conn.SetPongHandler(func(string) error { return conn.SetReadDeadline(time.Now().Add(60 * time.Second)) })
	go func() {
		defer cancel()
		for {
			if _, _, e := conn.ReadMessage(); e != nil {
				return
			}
		}
	}()
	write := func(v Event) error { conn.SetWriteDeadline(time.Now().Add(5 * time.Second)); return conn.WriteJSON(v) }
	if write(Event{"show.updated", id}) != nil {
		return
	}
	ticker := time.NewTicker(25 * time.Second)
	defer ticker.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case v := <-c:
			if write(v) != nil {
				return
			}
		case <-ticker.C:
			if conn.WriteControl(websocket.PingMessage, nil, time.Now().Add(5*time.Second)) != nil {
				return
			}
		}
	}
}
