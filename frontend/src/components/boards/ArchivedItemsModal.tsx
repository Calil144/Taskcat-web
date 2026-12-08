import { useEffect, useState } from "react";
import { ArchiveRestore } from "lucide-react";
import { getBoardTaskGroups, getTaskGroupTasks, restoreTask, restoreTaskGroup } from "../../services/kanbanService";
import type { TaskGroup } from "../../types/kanban";
import type { TaskRecord } from "../../types/task";
import { useToast } from "../../hooks/useToast";
import Modal from "../ui/Modal";
import modalCat from "../../assets/cats/modal-cat.svg";

type ArchivedTask = { task: TaskRecord; groupName: string };

export default function ArchivedItemsModal({ open, boardId, token, onClose, onRestored }: { open: boolean; boardId: string; token: string; onClose: () => void; onRestored: () => void }) {
  const toast = useToast();
  const [tab, setTab] = useState<"groups" | "tasks">("groups");
  const [groups, setGroups] = useState<TaskGroup[]>([]);
  const [tasks, setTasks] = useState<ArchivedTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [partialError, setPartialError] = useState(false);
  const [savingId, setSavingId] = useState("");

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    async function loadArchived() {
      setLoading(true); setError(""); setPartialError(false);
      try {
        const [archivedGroups, activeGroups] = await Promise.all([
          getBoardTaskGroups(token, boardId, true),
          getBoardTaskGroups(token, boardId, false),
        ]);
        const allGroups = [...archivedGroups, ...activeGroups];
        const taskResults = await Promise.allSettled(allGroups.map(async group => ({
          groupName: group.name,
          tasks: await getTaskGroupTasks(token, group.id, true),
        })));
        if (cancelled) return;
        setGroups(archivedGroups);
        setPartialError(taskResults.some(result => result.status === "rejected"));
        setTasks(taskResults.flatMap(result => result.status === "fulfilled" ? result.value.tasks.map(task => ({ task, groupName: result.value.groupName })) : []));
      } catch (cause) {
        if (!cancelled) setError(cause instanceof Error ? cause.message : "Não foi possível carregar os itens arquivados.");
      } finally { if (!cancelled) setLoading(false); }
    }
    void loadArchived();
    return () => { cancelled = true; };
  }, [open, boardId, token]);

  async function restoreGroup(group: TaskGroup) {
    if (savingId) return;
    setSavingId(group.id);
    try { await restoreTaskGroup(token, group.id); setGroups(current => current.filter(item => item.id !== group.id)); onRestored(); toast.success(`Coluna “${group.name}” restaurada.`); }
    catch (cause) { toast.error(cause instanceof Error ? cause.message : "Não foi possível restaurar a coluna."); }
    finally { setSavingId(""); }
  }

  async function restoreArchivedTask({ task, groupName }: ArchivedTask) {
    if (savingId) return;
    setSavingId(task.id);
    try { await restoreTask(token, task.id); setTasks(current => current.filter(item => item.task.id !== task.id)); onRestored(); toast.success(`Task “${task.title}” restaurada.`); }
    catch (cause) { toast.error(cause instanceof Error ? cause.message : `Não foi possível restaurar a task de ${groupName}.`); }
    finally { setSavingId(""); }
  }

  return <Modal open={open} onClose={() => { if (!savingId) onClose(); }} title="Itens Arquivados" className="workspace-archived-dialog">
    <div className="workspace-archived-content">
      <div className="workspace-archived-tabs" role="tablist" aria-label="Itens arquivados" onKeyDown={event => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === "Home" || event.key === "ArrowLeft" ? "groups" : "tasks";
        setTab(next);
        event.currentTarget.querySelector<HTMLButtonElement>(`[data-tab="${next}"]`)?.focus();
      }}>
        <button type="button" role="tab" id="archived-groups-tab" data-tab="groups" tabIndex={tab === "groups" ? 0 : -1} aria-controls="archived-panel" aria-selected={tab === "groups"} className={tab === "groups" ? "active" : ""} onClick={() => setTab("groups")}>Colunas Arquivadas</button>
        <button type="button" role="tab" id="archived-tasks-tab" data-tab="tasks" tabIndex={tab === "tasks" ? 0 : -1} aria-controls="archived-panel" aria-selected={tab === "tasks"} className={tab === "tasks" ? "active" : ""} onClick={() => setTab("tasks")}>Tasks Arquivadas</button>
      </div>
      <div key={tab} className="tab-content" role="tabpanel" id="archived-panel" aria-labelledby={tab === "groups" ? "archived-groups-tab" : "archived-tasks-tab"}>{loading ? <p role="status">Carregando itens arquivados...</p> : error ? <p className="workspace-error" role="alert">{error}</p> : <>{partialError && <p role="status">Algumas tasks não puderam ser carregadas.</p>}{tab === "groups" ? groups.length ? <ul className="workspace-archived-list">{groups.map(group => <li key={group.id}><span>{group.name}</span><button className="workspace-archived-list-button" type="button" aria-label={`Restaurar coluna ${group.name}`} disabled={Boolean(savingId)} onClick={() => void restoreGroup(group)}><ArchiveRestore size={18} /></button></li>)}</ul> : <p>Nenhuma coluna arquivada.</p> : tasks.length ? <ul className="workspace-archived-list">{tasks.map(item => <li key={item.task.id}><span>{item.task.title}<small>{item.groupName}</small></span><button className="workspace-archived-list-button" type="button" aria-label={`Restaurar task ${item.task.title}`} disabled={Boolean(savingId)} onClick={() => void restoreArchivedTask(item)}><ArchiveRestore size={18} /></button></li>)}</ul> : <p>Nenhuma task arquivada.</p>}</>}</div>
      <img className="workspace-modal-cat" src={modalCat} alt="" aria-hidden="true" />
    </div>
  </Modal>;
}
