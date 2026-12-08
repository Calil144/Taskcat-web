import Presence from "../components/ui/Presence";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { archiveProject, createProject, deleteProject, getArchivedProjects, getProjectDetails, getProjects, restoreProject, updateProject } from "../services/projectService";
import { createProjectBoard, getProjectColorMap } from "../services/kanbanService";
import { Plus } from "lucide-react";
import type { ArchivedProject, Project, ProjectDetails } from "../types/project";
import ProjectList from "../components/projects/ProjectList";
import ArchivedProjectList from "../components/projects/ArchivedProjectList";
import ProjectFormModal from "../components/projects/ProjectFormModal";
import ProjectDetailsModal from "../components/projects/ProjectDetailsModal";
import ConfirmActionModal, { type ConfirmAction } from "../components/projects/ConfirmActionModal";
import "../styles/Projects.css";

export default function Projects() {
  const { session } = useAuth(); const token = session?.accessToken ?? "";
  const toast = useToast();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]); const [archived, setArchived] = useState<ArchivedProject[]>([]);
  const [projectColors, setProjectColors] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<"active" | "archived">("active");
  const [loading, setLoading] = useState(true); const [detailsLoading, setDetailsLoading] = useState(false); const [saving, setSaving] = useState(false);
  const [error, setError] = useState(""); const [formOpen, setFormOpen] = useState(false); const [editing, setEditing] = useState<Project | null>(null);
  const [selected, setSelected] = useState<Project | null>(null); const [details, setDetails] = useState<ProjectDetails | null>(null);
  const [confirmation, setConfirmation] = useState<{ action: ConfirmAction; project: Project | ArchivedProject } | null>(null);

  const loadProjects = useCallback(async () => {
    if (!token) { setLoading(false); return; }
    setLoading(true); setError("");
    try {
      const [active, past] = await Promise.all([getProjects(token), getArchivedProjects(token)]);
      setProjects(active); setArchived(past);
      setProjectColors(await getProjectColorMap(token, [...active, ...past].map(project => project.id)));
    }
    catch (e) { const message = e instanceof Error ? e.message : "Não foi possível carregar os projetos."; setError(message); toast.error(message); }
    finally { setLoading(false); }
  }, [token, toast]);
  // Fetch project collections when the active session changes.
  useEffect(() => { void loadProjects(); }, [loadProjects]); // eslint-disable-line react-hooks/set-state-in-effect

  function handleTabKeys(event: React.KeyboardEvent<HTMLDivElement>) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const nextTab = event.key === "Home" || event.key === "ArrowLeft" ? "active" : "archived";
    setActiveTab(nextTab);
    event.currentTarget.querySelector<HTMLButtonElement>(`[data-tab='${nextTab}']`)?.focus();
  }

  // Load remote details for the selected project and cancel stale responses.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!token || !selected) { setDetails(null); setDetailsLoading(false); return; }
    let cancelled = false; setDetails(null); setError(""); setDetailsLoading(true);
    getProjectDetails(token, selected.id).then(d => { if (!cancelled) setDetails(d); }).catch(e => { if (!cancelled) { const message = e instanceof Error ? e.message : "Não foi possível carregar os detalhes do projeto."; setError(message); toast.error(message); } }).finally(() => { if (!cancelled) setDetailsLoading(false); });
    return () => { cancelled = true; };
  }, [token, selected, toast]);

  async function saveProject(name: string) {
    if (!token) return; setSaving(true); setError("");
    try {
      if (editing) {
        await updateProject(token, editing.id, name);
        toast.success("Projeto atualizado com sucesso.");
      } else {
        setActiveTab("active");
        const id = await createProject(token, name);
        const created: Project = { id, name, ownerId: session?.id ?? "", createdAt: new Date().toISOString() };
        setSelected(created);
        try {
          await createProjectBoard(token, id, "Quadro principal");
          toast.success("Projeto e quadro principal criados com sucesso. Você foi definido como OWNER.");
        } catch (boardError) {
          const message = boardError instanceof Error ? boardError.message : "Não foi possível criar o quadro principal.";
          toast.error(`Projeto criado, mas o quadro principal não foi criado. ${message}`);
        }
      }
      setFormOpen(false); setEditing(null); await loadProjects();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Não foi possível salvar o projeto."); } finally { setSaving(false); }
  }
  async function confirmAction() {
    if (!token || !confirmation || saving) return; const { action, project } = confirmation; setSaving(true); setError("");
    try {
      if (action === "archive") { await archiveProject(token, project.id); toast.success(`Projeto “${project.name}” arquivado com sucesso.`); if (selected?.id === project.id) setSelected(null); }
      else if (action === "restore") { await restoreProject(token, project.id); setActiveTab("active"); toast.success(`Projeto “${project.name}” restaurado com sucesso.`); }
      else { await deleteProject(token, project.id); toast.success(`Projeto “${project.name}” excluído permanentemente.`); if (selected?.id === project.id) setSelected(null); }
      setConfirmation(null); await loadProjects();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Não foi possível concluir a ação."); } finally { setSaving(false); }
  }

  return <div className="projects-page"><header className="projects-heading"><div><h1>Projetos</h1><p>Crie projetos, atualize seus nomes e gerencie seus membros</p></div></header>
    {error && !selected && <p className="projects-message projects-error" role="alert">{error}</p>}
    <section className="projects-section" aria-labelledby="my-projects-title"><h2 id="my-projects-title">Meus Projetos</h2>
    <div className="projects-toolbar"><div className="project-tabs" role="tablist" aria-label="Projetos" onKeyDown={handleTabKeys}>
      <button type="button" id="active-projects-tab" data-tab="active" role="tab" aria-controls="projects-panel" aria-selected={activeTab === "active"} tabIndex={activeTab === "active" ? 0 : -1} className={activeTab === "active" ? "active" : ""} onClick={() => setActiveTab("active")}>Projetos ativos</button>
      <button type="button" id="archived-projects-tab" data-tab="archived" role="tab" aria-controls="projects-panel" aria-selected={activeTab === "archived"} tabIndex={activeTab === "archived" ? 0 : -1} className={activeTab === "archived" ? "active" : ""} onClick={() => setActiveTab("archived")}>Projetos arquivados</button>
    </div>{activeTab === "active" && <button type="button" className="new-project-button" onClick={() => { setEditing(null); setError(""); setFormOpen(true); }}>Novo Projeto <Plus size={20} strokeWidth={3} /></button>}</div>
    <div key={activeTab} className="tab-content" id="projects-panel" role="tabpanel" aria-labelledby={activeTab === "active" ? "active-projects-tab" : "archived-projects-tab"}>
      {activeTab === "active"
        ? <ProjectList projects={projects} loading={loading} colors={projectColors} currentUserId={session?.id} onNavigate={p => navigate(`/projetos/${p.id}`)} onEdit={p => { setEditing(p); setError(""); setFormOpen(true); }} onDetails={p => { setError(""); setSelected(p); }} onArchive={p => { setError(""); setConfirmation({ action: "archive", project: p }); }} onDelete={p => { setError(""); setConfirmation({ action: "delete", project: p }); }} />
        : <ArchivedProjectList projects={archived} loading={loading} colors={projectColors} onRestore={p => { setError(""); setConfirmation({ action: "restore", project: p }); }} onDelete={p => { setError(""); setConfirmation({ action: "delete", project: p }); }} />}
    </div>
    </section>
    <Presence>{formOpen && <ProjectFormModal key={editing?.id ?? "new"} open project={editing} saving={saving} onClose={() => { if (!saving) { setFormOpen(false); setError(""); } }} onSave={saveProject} />}</Presence>
    <ProjectDetailsModal open={Boolean(selected)} loading={detailsLoading} error={error} details={details} onClose={() => { setSelected(null); setError(""); }} />
    <ConfirmActionModal action={confirmation?.action ?? null} name={confirmation?.project.name ?? ""} saving={saving} onClose={() => { if (!saving) { setConfirmation(null); setError(""); } }} onConfirm={() => void confirmAction()} />
  </div>;
}
