import { CircleCheck, CircleAlert, Info, X } from "lucide-react";
import type { ToastMessage } from "../../contexts/ToastContext";
export default function Toast({ item, onClose }: { item: ToastMessage; onClose: (id: number) => void }) {
  const Icon = item.kind === "success" ? CircleCheck : item.kind === "error" ? CircleAlert : Info;
  return <li className={`toast toast-${item.kind}`} role={item.kind === "error" ? "alert" : "status"} data-state={item.closing ? "closing" : "open"} inert={item.closing}>
    <Icon size={20} aria-hidden="true" /><span>{item.message}</span><button type="button" aria-label="Fechar notificação" onClick={() => onClose(item.id)}><X size={17} aria-hidden="true" /></button>
  </li>;
}
