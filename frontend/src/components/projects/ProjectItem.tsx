import { projectColorStyle } from "../../utils/projectColor";
import type { Project } from "../../types/project";
import ProjectActionMenu from "./ProjectActionMenu";

export default function ProjectItem({ project, owner, color, onNavigate, onEdit, onDetails, onArchive, onDelete }: { project: Project; owner: boolean; color: string; onNavigate: () => void; onEdit: () => void; onDetails: () => void; onArchive: () => void; onDelete: () => void }) {
  return <li className="project-list-item">
    <button type="button" className="project-card-main" style={projectColorStyle(color)} onClick={onNavigate} aria-label={`Abrir projeto ${project.name}`}>
      <span className="project-card-title">{project.name}</span>
      <span className="project-card-date">Criado em {new Date(project.createdAt).toLocaleDateString("pt-BR")}{owner ? " · Você é OWNER" : ""}</span>
    </button>
    <ProjectActionMenu onEdit={onEdit} onDetails={onDetails} onArchive={onArchive} onDelete={onDelete} />
  </li>;
}
