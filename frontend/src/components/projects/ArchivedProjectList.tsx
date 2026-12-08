import StatePanel, { LoadingState } from "../ui/StatePanel";
import { projectColorStyle } from "../../utils/projectColor";
import type { ArchivedProject } from "../../types/project";
import ProjectActionMenu from "./ProjectActionMenu";

export default function ArchivedProjectList({ projects, loading, colors, onRestore, onDelete }: { projects: ArchivedProject[]; loading: boolean; colors: Record<string, string>; onRestore: (p: ArchivedProject) => void; onDelete: (p: ArchivedProject) => void }) {
  return <section className="project-list-section">{loading ? <LoadingState label="Carregando projetos arquivados..." /> : projects.length === 0 ? <StatePanel>Você não possui projetos arquivados.</StatePanel> : <ul className="project-list">{projects.map(p => <li className="project-list-item" key={p.id}>
    <div className="project-card-main project-card-static" style={projectColorStyle(colors[p.id])}><span className="project-card-title">{p.name}</span><span className="project-card-date">Arquivado em {new Date(p.archivedAt).toLocaleDateString("pt-BR")}</span></div>
    <ProjectActionMenu archived onRestore={() => onRestore(p)} onDelete={() => onDelete(p)} />
  </li>)}</ul>}</section>;
}
