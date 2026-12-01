import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { UserPlus } from "lucide-react";
import { getProjectDetails, getProjectMembers } from "../services/projectService";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import type { ProjectDetails, ProjectMember } from "../types/project";
import AddProjectMemberModal from "../components/projects/AddProjectMemberModal";
import IconButton from "../components/ui/IconButton";
import "../styles/ProjectWorkspace.css";

export default function ProjectWorkspace() {
  const { projectId } = useParams<{ projectId: string }>();
  const { session } = useAuth();
  const toast = useToast();
  const token = session?.accessToken ?? "";
  const [details, setDetails] = useState<ProjectDetails | null>(null);
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [membersLoading, setMembersLoading] = useState(true);
  const [error, setError] = useState("");
  const [membersError, setMembersError] = useState("");
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadMembers = useCallback(async () => {
    if (!token || !projectId) return;
    setMembersLoading(true); setMembersError("");
    try { setMembers(await getProjectMembers(token, projectId)); }
    catch (e) { const message = e instanceof Error ? e.message : "Não foi possível carregar os membros."; setMembersError(message); toast.error(message); }
    finally { setMembersLoading(false); }
  }, [token, projectId, toast]);

  useEffect(() => {
    let cancelled = false;
    async function loadProject() {
      if (!token || !projectId) { setError("Projeto inválido ou sessão expirada."); setLoading(false); return; }
      setLoading(true); setError("");
      try {
        const result = await getProjectDetails(token, projectId);
        if (!cancelled) { setDetails(result); }
      } catch (e) {
        const message = e instanceof Error ? e.message : "Não foi possível carregar este projeto.";
        if (!cancelled) { setError(message); toast.error(message); }
      } finally { if (!cancelled) setLoading(false); }
    }
    void loadProject();
    return () => { cancelled = true; };
  }, [token, projectId, toast]);

  useEffect(() => { if (details) void loadMembers(); }, [details, loadMembers]); // eslint-disable-line react-hooks/set-state-in-effect

  const canManageMembers = details?.role === "OWNER" || details?.role === "ADMIN";
  return <main className="workspace-page">
    <header className="workspace-header">
      <div><Link className="workspace-back" to="/projetos">← Voltar aos projetos</Link><h1>{loading ? "Carregando projeto..." : details?.name ?? "Projeto"}</h1></div>
      {canManageMembers && <IconButton icon={UserPlus} label="Adicionar membro" onClick={() => setMemberModalOpen(true)}/>}
    </header>

    {loading ? <p role="status">Carregando informações do projeto...</p> : error ? <section className="workspace-error" role="alert"><h2>Projeto indisponível</h2><p>{error}</p><Link to="/projetos">Voltar à lista de projetos</Link></section> : details && <>
      <section className="workspace-boards" aria-labelledby="workspace-boards-title"><h2 id="workspace-boards-title">Quadros do projeto</h2><div className="workspace-empty"><p>Nenhum quadro disponível para exibir ainda.</p><span>Os quadros Kanban aparecerão aqui quando estiverem integrados.</span></div></section>
      <section className="workspace-members" aria-labelledby="workspace-members-title"><h2 id="workspace-members-title">Membros do projeto</h2>{membersLoading ? <p role="status">Carregando membros...</p> : membersError ? <p className="workspace-error" role="alert">{membersError}</p> : members.length === 0 ? <p>Nenhum membro encontrado.</p> : <ul>{members.map(member => <li key={member.userId}><span>{member.username} ({member.email})</span><strong>{member.role}</strong></li>)}</ul>}</section>
      <AddProjectMemberModal open={memberModalOpen} projectId={projectId ?? ""} token={token} saving={saving} onSavingChange={setSaving} onClose={() => setMemberModalOpen(false)} onAdded={() => { void loadMembers(); }} />
    </>}
  </main>;
}
