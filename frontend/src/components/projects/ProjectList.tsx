import type { Project } from "../../types/project";
import ProjectItem from "./ProjectItem";

export default function ProjectList({ projects, loading, currentUserId, colors, onNavigate, onEdit, onDetails, onArchive, onDelete }: { projects: Project[]; loading: boolean; currentUserId?: string; colors: Record<string, string>; onNavigate: (p: Project) => void; onEdit: (p: Project) => void; onDetails: (p: Project) => void; onArchive: (p: Project) => void; onDelete: (p: Project) => void }) {
  return <section className="project-list-section">{loading ? <p>Carregando projetos...</p> : projects.length === 0 ? <p>Você ainda não possui projetos.</p> : <ul className="project-list">{projects.map((project) => <ProjectItem key={project.id} project={project} owner={project.ownerId === currentUserId} color={colors[project.id] ?? "#ebecf0"} onNavigate={() => onNavigate(project)} onEdit={() => onEdit(project)} onDetails={() => onDetails(project)} onArchive={() => onArchive(project)} onDelete={() => onDelete(project)} />)}</ul>}</section>;
}
