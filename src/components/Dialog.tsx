"use client";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * Native modal dialog: focus trap, Escape and focus return come from the browser. Mount to open, unmount to close.
 * `exit` keeps it mounted that many ms with [data-closing] so CSS can animate it away. Any [data-close] element inside closes it.
 */
export function Dialog({ label, onClose, className = "", exit = 0, children }: { label: string; onClose: () => void; className?: string; exit?: number; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const leaving = useRef<ReturnType<typeof setTimeout>>(undefined);
  const close = () => {
    if (!exit || matchMedia("(prefers-reduced-motion: reduce)").matches) return onClose();
    if (leaving.current) return;
    ref.current?.setAttribute("data-closing", "");
    leaving.current = setTimeout(onClose, exit);
  };
  useEffect(() => {
    const el = ref.current;
    const opener = document.activeElement as HTMLElement | null;
    // showModal() makes the whole page inert, which is slow on phones. Paint the dialog first, then make it modal.
    let task: ReturnType<typeof setTimeout> | undefined;
    if (el && !el.open) el.show();
    const frame = requestAnimationFrame(() => {
      task = setTimeout(() => {
        if (!el?.isConnected || el.matches(":modal")) return;
        const focused = document.activeElement as HTMLElement | null;
        el.removeAttribute("open");
        el.showModal();
        if (focused && el.contains(focused)) focused.focus({ preventScroll: true });
      });
    });
    return () => { cancelAnimationFrame(frame); clearTimeout(task); clearTimeout(leaving.current); leaving.current = undefined; el?.close(); opener?.focus?.({ preventScroll: true }); };
  }, []);
  return (
    <dialog ref={ref} aria-label={label} className={className}
      onKeyDown={(e) => { if (e.key === "Escape" && !e.currentTarget.matches(":modal")) close(); }}
      onCancel={(e) => { e.preventDefault(); close(); }}
      onClick={(e) => { if (e.target === e.currentTarget || (e.target as Element).closest("[data-close]")) close(); }}>
      {children}
    </dialog>
  );
}
