import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays,
  Film,
  Building2,
  Plus,
  Pencil,
  Menu,
} from "lucide-react";
import {
  type Movie,
  type Theatre,
  type Show,
  type Tab,
  dateAt,
  primary,
  secondary,
} from "~/features/admin/shared";
import { DataTable, Status, Modal, AdminFeedback } from "~/features/admin/ui";
import { MovieEditor } from "~/features/admin/MovieEditor";
import { TheatreEditor } from "~/features/admin/TheatreEditor";
import { ShowEditor } from "~/features/admin/ShowEditor";
import {
  loadAdmin,
  saveMovie,
  saveTheatre,
  saveShow,
  cancelShow,
} from "~/features/admin/api";
export default function AdminDashboard() {
  const [tab, setTab] = useState<Tab>("shows"),
    [nav, setNav] = useState(false),
    [search, setSearch] = useState(""),
    [period, setPeriod] = useState("Today");
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin", "snapshot"], queryFn: loadAdmin });
  const { movies = [], theatres = [], shows = [] } = q.data ?? {};
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function run(fn: () => Promise<unknown>, done: () => void) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await fn();
      done();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      await qc.invalidateQueries();
      setBusy(false);
    }
  }
  const [editor, setEditor] = useState<
    | { kind: "movies"; item: Movie }
    | { kind: "theatres"; item: Theatre }
    | { kind: "shows"; item: Show }
    | null
  >(null);
  const [confirm, setConfirm] = useState<Show | null>(null);
  const close = () => {
    if (!busy) {
      setEditor(null);
      setError("");
    }
  };
  const tabs = [
    { id: "shows" as const, label: "Show Management", icon: CalendarDays },
    { id: "theatres" as const, label: "Theatre Management", icon: Building2 },
    { id: "movies" as const, label: "Movie Inventory", icon: Film },
  ];
  const title = tabs.find((t) => t.id === tab)!.label;
  const match = (s: string) => s.toLowerCase().includes(search.toLowerCase());
  const filteredShows = useMemo(
    () =>
      shows
        .filter((s) => {
          const d = dateAt(),
            end =
              period === "Today"
                ? d
                : period === "Week"
                  ? dateAt(6)
                  : dateAt(29);
          return (
            s.date >= d &&
            s.date <= end &&
            `${movies.find((m) => m.id === s.movieId)?.title} ${theatres.find((t) => t.id === s.theatreId)?.name} ${s.status}`
              .toLowerCase()
              .includes(search.toLowerCase())
          );
        })
        .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)),
    [shows, movies, theatres, period, search],
  );
  const edit = (fn: () => void) => (
    <button className={secondary} onClick={fn}>
      <Pencil size={14} /> Edit
    </button>
  );
  function add() {
    if (tab === "movies")
      setEditor({
        kind: tab,
        item: {
          id: 0,
          title: "",
          duration: 120,
          language: "",
          genre: "",
          certificate: "",
          description: "",
          poster: "",
          active: true,
        },
      });
    else if (tab === "theatres")
      setEditor({
        kind: tab,
        item: {
          id: 0,
          name: "",
          address: "",
          rows: 8,
          cols: 10,
          disabled: [],
          active: true,
        },
      });
    else
      setEditor({
        kind: tab,
        item: {
          id: 0,
          movieId: 0,
          theatreId: 0,
          date: dateAt(),
          time: "",
          status: "scheduled",
        },
      });
  }
  return (
    <AdminFeedback.Provider value={{ busy, error }}>
      <div className="min-h-dvh bg-background text-text-primary md:grid md:grid-cols-[220px_1fr]">
        <aside
          className={`${nav ? "block" : "hidden"} border-r border-border bg-surface-secondary p-4 md:block`}
        >
          <div className="mb-8 flex items-center gap-2 font-semibold">
            <Film size={20} /> Cinema Admin
          </div>
          <p className="mb-2 text-xs text-text-muted">Management</p>
          <nav className="grid gap-1">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setTab(t.id);
                  setSearch("");
                  setNav(false);
                }}
                aria-current={tab === t.id ? "page" : undefined}
                className={`flex min-h-10 items-center gap-2 rounded-control px-3 text-left text-sm ${tab === t.id ? "bg-surface-active font-medium" : "text-text-secondary hover:bg-surface-hover"}`}
              >
                <t.icon size={16} />
                {t.label}
              </button>
            ))}
          </nav>
        </aside>
        <main className="min-w-0">
          <header className="flex items-center gap-3 border-b border-border px-5 py-3 text-xs text-text-secondary">
            <button
              className="md:hidden"
              aria-label="Toggle navigation"
              onClick={() => setNav(!nav)}
            >
              <Menu />
            </button>
            Workspace / {title}
            <span className="ml-auto">Admin</span>
          </header>
          <div className="grid gap-5 p-4 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-semibold">{title}</h1>
                <p className="mt-1 text-sm text-text-secondary">
                  Manage your cinema operations.
                </p>
              </div>
              <button
                className={primary}
                disabled={q.isPending || q.isError || busy}
                onClick={add}
              >
                <Plus size={16} />
                {tab === "shows"
                  ? "Schedule show"
                  : tab === "theatres"
                    ? "Add theatre"
                    : "Add movie"}
              </button>
            </div>
            <p className="text-xs text-text-muted">
              Live database · Changes persist
            </p>
            {q.isPending && <p role="status">Loading records…</p>}
            {q.isError && (
              <p role="alert">
                Unable to load records.{" "}
                <button onClick={() => q.refetch()}>Retry</button>
              </p>
            )}
            {error && (
              <p role="alert" className="text-danger-text">
                {error}
              </p>
            )}
            {tab === "shows" && (
              <>
                <div className="flex gap-2">
                  {["Today", "Week", "Month"].map((p) => (
                    <button
                      key={p}
                      aria-pressed={period === p}
                      className={`${secondary} ${period === p ? "bg-surface-active font-semibold" : ""}`}
                      onClick={() => setPeriod(p)}
                    >
                      {p}
                    </button>
                  ))}
                </div>
                <DataTable
                  key={`shows-${period}`}
                  rows={filteredShows}
                  search={search}
                  onSearch={setSearch}
                  placeholder="Search shows"
                  columns={[
                    {
                      title: "Movie",
                      render: (s) =>
                        movies.find((m) => m.id === s.movieId)?.title,
                    },
                    {
                      title: "Theatre",
                      render: (s) =>
                        theatres.find((t) => t.id === s.theatreId)?.name,
                    },
                    { title: "Date", render: (s) => s.date },
                    { title: "Time", render: (s) => s.time },
                    {
                      title: "Status",
                      render: (s) => (
                        <Status
                          active={s.status === "scheduled"}
                          label={s.status}
                        />
                      ),
                    },
                    {
                      title: "Actions",
                      render: (s) => (
                        <div className="flex gap-2">
                          {s.status === "scheduled" && (
                            <>
                              {edit(() =>
                                setEditor({ kind: "shows", item: s }),
                              )}
                              <button
                                className={secondary}
                                onClick={() => setConfirm(s)}
                              >
                                Cancel show
                              </button>
                            </>
                          )}
                        </div>
                      ),
                    },
                  ]}
                />
              </>
            )}
            {tab === "theatres" && (
              <DataTable
                key="theatres"
                rows={theatres.filter((t) => match(t.name + " " + t.address))}
                search={search}
                onSearch={setSearch}
                placeholder="Search theatres"
                columns={[
                  { title: "Theatre", render: (t) => t.name },
                  { title: "Address", render: (t) => t.address },
                  { title: "Layout", render: (t) => `${t.rows} × ${t.cols}` },
                  {
                    title: "Seats",
                    render: (t) => t.rows * t.cols - t.disabled.length,
                  },
                  {
                    title: "Status",
                    render: (t) => (
                      <Status
                        active={t.active}
                        label={t.active ? "Active" : "Inactive"}
                      />
                    ),
                  },
                  {
                    title: "Actions",
                    render: (t) =>
                      edit(() => setEditor({ kind: "theatres", item: t })),
                  },
                ]}
              />
            )}
            {tab === "movies" && (
              <DataTable
                key="movies"
                rows={movies.filter((m) => match(m.title + " " + m.language))}
                search={search}
                onSearch={setSearch}
                placeholder="Search movies"
                columns={[
                  { title: "Movie name", render: (m) => m.title },
                  { title: "Duration", render: (m) => `${m.duration} min` },
                  { title: "Language", render: (m) => m.language },
                  { title: "Genre", render: (m) => m.genre },
                  {
                    title: "Status",
                    render: (m) => (
                      <Status
                        active={m.active}
                        label={m.active ? "Active" : "Inactive"}
                      />
                    ),
                  },
                  {
                    title: "Actions",
                    render: (m) =>
                      edit(() => setEditor({ kind: "movies", item: m })),
                  },
                ]}
              />
            )}
          </div>
        </main>
        {editor?.kind === "movies" && (
          <MovieEditor
            item={editor.item}
            close={close}
            save={(m) =>
              run(
                () => saveMovie(m),
                () => setEditor(null),
              )
            }
          />
        )}
        {editor?.kind === "theatres" && (
          <TheatreEditor
            item={editor.item}
            locked={shows.some((s) => s.theatreId === editor.item.id)}
            close={close}
            save={(t) =>
              run(
                () =>
                  saveTheatre(
                    t,
                    theatres.find((x) => x.id === t.id),
                  ),
                () => setEditor(null),
              )
            }
          />
        )}
        {editor?.kind === "shows" && (
          <ShowEditor
            item={editor.item}
            movies={movies}
            theatres={theatres}
            shows={shows}
            close={close}
            save={(s) =>
              run(
                () => saveShow(s),
                () => setEditor(null),
              )
            }
          />
        )}
        {confirm && (
          <Modal title="Cancel show?" onClose={() => setConfirm(null)}>
            <div className="grid gap-4 p-5">
              <p>This will cancel the scheduled show.</p>
              <button
                className={primary}
                disabled={busy}
                onClick={() =>
                  run(
                    () => cancelShow(confirm.id),
                    () => setConfirm(null),
                  )
                }
              >
                Confirm cancellation
              </button>
              <button className={secondary} onClick={() => setConfirm(null)}>
                Keep show
              </button>
            </div>
          </Modal>
        )}
      </div>
    </AdminFeedback.Provider>
  );
}
