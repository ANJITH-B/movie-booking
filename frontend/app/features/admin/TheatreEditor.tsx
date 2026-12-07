import { useState, useId, type FormEvent } from "react";
import { Info, Lock } from "lucide-react";

import { control, primary, type Theatre } from "./shared";
import { Field, Modal } from "./ui";
export function TheatreEditor({
  item,
  save,
  close,
  locked,
}: {
  item: Theatre;
  save: (t: Theatre) => void;
  close: () => void;
  locked: boolean;
}) {
  const [v, set] = useState(item);
  const [error, setError] = useState("");
  const activeHintId = useId();
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!v.name.trim() || v.disabled.length >= v.rows * v.cols) {
      setError("Enter a name and leave at least one available seat.");
      return;
    }
    save({ ...v, name: v.name.trim(), active: locked ? item.active : v.active });
  }
  return (
    <Modal title={item.id ? "Edit theatre" : "Add theatre"} onClose={close}>
      <form className="grid gap-4 p-5" onSubmit={submit}>
        <Field label="Theatre name">
          <input
            required
            className={control}
            value={v.name}
            onChange={(e) => set({ ...v, name: e.target.value })}
          />
        </Field>
        <Field label="Address">
          <input
            className={control}
            value={v.address}
            onChange={(e) => set({ ...v, address: e.target.value })}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          {(["rows", "cols"] as const).map((k) => (
            <Field key={k} label={k}>
              <input
                type="number"
                min={1}
                max={100}
                required
                disabled={!!item.id}
                className={control}
                value={v[k]}
                onChange={(e) =>
                  set({
                    ...v,
                    [k]: Math.max(1, Math.min(100, +e.target.value)),
                    disabled: [],
                  })
                }
              />
            </Field>
          ))}
        </div>
        {locked && (
          <div
            id={activeHintId}
            className="flex items-start gap-2 rounded-control bg-surface-secondary p-3 text-xs text-text-secondary"
          >
            <Info size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-medium text-text-primary">
                Layout and status are locked
              </p>
              <p>
                This theatre has ongoing or upcoming shows. Changing the seat
                layout and active status could cause scheduling conflicts.
              </p>
            </div>
          </div>
        )}
        <p className="text-sm text-text-secondary">
          {locked
            ? "Seat layout is locked because shows exist."
            : "Click cells to mark aisles or disabled seats."}
        </p>
        <div className="overflow-auto rounded-control border border-border p-3">
          <div className="mb-3 text-center text-xs text-text-secondary">
            SCREEN
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${v.cols}, 32px)`,
              gap: 4,
              width: "max-content",
              margin: "auto",
            }}
          >
            {Array.from({ length: v.rows * v.cols }, (_, i) => {
              const r = Math.floor(i / v.cols) + 1,
                c = (i % v.cols) + 1,
                key = `${r}:${c}`,
                off = v.disabled.includes(key);
              return (
                <button
                  key={key}
                  type="button"
                  disabled={locked}
                  aria-label={`Row ${r}, column ${c}`}
                  aria-pressed={off}
                  className={`h-8 rounded-sm border border-border text-xs ${off ? "bg-surface-muted text-text-muted" : "bg-accent-subtle"}`}
                  onClick={() =>
                    set({
                      ...v,
                      disabled: off
                        ? v.disabled.filter((x) => x !== key)
                        : [...v.disabled, key],
                    })
                  }
                >
                  {off ? "–" : c}
                </button>
              );
            })}
          </div>
        </div>
        <p className="text-sm">
          {v.rows * v.cols - v.disabled.length} bookable seats
        </p>
        <label
          className={`flex items-center gap-2 text-sm ${locked ? "cursor-not-allowed opacity-50" : ""}`}
          aria-describedby={locked ? activeHintId : undefined}
        >
          <input
            type="checkbox"
            disabled={locked}
            checked={locked ? item.active : v.active}
            onChange={(e) => {
              if (!locked) set({ ...v, active: e.target.checked });
            }}
          />
          Active
          {locked && (
            <Lock size={13} className="text-text-muted" aria-hidden="true" />
          )}
        </label>
        {error && <p role="alert">{error}</p>}
        <button className={primary}>Save theatre</button>
      </form>
    </Modal>
  );
}
