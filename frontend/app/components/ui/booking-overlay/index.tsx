import { useEffect, useRef, type ReactNode } from "react";
export function BookingOverlay({
  title,
  subtitle,
  drawer = false,
  busy = false,
  onClose,
  children,
}: {
  title: string;
  subtitle?: ReactNode;
  drawer?: boolean;
  busy?: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const previous = document.body.style.overflow;
    el.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = previous;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
      className={`fixed border-0 bg-surface text-text-primary p-0 backdrop:bg-black/40 ${drawer ? "inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-3xl" : "m-auto w-[calc(100%-2rem)] max-w-lg max-h-[90dvh] rounded-card"}`}
    >
      <div className="flex h-full flex-col">
        <header className="sticky top-0 z-10 flex items-start justify-between border-b border-border bg-surface p-4">
          <div>
            <h2 className="text-lg font-semibold">{title}</h2>
            {subtitle}
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Close"
            className="min-h-10 min-w-10 rounded-md hover:bg-surface-hover disabled:opacity-50"
          >
            ✕
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
