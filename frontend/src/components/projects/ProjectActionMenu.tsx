import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Archive, ArchiveRestore, Ellipsis, Info, Pencil, Trash2 } from "lucide-react";

type ProjectActionMenuProps = {
  archived?: boolean;
  onEdit?: () => void;
  onDetails?: () => void;
  onArchive?: () => void;
  onRestore?: () => void;
  onDelete: () => void;
};

export default function ProjectActionMenu({ archived = false, onEdit, onDetails, onArchive, onRestore, onDelete }: ProjectActionMenuProps) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!open) return;
    const placeMenu = () => {
      const anchor = triggerRef.current?.getBoundingClientRect();
      const menu = menuRef.current;
      if (!anchor || !menu) return;
      const { width, height } = menu.getBoundingClientRect();
      const margin = 8;
      let left = anchor.right - width;
      if (left < margin) left = Math.min(anchor.left, window.innerWidth - width - margin);
      left = Math.max(margin, Math.min(left, window.innerWidth - width - margin));
      let top = anchor.bottom + 4;
      if (top + height > window.innerHeight - margin) top = Math.max(margin, anchor.top - height - 4);
      setPosition({ top, left });
    };
    placeMenu();
    window.addEventListener("resize", placeMenu);
    window.addEventListener("scroll", placeMenu, true);
    return () => { window.removeEventListener("resize", placeMenu); window.removeEventListener("scroll", placeMenu, true); };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target) && !menuRef.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setOpen(false); triggerRef.current?.focus(); }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => { document.removeEventListener("pointerdown", onPointerDown); document.removeEventListener("keydown", onKeyDown); };
  }, [open]);

  const actions = archived
    ? [{ label: "Restaurar", Icon: ArchiveRestore, run: onRestore }, { label: "Deletar", Icon: Trash2, run: onDelete }]
    : [{ label: "Editar", Icon: Pencil, run: onEdit }, { label: "Detalhes", Icon: Info, run: onDetails }, { label: "Arquivar", Icon: Archive, run: onArchive }, { label: "Deletar", Icon: Trash2, run: onDelete }];

  return <div className="project-menu" ref={rootRef} onClick={event => event.stopPropagation()} onKeyDown={event => event.stopPropagation()}>
    <button ref={triggerRef} type="button" className="project-menu-trigger" aria-label="Ações do projeto" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(value => !value)}><Ellipsis size={21} strokeWidth={3} /></button>
    {open && createPortal(<div ref={menuRef} className="project-menu-popover" role="menu" style={position ? { top: position.top, left: position.left, visibility: "visible" } : { visibility: "hidden" }} onClick={event => event.stopPropagation()} onKeyDown={event => event.stopPropagation()}>{actions.map(({ label, Icon, run }) => <button key={label} type="button" role="menuitem" onClick={() => { setOpen(false); run?.(); }}><Icon size={17} aria-hidden="true" />{label}</button>)}</div>, document.body)}
  </div>;
}
