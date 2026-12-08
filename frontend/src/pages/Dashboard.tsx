import { Link } from "react-router-dom";
import { Archive, FolderKanban, Layers, Plus } from "lucide-react";
import StatePanel, { LoadingState } from "../components/ui/StatePanel";
import { projectColorStyle } from "../utils/projectColor";
import { useEffect, useState } from "react";
import type { Project, ArchivedProject } from "../types/project";
import { getProjects, getArchivedProjects } from "../services/projectService";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { getProjectColorMap } from "../services/kanbanService";
import dashboardCat from "../assets/cats/dashboard-cat.svg";
import "../styles/Dashboard.css";

export default function Dashboard() {
  const { session } = useAuth();
  const toast = useToast();
  const token = session?.accessToken ?? "";
  const [projects, setProjects] = useState<Project[]>([]);
  const [archivedProjects, setArchivedProjects] = useState<ArchivedProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<"active" | "archived">("active");
  const [projectColors, setProjectColors] = useState<Record<string, string>>({});

  useEffect(() => {
    async function loadProjects() {
      if (!token) {
        const message = "Sessão expirada. Entre novamente.";
        setLoading(false); setError(message); toast.error(message); return;
      }
      try {
        setLoading(true); setError("");
        const [active, archived] = await Promise.all([getProjects(token), getArchivedProjects(token)]);
        setProjects(active); setArchivedProjects(archived);
        setProjectColors(await getProjectColorMap(token, [...active, ...archived].map(project => project.id)));
      } catch (loadError) {
        const message = loadError instanceof Error ? loadError.message : "Não foi possível carregar os projetos.";
        setError(message); toast.error(message);
      } finally { setLoading(false); }
    }
    void loadProjects();
  }, [token, toast]);

  const activeCount = projects.length;
  const archivedCount = archivedProjects.length;
  const totalCount = activeCount + archivedCount;
  const visibleProjects = activeTab === "active" ? projects : archivedProjects;

  function handleTabKeys(event: React.KeyboardEvent<HTMLDivElement>) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const target = event.currentTarget.querySelector<HTMLButtonElement>(event.key === "Home" || event.key === "End" ? (event.key === "Home" ? "[data-tab='active']" : "[data-tab='archived']") : event.key === "ArrowLeft" ? "[data-tab='active']" : "[data-tab='archived']");
    if (target) { setActiveTab(target.dataset.tab as "active" | "archived"); target.focus(); }
  }

  return <div className="dashboard">
    <div className="dashboard-heading"><div><h1>Dashboard</h1><p className="dashboard-subtitle">Visão geral dos seus projetos</p></div><Link className="primary-button" to="/projetos"><Plus size={18} aria-hidden="true" />Gerenciar projetos</Link></div>
    <section className="dashboard-welcome"><div><h2>Olá, {session?.username ?? "bem-vindo"}!</h2><p>Suas ideias merecem um lugar para crescer.<br />Vamos dar o próximo passo?</p></div><img className="dashboard-cat" src={dashboardCat} alt="" aria-hidden="true" /></section>
    <section className="dashboard-summary">
      <div className="summary-card"><span className="summary-icon"><Layers size={20} aria-hidden="true" /></span><h3>Total de projetos</h3><p>{loading || error ? "-" : totalCount}</p></div>
      <div className="summary-card"><span className="summary-icon"><FolderKanban size={20} aria-hidden="true" /></span><h3>Projetos ativos</h3><p>{loading || error ? "-" : activeCount}</p></div>
      <div className="summary-card"><span className="summary-icon"><Archive size={20} aria-hidden="true" /></span><h3>Projetos arquivados</h3><p>{loading || error ? "-" : archivedCount}</p></div>
    </section>
    <section className="projects-section">
      <h2>Meus Projetos</h2>
      <div className="project-tabs" role="tablist" aria-label="Projetos" onKeyDown={handleTabKeys}>
        <button type="button" id="active-projects-tab" data-tab="active" aria-controls="dashboard-project-panel" role="tab" aria-selected={activeTab === "active"} tabIndex={activeTab === "active" ? 0 : -1} className={activeTab === "active" ? "active" : ""} onClick={() => setActiveTab("active")}>Projetos ativos</button>
        <button type="button" id="archived-projects-tab" data-tab="archived" aria-controls="dashboard-project-panel" role="tab" aria-selected={activeTab === "archived"} tabIndex={activeTab === "archived" ? 0 : -1} className={activeTab === "archived" ? "active" : ""} onClick={() => setActiveTab("archived")}>Projetos arquivados</button>
      </div>
      {error && <p className="dashboard-error" role="alert">{error}</p>}
      <div className="projects-panel-wrap">
      <div key={activeTab} id="dashboard-project-panel" className="projects-list tab-content" role="tabpanel" aria-labelledby={activeTab === "active" ? "active-projects-tab" : "archived-projects-tab"}>
        {loading ? <LoadingState /> : error ? null : visibleProjects.length === 0 ? (
          <StatePanel>{activeTab === "active" ? "Você ainda não possui projetos ativos. Acesse Projetos para começar." : "Você não possui projetos arquivados."}</StatePanel>
        ) : visibleProjects.map(project => <Link className="project-card" key={project.id} style={projectColorStyle(projectColors[project.id])} to={activeTab === "active" ? `/projetos/${project.id}` : "/projetos"}>
          <h3>{project.name}</h3>
          <p>{activeTab === "active" ? "Criado em: " : "Arquivado em: "}{new Date(activeTab === "active" ? (project as Project).createdAt : (project as ArchivedProject).archivedAt).toLocaleDateString("pt-BR")}</p>
        </Link>)}
      </div>
      </div>
    </section>
  </div>;
}
