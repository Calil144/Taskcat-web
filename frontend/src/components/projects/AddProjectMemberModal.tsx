import { useEffect, useState, type FormEvent } from "react";
import { useToast } from "../../hooks/useToast";
import { addProjectMember } from "../../services/projectService";
import { searchUsers, type UserSearchResult } from "../../services/userService";
import type { ProjectRole } from "../../types/project";
import Modal from "../ui/Modal";
import modalCat from "../../assets/cats/modal-cat.svg";

type AddableProjectRole = Exclude<ProjectRole, "OWNER">;

export default function AddProjectMemberModal({ open, projectId, token, existingUserIds, onSavingChange, onClose, onAdded }: {
  open: boolean;
  projectId: string;
  token: string;
  existingUserIds: string[];
  onSavingChange: (saving: boolean) => void;
  onClose: () => void;
  onAdded: () => void;
}) {
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState<UserSearchResult[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserSearchResult | null>(null);
  const [role, setRole] = useState<AddableProjectRole>("MEMBER");
  const [searching, setSearching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchError, setSearchError] = useState("");
  const toast = useToast();

  useEffect(() => {
    const normalizedQuery = query.trim();
    if (!open || normalizedQuery.length < 2 || selectedUser) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUsers([]);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSearching(false);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSearchError("");
      return;
    }

    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSearching(true);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSearchError("");
    const timer = window.setTimeout(() => {
      void searchUsers(normalizedQuery, token)
        .then(result => { if (!cancelled) setUsers(result); })
        .catch(error => {
          if (!cancelled) {
            setUsers([]);
            setSearchError(error instanceof Error ? error.message : "Não foi possível pesquisar usuários.");
          }
        })
        .finally(() => { if (!cancelled) setSearching(false); });
    }, 250);

    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [open, query, selectedUser, token]);

  function resetAndClose() {
    if (saving) return;
    setQuery("");
    setUsers([]);
    setSelectedUser(null);
    setRole("MEMBER");
    setSearchError("");
    onClose();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedUser || saving) return;
    setSaving(true);
    onSavingChange(true);
    try {
      await addProjectMember(token, projectId, selectedUser.id, role);
      toast.success("Membro adicionado com sucesso.");
      setQuery("");
      setUsers([]);
      setSelectedUser(null);
      setRole("MEMBER");
      onClose();
      onAdded();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível adicionar o membro.");
    } finally {
      setSaving(false);
      onSavingChange(false);
    }
  }

  const availableUsers = users.filter(user => !existingUserIds.includes(user.id));

  return <Modal open={open} onClose={resetAndClose} title="Adicionar membro" className="workspace-form-dialog">
    <form className="modal-form add-member-form workspace-form-modal" onSubmit={event => void submit(event)}>
      <label htmlFor="new-member-search">Buscar por nome ou e-mail</label>
      <input
        id="new-member-search"
        type="search"
        value={query}
        onChange={event => { setQuery(event.target.value); setUsers([]); setSelectedUser(null); setSearchError(""); }}
        placeholder="Digite pelo menos 2 caracteres"
        autoComplete="off"
        disabled={saving}
      />
      <div className="member-search-results" aria-live="polite">
        {searching && <p role="status">Buscando usuários...</p>}
        {searchError && <p className="workspace-error" role="alert">{searchError}</p>}
        {!searching && !searchError && query.trim().length >= 2 && !selectedUser && availableUsers.length === 0 && <p>Nenhum usuário encontrado.</p>}
        {availableUsers.length > 0 && !selectedUser && <ul className="member-search-list" role="listbox" aria-label="Usuários encontrados">
          {availableUsers.map(user => <li key={user.id}>
            <button type="button" role="option" aria-selected="false" onClick={() => setSelectedUser(user)}>
              <span className="member-search-avatar" aria-hidden="true">{user.username.trim().charAt(0).toUpperCase()}</span>
              <span className="member-search-details"><strong>{user.username}</strong><small>{user.email}</small></span>
            </button>
          </li>)}
        </ul>}
        {selectedUser && <p className="member-search-selected" role="status">Selecionado: {selectedUser.username} ({selectedUser.email})</p>}
      </div>

      <label htmlFor="new-member-role">Papel no projeto</label>
      <select id="new-member-role" value={role} onChange={event => setRole(event.target.value as AddableProjectRole)} disabled={saving}>
        <option value="ADMIN">ADMIN</option><option value="MEMBER">MEMBER</option><option value="VIEWER">VIEWER</option>
      </select>
      <img className="workspace-modal-cat" src={modalCat} alt="" aria-hidden="true" />
      <div className="project-form-actions workspace-form-actions">
        <button type="submit" disabled={saving || !selectedUser}>{saving ? "Adicionando..." : "Adicionar"}</button>
      </div>
    </form>
  </Modal>;
}
