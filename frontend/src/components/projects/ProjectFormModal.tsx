import { useState, type FormEvent } from "react";
import Modal from "../ui/Modal";
import type { Project } from "../../types/project";

export default function ProjectFormModal({ open, project, saving, onClose, onSave }: { open: boolean; project: Project | null; saving: boolean; onClose: () => void; onSave: (name: string) => Promise<void> }) {
  const [name, setName] = useState(project?.name ?? "");
  // Remount with a project key from the page to initialize each editing session.
  async function submit(event: FormEvent) { event.preventDefault(); await onSave(name.trim()); }
  return <Modal open={open} onClose={onClose} title={project ? "Editar projeto" : "Novo projeto"}><form className="modal-form" onSubmit={submit}><label htmlFor="project-name">Nome do projeto</label><input id="project-name" value={name} onChange={e => setName(e.target.value)} minLength={3} maxLength={100} required autoFocus/><p className="field-hint">Use de 3 a 100 caracteres.</p><div className="project-form-actions"><button type="submit" disabled={saving}>{saving ? "Salvando..." : "Salvar"}</button><button type="button" className="secondary-button" onClick={onClose} disabled={saving}>Cancelar</button></div></form></Modal>;
}
