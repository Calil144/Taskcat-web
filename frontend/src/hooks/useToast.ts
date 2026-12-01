import { useContext } from "react";
import { ToastContext } from "../contexts/ToastContext";

export function useToast() {
  const toast = useContext(ToastContext);
  if (!toast) throw new Error("useToast deve ser usado dentro de ToastProvider");
  return toast;
}
