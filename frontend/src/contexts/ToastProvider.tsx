import { motionDuration } from "../utils/motion";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ToastContext, type ToastApi, type ToastKind, type ToastMessage } from "./ToastContext";
import ToastContainer from "../components/ui/ToastContainer";

export default function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastMessage[]>([]);
  const itemsRef = useRef<ToastMessage[]>([]);
  const nextId = useRef(0);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    if (!itemsRef.current.some(item => item.id === id && !item.closing)) return;
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
    const next = itemsRef.current.map(item => item.id === id ? { ...item, closing: true } : item);
    itemsRef.current = next;
    setItems(next);
    timers.current.set(id, setTimeout(() => {
      const remaining = itemsRef.current.filter(item => item.id !== id);
      itemsRef.current = remaining;
      setItems(remaining);
      timers.current.delete(id);
    }, motionDuration()));
  }, []);

  const push = useCallback((kind: ToastKind, message: string) => {
    const normalized = message.trim();
    if (!normalized) return;
    if (itemsRef.current.some(item => item.kind === kind && item.message === normalized)) return;
    const id = ++nextId.current;
    const item = { id, kind, message: normalized };
    const next = [...itemsRef.current, item];
    itemsRef.current = next;
    setItems(next);
    timers.current.set(id, setTimeout(() => dismiss(id), 4000));
  }, [dismiss]);

  useEffect(() => () => { timers.current.forEach(clearTimeout); timers.current.clear(); }, []);
  const value = useMemo<ToastApi>(() => ({ success: message => push("success", message), error: message => push("error", message), info: message => push("info", message), dismiss }), [push, dismiss]);

  return <ToastContext.Provider value={value}>{children}<ToastContainer items={items} onClose={dismiss} /></ToastContext.Provider>;
}
