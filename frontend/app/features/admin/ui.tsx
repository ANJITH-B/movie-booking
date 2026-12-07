import { createContext, useContext } from "react";
export const AdminFeedback = createContext({ busy: false, error: "" });
import { useState, type ReactNode } from "react";
import { Search, ChevronLeft, ChevronRight, X } from "lucide-react";
import { control, secondary, type Column } from "./shared";
export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="grid gap-1.5 text-sm font-medium">
      {label}
      {children}
    </label>
  );
}
export function Status({ active, label }: { active: boolean; label: string }) {
  return (
    <span
      className={`inline-flex rounded-sm px-2 py-1 text-xs ${active ? "bg-success-bg text-success-text" : "bg-surface-muted text-text-secondary"}`}
    >
      {label}
    </span>
  );
}
export function DataTable<T extends { id: number }>({
  rows,
  columns,
  search,
  onSearch,
  placeholder,
  className = "",
}: {
  rows: T[];
  columns: Column<T>[];
  search: string;
  onSearch: (s: string) => void;
  placeholder: string;
  className?: string;
}) {
  const [page, setPage] = useState(0),
    [size, setSize] = useState(10);
  const pages = Math.max(1, Math.ceil(rows.length / size)),
    current = Math.min(page, pages - 1);
  const visible = rows.slice(current * size, (current + 1) * size);
  return (
    <section className={`flex min-h-0 flex-col overflow-hidden rounded-card border border-border bg-surface ${className}`}>
      <div className="flex shrink-0 items-center gap-2 border-b border-border p-3">
        <Search size={16} />
        <input
          aria-label={placeholder}
          className={`${control} w-full max-w-xs`}
          placeholder={placeholder}
          value={search}
          onChange={(e) => {
            onSearch(e.target.value);
            setPage(0);
          }}
        />
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-full whitespace-nowrap text-left text-sm">
          <thead className="bg-surface-secondary text-xs text-text-secondary">
            <tr>
              {columns.map((c) => (
                <th key={c.title} scope="col" className="px-4 py-3 font-medium">
                  {c.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr
                key={row.id}
                className="border-t border-border hover:bg-surface-hover"
              >
                {columns.map((c) => (
                  <td key={c.title} className="px-4 py-3">
                    {c.render(row)}
                  </td>
                ))}
              </tr>
            ))}
            {!visible.length && (
              <tr>
                <td
                  colSpan={columns.length}
                  className="p-12 text-center text-text-secondary"
                >
                  No matching records
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-border p-3 text-xs text-text-secondary">
        <span>
          Showing {rows.length ? current * size + 1 : 0}–
          {Math.min((current + 1) * size, rows.length)} of {rows.length}
        </span>
        <div className="flex items-center gap-2">
          <label>
            Rows per page{" "}
            <select
              className={control}
              value={size}
              onChange={(e) => {
                setSize(+e.target.value);
                setPage(0);
              }}
            >
              {[5, 10, 20, 50].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <button
            aria-label="Previous page"
            className={secondary}
            disabled={!current}
            onClick={() => setPage(current - 1)}
          >
            <ChevronLeft size={16} />
          </button>
          <span>
            {current + 1} / {pages}
          </span>
          <button
            aria-label="Next page"
            className={secondary}
            disabled={current + 1 >= pages}
            onClick={() => setPage(current + 1)}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </footer>
    </section>
  );
}
export function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const { busy, error } = useContext(AdminFeedback);
  return (
    <dialog
      ref={(node) => {
        if (node && !node.open) node.showModal();
      }}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
      aria-label={title}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[min(94vw,640px)] overflow-auto rounded-card border border-border bg-surface p-0 text-text-primary backdrop:bg-black/40"
    >
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-surface p-4">
        <h2 className="font-semibold">{title}</h2>
        <button
          aria-label="Close"
          className={secondary}
          disabled={busy}
          onClick={onClose}
        >
          <X size={16} />
        </button>
      </header>
      {error && (
        <p role="alert" className="p-4 text-danger-text">
          {error}
        </p>
      )}
      <fieldset disabled={busy}>{children}</fieldset>
      {busy && (
        <p role="status" className="p-4">
          Saving…
        </p>
      )}
    </dialog>
  );
}
