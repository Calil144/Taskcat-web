import { useContext, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Ellipsis, type LucideIcon } from "lucide-react";
import Presence from "./Presence";
import { PresenceContext } from "../../contexts/PresenceContext";
export type MenuAction = { label: string; icon: LucideIcon; onSelect: () => void; destructive?: boolean };
export default function ActionMenu({ label, actions, className = "project-menu", triggerClassName = "project-menu-trigger" }: { label: string; actions: MenuAction[]; className?: string; triggerClassName?: string }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  return <div className={className}>
    <button ref={trigger} type="button" className={triggerClassName} aria-label={label} aria-haspopup="menu" aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setOpen(value => !value)} onKeyDown={event => { if (event.key === "ArrowDown") { event.preventDefault(); setOpen(true); } }}><Ellipsis size={20} aria-hidden="true" /></button>
    <Presence>{open ? <MenuSurface id={id} label={label} actions={actions} trigger={trigger} onClose={() => setOpen(false)} /> : null}</Presence>
  </div>;
}
function MenuSurface({ id, label, actions, trigger, onClose }: { id: string; label: string; actions: MenuAction[]; trigger: React.RefObject<HTMLButtonElement | null>; onClose: () => void }) {
  const closing = useContext(PresenceContext);
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<CSSProperties>({ visibility: "hidden" });
  useLayoutEffect(() => {
    const place = () => {
      const anchor = trigger.current?.getBoundingClientRect(); const menu = ref.current;
      if (!anchor || !menu) return;
      const { width, height } = menu.getBoundingClientRect(); const margin = 12;
      const above = anchor.bottom + height + margin > window.innerHeight;
      setPosition({ left: Math.max(margin, Math.min(anchor.right - width, window.innerWidth - width - margin)), top: above ? Math.max(margin, anchor.top - height - 6) : anchor.bottom + 6, visibility: "visible", "--menu-origin": above ? "bottom right" : "top right" } as CSSProperties);
    };
    place();
    window.addEventListener("resize", place); window.addEventListener("scroll", place, true);
    return () => { window.removeEventListener("resize", place); window.removeEventListener("scroll", place, true); };
  }, [trigger]);
  useLayoutEffect(() => {
    if (position.visibility === "visible") ref.current?.querySelector<HTMLButtonElement>("button")?.focus();
  }, [position.visibility]);
  useEffect(() => {
    const outside = (event: PointerEvent) => { if (event.target instanceof Node && !ref.current?.contains(event.target) && !trigger.current?.contains(event.target)) onClose(); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [onClose, trigger]);
  return createPortal(<div ref={ref} id={id} className="action-menu" role="menu" aria-label={label} style={position} data-state={closing ? "closing" : "open"} inert={closing} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget) && event.relatedTarget !== trigger.current) onClose(); }} onKeyDown={event => {
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); onClose(); trigger.current?.focus(); }
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault(); const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button")); const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
      const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 : (index + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length;
      buttons[next]?.focus();
    }
    if (event.key === "Tab") { onClose(); trigger.current?.focus(); }
  }}>{actions.map(({ label: text, icon: Icon, onSelect, destructive }) => <button key={text} type="button" role="menuitem" data-destructive={destructive} onClick={() => { trigger.current?.focus(); onClose(); onSelect(); }}><Icon size={17} aria-hidden="true" />{text}</button>)}</div>, document.body);
}
