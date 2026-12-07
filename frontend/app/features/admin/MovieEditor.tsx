import { useState } from "react";

import { control, primary, type Movie } from "./shared";
import { Field, Modal } from "./ui";
export function MovieEditor({
  item,
  save,
  close,
}: {
  item: Movie;
  save: (m: Movie) => void;
  close: () => void;
}) {
  const [v, set] = useState(item);
  return (
    <Modal title={item.id ? "Edit movie" : "Add movie"} onClose={close}>
      <form
        className="grid gap-4 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (v.title.trim()) save({ ...v, title: v.title.trim() });
        }}
      >
        <Field label="Movie name">
          <input
            required
            className={control}
            value={v.title}
            onChange={(e) => set({ ...v, title: e.target.value })}
          />
        </Field>
        <Field label="Duration (minutes)">
          <input
            required
            type="number"
            min={1}
            max={1440}
            className={control}
            value={v.duration}
            onChange={(e) => set({ ...v, duration: +e.target.value })}
          />
        </Field>
        {(
          ["language", "genre", "certificate", "poster", "description"] as const
        ).map((k) => (
          <Field key={k} label={k}>
            <input
              className={control}
              value={v[k]}
              onChange={(e) => set({ ...v, [k]: e.target.value })}
            />
          </Field>
        ))}
        <label>
          <input
            type="checkbox"
            checked={v.active}
            onChange={(e) => set({ ...v, active: e.target.checked })}
          />{" "}
          Active
        </label>
        <button className={primary}>Save movie</button>
      </form>
    </Modal>
  );
}
