import { useState, type FormEvent } from "react";
import { useToast } from "../../hooks/useToast";
import { addProjectMember } from "../../services/projectService";
import type { ProjectRole } from "../../types/project";
import Modal from "../ui/Modal";

export default function AddProjectMemberModal({ open, projectId, token, saving, onClose, onSavingChange, onAdded }: { open: boolean; projectId: string; token: string; saving: boolean; onClose: () => void; onSavingChange: (saving: boolean) => void; onAdded: () => void }) {
  const [userId, setUserId] = useState("");
  const [role, setRole] = useState<Exclude<ProjectRole, "OWNER">>("MEMBER");
  const toast = useToast();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = userId.trim();
    if (!id) return;
    onSavingChange(true);
    try {
      await addProjectMember(token, projectId, id, role);
      toast.success("Membro adicionado com sucesso.");
      setUserId("");
      onClose();
      onAdded();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível adicionar o membro.");
    } finally { onSavingChange(false); }
  }

  return <Modal open={open} onClose={() => { if (!saving) onClose(); }} title="Adicionar membro">
    <form className="modal-form add-member-form" onSubmit={submit}>
      <label htmlFor="new-member-user-id">UUID do usuário</label>
      <input id="new-member-user-id" value={userId} onChange={event => setUserId(event.target.value)} required placeholder="Ex.: 123e4567-e89b-12d3-a456-426614174000" />
      <label htmlFor="new-member-role">Papel no projeto</label>
      <select id="new-member-role" value={role} onChange={event => setRole(event.target.value as Exclude<ProjectRole, "OWNER">)}>
        <option value="ADMIN">ADMIN</option><option value="MEMBER">MEMBER</option><option value="VIEWER">VIEWER</option>
      </select>
      <div className="project-form-actions"><button type="submit" disabled={saving}>{saving ? "Adicionando..." : "Adicionar membro"}</button><button type="button" className="secondary-button" disabled={saving} onClick={onClose}>Cancelar</button></div>
    </form>
  </Modal>;
}
