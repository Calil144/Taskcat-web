import type { ArchivedProject } from "../../types/project";
import { ArchiveRestore, Trash2 } from "lucide-react";
import IconButton from "../ui/IconButton";

export default function ArchivedProjectList({ projects, loading, onRestore, onDelete }: { projects: ArchivedProject[]; loading: boolean; onRestore: (p: ArchivedProject) => void; onDelete: (p: ArchivedProject) => void }) {
  return <section className="project-list-section" aria-labelledby="archived-project-list-title"><h2 id="archived-project-list-title">Projetos arquivados</h2>{loading ? <p>Carregando projetos arquivados...</p> : projects.length === 0 ? <p>Você não possui projetos arquivados.</p> : <ul className="project-list">{projects.map(p => <li className="project-list-item" key={p.id}><div><h3>{p.name}</h3><p>Arquivado em {new Date(p.archivedAt).toLocaleDateString("pt-BR")}</p></div><div className="project-item-actions"><IconButton icon={ArchiveRestore} label="Restaurar projeto" onClick={() => onRestore(p)}/><IconButton icon={Trash2} label="Excluir projeto" onClick={() => onDelete(p)} variant="destructive"/></div></li>)}</ul>}</section>;
}
