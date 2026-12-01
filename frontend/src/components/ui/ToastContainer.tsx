import type { ToastMessage } from "../../contexts/ToastContext";
import Toast from "./Toast";

export default function ToastContainer({ items, onClose }: { items: ToastMessage[]; onClose: (id: number) => void }) {
  return <ol className="toast-container" aria-label="Notificações">{items.map(item => <Toast key={item.id} item={item} onClose={onClose} />)}</ol>;
}
