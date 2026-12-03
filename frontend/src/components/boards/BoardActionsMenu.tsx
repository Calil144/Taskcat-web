import { useEffect, useRef, useState } from "react";
import { Archive, Ellipsis, PaintBucket } from "lucide-react";

export default function BoardActionsMenu({ onArchivedItems, onChangeColor, canManage }: { onArchivedItems: () => void; onChangeColor: () => void; canManage: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => { if (event.target instanceof Node && !ref.current?.contains(event.target)) setOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); ref.current?.querySelector("button")?.focus(); } };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [open]);
  return <div className="board-actions-menu" ref={ref}>
    <button type="button" className="board-actions-trigger" aria-label="Ações do quadro" aria-expanded={open} onClick={() => setOpen(value => !value)}><Ellipsis size={23} /></button>
    {open && <div className="board-actions-dropdown" role="menu">
      <button type="button" role="menuitem" onClick={() => { setOpen(false); onArchivedItems(); }}><Archive size={17} />Itens Arquivados</button>
      {canManage && <button type="button" role="menuitem" onClick={() => { setOpen(false); onChangeColor(); }}><PaintBucket size={17} />Mudar Cor do Quadro</button>}
    </div>}
  </div>;
}
