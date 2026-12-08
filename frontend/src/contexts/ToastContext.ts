import { createContext } from "react";

export type ToastKind = "success" | "error" | "info";
export interface ToastMessage { id: number; kind: ToastKind; message: string; closing?: boolean; }
export interface ToastApi { success: (message: string) => void; error: (message: string) => void; info: (message: string) => void; dismiss: (id: number) => void; }
export const ToastContext = createContext<ToastApi | null>(null);
