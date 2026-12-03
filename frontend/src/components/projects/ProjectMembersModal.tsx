import { useState } from "react";
import { UserPlus } from "lucide-react";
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
  return <>
    <Modal open={open} onClose={() => { if (!saving) { setAddOpen(false); onClose(); } }} title="Lista de membros" className="workspace-members-dialog">
      <div className="workspace-members-modal-body">
        {loading ? <p role="status">Carregando membros...</p> : error ? <p className="workspace-error" role="alert">{error}</p> : members.length === 0 ? <p>Nenhum membro encontrado.</p> : <ul className="workspace-member-list">{members.map(member => <li key={member.userId}><UserAvatar username={member.username} className="workspace-member-avatar" /><div><span>{member.username}</span><small>{member.role}</small></div></li>)}</ul>}
        <img className="workspace-modal-cat" src={sleepingCat} alt="" aria-hidden="true" />
        {canManage && <button type="button" className="workspace-add-member-button" aria-label="Adicionar membro" title="Adicionar membro" onClick={() => setAddOpen(true)}><UserPlus size={20} /></button>}
      </div>
    </Modal>
    <AddProjectMemberModal open={addOpen} projectId={projectId} token={token} saving={saving} onSavingChange={setSaving} onClose={() => setAddOpen(false)} onAdded={onReload} />
  </>;
}
