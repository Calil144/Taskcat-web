import { useState, type FormEvent } from "react";
import { useToast } from "../../hooks/useToast";
import { addProjectMember } from "../../services/projectService";
import type { ProjectRole } from "../../types/project";
import Modal from "../ui/Modal";
import modalCat from "../../assets/cats/modal-cat.svg";

export default function AddProjectMemberModal({ open, projectId, token, saving, onClose, onSavingChange, onAdded }: { open: boolean; projectId: string; token: string; saving: boolean; onClose: () => void; onSavingChange: (saving: boolean) => void; onAdded: () => void }) {
  const [userId, setUserId] = useState("");
  const [role, setRole] = useState<Exclude<ProjectRole, "OWNER">>("MEMBER");
  const toast = useToast();

  function closeModal() {
    if (saving) return;
    setUserId("");
    setRole("MEMBER");
    onClose();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = userId.trim();
    if (!id) return;
    onSavingChange(true);
    try {
      await addProjectMember(token, projectId, id, role);
      toast.success("Membro adicionado com sucesso.");
      setUserId("");
      setRole("MEMBER");
      onClose();
      onAdded();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível adicionar o membro.");
    } finally { onSavingChange(false); }
  }

  return <Modal open={open} onClose={closeModal} title="Adicionar membro" className="workspace-form-dialog">
    <form className="modal-form add-member-form workspace-form-modal" onSubmit={submit}>
      <label htmlFor="new-member-user-id">UUID do usuário</label>
      <input id="new-member-user-id" value={userId} onChange={event => setUserId(event.target.value)} required pattern="[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}" title="Informe um UUID válido." placeholder="Ex.: 123e4567-e89b-12d3-a456-426614174000" />
      <label htmlFor="new-member-role">Papel no projeto</label>
      <select id="new-member-role" value={role} onChange={event => setRole(event.target.value as Exclude<ProjectRole, "OWNER">)}>
        <option value="ADMIN">ADMIN</option><option value="MEMBER">MEMBER</option><option value="VIEWER">VIEWER</option>
      </select>
      <img className="workspace-modal-cat" src={modalCat} alt="" aria-hidden="true" />
      <div className="project-form-actions workspace-form-actions"><button type="submit" disabled={saving}>{saving ? "Adicionando..." : "Adicionar"}</button></div>
    </form>
  </Modal>;
}
