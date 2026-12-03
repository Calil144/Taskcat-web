import { useEffect, useId, useRef, type ReactNode } from "react";
import "./Modal.css";

const openModalStack: symbol[] = [];

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: "default" | "large";
  closeOnEscape?: boolean;
  className?: string;
}

export default function Modal({ open, onClose, title, children, size = "default", closeOnEscape = true, className = "" }: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const modalId = useRef(Symbol("modal"));
  const onCloseRef = useRef(onClose);
  const escapeRef = useRef(closeOnEscape);

  useEffect(() => { onCloseRef.current = onClose; escapeRef.current = closeOnEscape; }, [onClose, closeOnEscape]);

  useEffect(() => {
    if (!open) return;
    const activeModalId = modalId.current;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    openModalStack.push(activeModalId);
    const dialog = dialogRef.current;
    const focusable = () => dialog?.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])');
    (focusable()?.[0] ?? dialog)?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && openModalStack.at(-1) === activeModalId && escapeRef.current) { event.preventDefault(); onCloseRef.current(); }
      if (event.key === "Tab" && dialog) {
        const items = Array.from(focusable() ?? []);
        if (!items.length) { event.preventDefault(); dialog.focus(); return; }
        const first = items[0], last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      const index = openModalStack.lastIndexOf(activeModalId);
      if (index >= 0) openModalStack.splice(index, 1);
      previousFocus?.focus();
    };
  }, [open]);

  if (!open) return null;
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onCloseRef.current(); }}>
    <div ref={dialogRef} className={`modal-dialog${size === "large" ? " modal-dialog-large" : ""} ${className}`.trim()} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
      <header className="modal-header"><h2 id={titleId}>{title}</h2><button type="button" className="modal-close" aria-label="Fechar" onClick={onClose}>×</button></header>
      <div className="modal-content">{children}</div>
    </div>
  </div>;
}
