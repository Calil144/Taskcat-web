import { useState } from "react";
import { Check, Trash2, UserPlus, X } from "lucide-react";
import { removeProjectMember, updateProjectMemberRole } from "../../services/projectService";
import { useToast } from "../../hooks/useToast";
import type { ProjectMember } from "../../types/project";
import Modal from "../ui/Modal";
import UserAvatar from "../ui/UserAvatar";
import AddProjectMemberModal from "./AddProjectMemberModal";
import sleepingCat from "../../assets/cats/modal-cat.svg";

export default function ProjectMembersModal({ open, projectId, token, members, loading, error, canManage, onReload, onClose }: {
  open: boolean; projectId: string; token: string; members: ProjectMember[]; loading: boolean; error: string; canManage: boolean; onReload: () => void; onClose: () => void;
}) {
  const [addOpen, setAddOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [roleDrafts, setRoleDrafts] = useState<Record<string, Exclude<ProjectMember["role"], "OWNER">>>({});
  const [busyMemberId, setBusyMemberId] = useState<string | null>(null);
  const [removingMemberId, setRemovingMemberId] = useState<string | null>(null);
  const toast = useToast();

  async function saveRole(member: ProjectMember) {
    const role = roleDrafts[member.userId];
    if (!role || role === member.role || busyMemberId) return;
    setBusyMemberId(member.userId);
    try {
      await updateProjectMemberRole(token, projectId, member.userId, role);
      setRoleDrafts(current => { const next = { ...current }; delete next[member.userId]; return next; });
      toast.success("Papel do membro atualizado.");
      onReload();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Não foi possível alterar o papel do membro.");
    } finally { setBusyMemberId(null); }
  }

  async function removeMember(member: ProjectMember) {
    if (busyMemberId) return;
    setBusyMemberId(member.userId);
    try {
      await removeProjectMember(token, projectId, member.userId);
      setRemovingMemberId(null);
      toast.success(`${member.username} foi removido do projeto.`);
      onReload();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Não foi possível remover o membro.");
    } finally { setBusyMemberId(null); }
  }
  return <>
    <Modal open={open} onClose={() => { if (!saving) { setAddOpen(false); onClose(); } }} title="Lista de membros" className="workspace-members-dialog">
      <div className="workspace-members-modal-body">
        {loading ? <p role="status">Carregando membros...</p> : error ? <p className="workspace-error" role="alert">{error}</p> : members.length === 0 ? <p>Nenhum membro encontrado.</p> : <ul className="workspace-member-list">{members.map(member => {
          const draft = roleDrafts[member.userId] ?? member.role;
          return <li key={member.userId}>
            <UserAvatar username={member.username} className="workspace-member-avatar" />
            <div className="workspace-member-details"><span>{member.username}</span><small>{member.email}</small><small>{member.role}</small>
              {canManage && member.role !== "OWNER" && <div className="workspace-member-actions">
                <select aria-label={`Papel de ${member.username}`} value={draft} disabled={Boolean(busyMemberId)} onChange={event => setRoleDrafts(current => ({ ...current, [member.userId]: event.target.value as Exclude<ProjectMember["role"], "OWNER"> }))}>
                  <option value="ADMIN">ADMIN</option><option value="MEMBER">MEMBER</option><option value="VIEWER">VIEWER</option>
                </select>
                {draft !== member.role && <button type="button" aria-label={`Salvar papel de ${member.username}`} disabled={busyMemberId === member.userId} onClick={() => void saveRole(member)}>{busyMemberId === member.userId ? "Salvando..." : <Check size={16} />}</button>}
                {removingMemberId === member.userId ? <><button type="button" className="workspace-member-remove-confirm" disabled={busyMemberId === member.userId} onClick={() => void removeMember(member)}>{busyMemberId === member.userId ? "Removendo..." : "Confirmar remoção"}</button><button type="button" aria-label="Cancelar remoção" onClick={() => setRemovingMemberId(null)}><X size={16} /></button></> : <button type="button" aria-label={`Remover ${member.username}`} title="Remover membro" disabled={Boolean(busyMemberId)} onClick={() => setRemovingMemberId(member.userId)}><Trash2 size={16} /></button>}
              </div>}
            </div>
          </li>;
        })}</ul>}
        <img className="workspace-modal-cat" src={sleepingCat} alt="" aria-hidden="true" />
        {canManage && <button type="button" className="workspace-add-member-button" aria-label="Adicionar membro" title="Adicionar membro" onClick={() => setAddOpen(true)}><UserPlus size={20} /></button>}
      </div>
    </Modal>
    <AddProjectMemberModal
      open={addOpen}
      projectId={projectId}
      token={token}
      existingUserIds={members.map(member => member.userId)}
      onSavingChange={setSaving}
      onClose={() => setAddOpen(false)}
      onAdded={onReload}
    />
  </>;
}
