import { FolderOpen } from "lucide-react";
export default function StatePanel({ children }: { children: React.ReactNode }) {
  return <div className="state-panel"><FolderOpen size={32} strokeWidth={1.5} aria-hidden="true" /><p>{children}</p></div>;
}
export function LoadingState({ label = "Carregando projetos..." }: { label?: string }) {
  return <div className="loading-state" role="status" aria-live="polite"><p>{label}</p><div className="skeleton-grid" aria-hidden="true"><div className="skeleton" /><div className="skeleton" /><div className="skeleton" /></div></div>;
}
