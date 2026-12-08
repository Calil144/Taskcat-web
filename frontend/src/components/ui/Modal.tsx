import { useContext, useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import Presence from "./Presence";
import { PresenceContext } from "../../contexts/PresenceContext";
import "./Modal.css";

const openModalStack: symbol[] = [];
const modalElements = new Map<symbol, HTMLDivElement>();
let previousOverflow = "";
interface ModalProps { open: boolean; onClose: () => void; title: string; children: ReactNode; size?: "default" | "large"; closeOnEscape?: boolean; className?: string; }
export default function Modal(props: ModalProps) {
  return <Presence>{props.open ? <ModalSurface {...props} /> : null}</Presence>;
}
function ModalSurface({ onClose, title, children, size = "default", closeOnEscape = true, className = "" }: ModalProps) {
  const closing = useContext(PresenceContext);
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const modalId = useRef(Symbol("modal"));
  const latest = useRef({ onClose, closeOnEscape, closing });
  useEffect(() => { latest.current = { onClose, closeOnEscape, closing }; }, [onClose, closeOnEscape, closing]);
  useEffect(() => {
    const id = modalId.current;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!openModalStack.length) { previousOverflow = document.body.style.overflow; document.body.style.overflow = "hidden"; document.getElementById("root")?.setAttribute("inert", ""); }
    const previousModal = modalElements.get(openModalStack.at(-1)!);
    if (previousModal) previousModal.inert = true;
    openModalStack.push(id);
    const dialog = dialogRef.current;
    if (dialog) modalElements.set(id, dialog);
    const focusable = () => Array.from(dialog?.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])') ?? []).filter(item => item.getClientRects().length > 0);
    (dialog?.querySelector<HTMLElement>("[autofocus], input, textarea") ?? focusable()[0] ?? dialog)?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (openModalStack.at(-1) !== id) return;
      if (latest.current.closing) { if (event.key === "Tab" || event.key === "Escape") event.preventDefault(); return; }
      if (event.key === "Escape" && latest.current.closeOnEscape) { event.preventDefault(); event.stopImmediatePropagation(); latest.current.onClose(); }
      if (event.key === "Tab" && dialog) {
        const items = focusable(); const first = items[0]; const last = items.at(-1);
        if (!first || !last) { event.preventDefault(); dialog.focus(); }
        else if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
      }
    };
    const onFocus = (event: FocusEvent) => { if (openModalStack.at(-1) === id && !latest.current.closing && event.target instanceof Node && !dialog?.contains(event.target)) (focusable()[0] ?? dialog)?.focus(); };
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true); document.removeEventListener("focusin", onFocus);
      const wasTop = openModalStack.at(-1) === id;
      const index = openModalStack.lastIndexOf(id); if (index >= 0) openModalStack.splice(index, 1);
      modalElements.delete(id);
      const nextModal = modalElements.get(openModalStack.at(-1)!);
      if (nextModal && nextModal.parentElement?.dataset.state !== "closing") nextModal.inert = false;
      if (!openModalStack.length) { document.body.style.overflow = previousOverflow; document.getElementById("root")?.removeAttribute("inert"); }
      if (wasTop && previousFocus?.isConnected) previousFocus.focus();
    };
  }, []);
  return createPortal(<div className="modal-backdrop" data-state={closing ? "closing" : "open"} onMouseDown={event => { if (!closing && event.target === event.currentTarget && openModalStack.at(-1) === modalId.current) onClose(); }}>
    <div ref={dialogRef} inert={closing} className={`modal-dialog${size === "large" ? " modal-dialog-large" : ""} ${className}`.trim()} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
      <header className="modal-header"><h2 id={titleId}>{title}</h2><button type="button" className="modal-close" aria-label="Fechar" onClick={onClose}><X size={20} aria-hidden="true" /></button></header><div className="modal-content">{children}</div>
    </div>
  </div>, document.body);
}
