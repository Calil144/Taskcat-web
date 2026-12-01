import type { ToastMessage } from "../../contexts/ToastContext";

export default function Toast({ item, onClose }: { item: ToastMessage; onClose: (id: number) => void }) {
  return <li className={`toast toast-${item.kind}`} role={item.kind === "error" ? "alert" : "status"}>
    <span>{item.message}</span>
    <button type="button" aria-label="Fechar notificação" onClick={() => onClose(item.id)}>×</button>
  </li>;
}
