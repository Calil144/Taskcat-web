import Modal from "../ui/Modal";
import type { ProjectDetails } from "../../types/project";

export default function ProjectDetailsModal({ open, loading, error, details, onClose }: { open: boolean; loading: boolean; error: string; details: ProjectDetails | null; onClose: () => void }) {
  return <Modal open={open} onClose={onClose} title="Detalhes do projeto" size="large"><div className="project-details-modal">
    {loading ? <p role="status">Carregando informações do projeto...</p> : error ? <p className="projects-error" role="alert">{error}</p> : details ? <>
      <dl className="project-details-list"><div><dt>Nome</dt><dd>{details.name}</dd></div><div><dt>ID</dt><dd>{details.projectId}</dd></div><div><dt>Proprietário (UUID)</dt><dd>{details.ownerId}</dd></div><div><dt>Seu papel</dt><dd>{details.role}</dd></div><div><dt>Criado em</dt><dd>{new Date(details.createdAt).toLocaleString("pt-BR")}</dd></div><div><dt>Situação</dt><dd>{details.archivedAt ? `Arquivado em ${new Date(details.archivedAt).toLocaleDateString("pt-BR")}` : "Ativo"}</dd></div></dl>
    </> : <p>Detalhes indisponíveis.</p>}
  </div></Modal>;
}
