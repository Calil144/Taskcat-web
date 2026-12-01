import { Archive, Info, Pencil, Trash2 } from "lucide-react";
import IconButton from "../ui/IconButton";
import type { Project } from "../../types/project";

export default function ProjectItem({ project, owner, onNavigate, onEdit, onDetails, onArchive, onDelete }: { project: Project; owner: boolean; onNavigate: () => void; onEdit: () => void; onDetails: () => void; onArchive: () => void; onDelete: () => void }) {
  return <li className="project-list-item">
    <button type="button" className="project-card-main" onClick={onNavigate} aria-label={`Abrir projeto ${project.name}`}>
      <span className="project-card-title">{project.name}</span>
      <span className="project-card-date">Criado em {new Date(project.createdAt).toLocaleDateString("pt-BR")}{owner ? " · Você é OWNER" : ""}</span>
    </button>
    <div className="project-item-actions">
      <IconButton icon={Pencil} label="Editar projeto" onClick={onEdit}/>
      <IconButton icon={Info} label="Detalhes do projeto" onClick={onDetails}/>
      <IconButton icon={Archive} label="Arquivar projeto" onClick={onArchive}/>
      <IconButton icon={Trash2} label="Excluir projeto" onClick={onDelete} variant="destructive"/>
    </div>
  </li>;
}
