import type { CSSProperties } from "react";
import Presence from "../components/ui/Presence";
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Users } from "lucide-react";
import { getProjectDetails, getProjectMembers } from "../services/projectService";
import { getProjectBoards } from "../services/kanbanService";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import type { ProjectDetails, ProjectMember } from "../types/project";
import type { Board } from "../types/kanban";
import TaskGroupsPanel from "../components/kanban/TaskGroupsPanel";
import BoardActionsMenu from "../components/boards/BoardActionsMenu";
import BoardColorPicker from "../components/boards/BoardColorPicker";
import ArchivedItemsModal from "../components/boards/ArchivedItemsModal";
import ProjectMembersModal from "../components/projects/ProjectMembersModal";
import "../styles/ProjectWorkspace.css";

function validBoardColor(color: string | undefined) {
  return color && /^#(?:[\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i.test(color) ? color : "var(--color-primary)";
}

export default function ProjectWorkspace() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { session } = useAuth();
  const toast = useToast();
  const token = session?.accessToken ?? "";
  const [details, setDetails] = useState<ProjectDetails | null>(null);
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const [membersLoading, setMembersLoading] = useState(true);
  const [boardsLoading, setBoardsLoading] = useState(true);
  const [error, setError] = useState("");
  const [membersError, setMembersError] = useState("");
  const [boardsError, setBoardsError] = useState("");
  const [membersOpen, setMembersOpen] = useState(false);
  const [archivedBoardId, setArchivedBoardId] = useState("");
  const [colorBoard, setColorBoard] = useState<Board | null>(null);
  const [tasksRevision, setTasksRevision] = useState(0);

  const loadMembers = useCallback(async () => {
    if (!token || !projectId) return;
    setMembersLoading(true); setMembersError("");
    try { setMembers(await getProjectMembers(token, projectId)); }
    catch (cause) { const message = cause instanceof Error ? cause.message : "Não foi possível carregar os membros."; setMembersError(message); toast.error(message); }
    finally { setMembersLoading(false); }
  }, [token, projectId, toast]);

  useEffect(() => {
    let cancelled = false;
    async function loadProject() {
      if (!token || !projectId) { setError("Projeto inválido ou sessão expirada."); setLoading(false); return; }
      setLoading(true); setError("");
      try { const result = await getProjectDetails(token, projectId); if (!cancelled) setDetails(result); }
      catch (cause) { const message = cause instanceof Error ? cause.message : "Não foi possível carregar este projeto."; if (!cancelled) { setError(message); toast.error(message); } }
      finally { if (!cancelled) setLoading(false); }
    }
    void loadProject();
    return () => { cancelled = true; };
  }, [token, projectId, toast]);

  useEffect(() => { if (details) void loadMembers(); }, [details, loadMembers]); // eslint-disable-line react-hooks/set-state-in-effect

  useEffect(() => {
    let cancelled = false;
    async function loadBoards() {
      if (!token || !projectId) { setBoards([]); setBoardsError(""); setBoardsLoading(false); return; }
      setBoards([]); setBoardsError(""); setBoardsLoading(true);
      try { const result = await getProjectBoards(token, projectId); if (!cancelled) setBoards(result); }
      catch (cause) { const message = cause instanceof Error ? cause.message : "Não foi possível carregar os quadros do projeto."; if (!cancelled) { setBoardsError(message); toast.error(message); } }
      finally { if (!cancelled) setBoardsLoading(false); }
    }
    void loadBoards();
    return () => { cancelled = true; };
  }, [token, projectId, toast]);

  const canManage = details?.role === "OWNER" || details?.role === "ADMIN";
  return <div className="workspace-page">
    <header className="workspace-header">
      <div><div className="workspace-title-row"><button type="button" className="workspace-back" aria-label="Voltar para projetos" onClick={() => navigate("/projetos")}><ArrowLeft size={20} aria-hidden="true" /></button><h1>{loading ? "Carregando projeto..." : details?.name ? `Quadro do ${details.name}` : "Quadro do projeto"}</h1></div><p>Visão geral do seu projeto</p></div>
      <button type="button" className="workspace-members-trigger" aria-label="Lista de membros" title="Lista de membros" onClick={() => setMembersOpen(true)}><Users size={21} /></button>
    </header>

    {loading ? <p role="status">Carregando informações do projeto...</p> : error ? <section className="workspace-error" role="alert"><h2>Projeto indisponível</h2><p>{error}</p><Link to="/projetos">Voltar à lista de projetos</Link></section> : details && <>
      {boardsLoading ? <p role="status">Carregando quadro...</p>
        : boardsError ? <p className="workspace-error" role="alert">{boardsError}</p>
          : boards.length === 0 ? <div className="workspace-empty"><p>Este projeto ainda não possui quadro associado.</p><span>O quadro é criado junto com o projeto. Atualize a página ou tente novamente mais tarde.</span></div>
            : <div className="workspace-board-list">{boards.map(board => <section className="workspace-board" key={board.id} aria-label={`Quadro ${board.name}`} style={{ "--board-color": validBoardColor(board.colorHex) } as CSSProperties}>
              <span className="workspace-board-title">{board.name}</span>
              <BoardActionsMenu canManage={Boolean(canManage)} onArchivedItems={() => setArchivedBoardId(board.id)} onChangeColor={() => setColorBoard(board)} />
              <TaskGroupsPanel boardId={board.id} canManage={Boolean(canManage)} members={members} refreshKey={tasksRevision} />
            </section>)}</div>}
      <ProjectMembersModal open={membersOpen} projectId={projectId ?? ""} token={token} members={members} loading={membersLoading} error={membersError} canManage={Boolean(canManage)} onReload={() => void loadMembers()} onClose={() => setMembersOpen(false)} />
      <Presence>{archivedBoardId && <ArchivedItemsModal open boardId={archivedBoardId} token={token} onClose={() => setArchivedBoardId("")} onRestored={() => setTasksRevision(value => value + 1)} />}</Presence>
      <Presence>{colorBoard && <BoardColorPicker key={`${colorBoard.id}-${colorBoard.colorHex}`} board={colorBoard} token={token} onClose={() => setColorBoard(null)} onSaved={colorHex => setBoards(current => current.map(board => board.id === colorBoard.id ? { ...board, colorHex } : board))} />}</Presence>
    </>}
  </div>;
}
