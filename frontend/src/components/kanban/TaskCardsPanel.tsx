import { useEffect, useState, type FormEvent } from "react";
import { Archive, ArchiveRestore, Plus, Trash2 } from "lucide-react";
import { archiveTask, createTask, deleteTask, getTaskGroupTasks, restoreTask } from "../../services/kanbanService";
import type { TaskCardData, TaskPriority, TaskRecord } from "../../types/task";
import { useToast } from "../../hooks/useToast";
import IconButton from "../ui/IconButton";
import Modal from "../ui/Modal";
import TaskCard, { type TaskCardMenuAction } from "./TaskCard";

function toCard(task: TaskRecord): TaskCardData {
  return {
    id: task.id,
    title: task.title,
    description: task.description ?? undefined,
    assignee: task.assigneeId ?? undefined,
    priority: task.priority ?? undefined,
    dueDate: task.dueDate ?? undefined,
  };
}

interface TaskCardsPanelProps {
  taskGroupId: string;
  token: string;
  active: boolean;
}

export default function TaskCardsPanel({ taskGroupId, token, active }: TaskCardsPanelProps) {
  const toast = useToast();
  const [tasks, setTasks] = useState<TaskCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority | "">("");
  const [assigneeId, setAssigneeId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [view, setView] = useState<"active" | "archived">("active");
  const [pendingAction, setPendingAction] = useState<{ action: "archive" | "restore" | "delete"; task: TaskCardData } | null>(null);
  const [actionSaving, setActionSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadTasks() {
      if (!token) {
        setTasks([]);
        setError("Sessão expirada. Entre novamente.");
        setLoading(false);
        return;
      }
      setLoading(true);
      setError("");
      try {
        const result = await getTaskGroupTasks(token, taskGroupId, view === "archived");
        if (!cancelled) setTasks(result.map(toCard));
      } catch (cause) {
        const message = cause instanceof Error ? cause.message : "Não foi possível carregar os cards.";
        if (!cancelled) {
          setError(message);
          toast.error(message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadTasks();
    return () => { cancelled = true; };
  }, [taskGroupId, token, view, toast]);

  function resetForm() {
    setTitle("");
    setDescription("");
    setPriority("");
    setAssigneeId("");
    setDueDate("");
  }

  async function submitTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || !title.trim()) return;
    setSaving(true);
    try {
      const created = await createTask(token, {
        taskGroupId,
        title: title.trim(),
        description: description.trim() || null,
        priority: priority || null,
        assigneeId: assigneeId.trim() || null,
        dueDate: dueDate || null,
      });
      setTasks(current => [...current, toCard(created)]);
      setFormOpen(false);
      resetForm();
      toast.success("Card criado com sucesso.");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Não foi possível criar o card.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmTaskAction() {
    if (!token || !pendingAction) return;
    setActionSaving(true);
    try {
      if (pendingAction.action === "archive") {
        await archiveTask(token, pendingAction.task.id);
        toast.success("Card arquivado com sucesso.");
      } else if (pendingAction.action === "restore") {
        await restoreTask(token, pendingAction.task.id);
        toast.success("Card restaurado com sucesso.");
      } else {
        await deleteTask(token, pendingAction.task.id);
        toast.success("Card excluído permanentemente.");
      }
      setTasks(current => current.filter(task => task.id !== pendingAction.task.id));
      setPendingAction(null);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Não foi possível concluir a ação no card.");
    } finally {
      setActionSaving(false);
    }
  }

  function actionsFor(task: TaskCardData): TaskCardMenuAction[] {
    return view === "active"
      ? [
        { label: "Arquivar", icon: Archive, onClick: () => setPendingAction({ action: "archive", task }) },
        { label: "Deletar", icon: Trash2, destructive: true, onClick: () => setPendingAction({ action: "delete", task }) },
      ]
      : [
        { label: "Restaurar", icon: ArchiveRestore, onClick: () => setPendingAction({ action: "restore", task }) },
        { label: "Deletar", icon: Trash2, destructive: true, onClick: () => setPendingAction({ action: "delete", task }) },
      ];
  }

  return <div className="task-cards-panel">
    {active && <IconButton icon={Plus} label="Adicionar card" text="Adicionar card" onClick={() => { resetForm(); setFormOpen(true); }} />}
    <div className="task-cards-tabs" role="tablist" aria-label={`Cards da coluna`}>
      <button type="button" role="tab" aria-selected={view === "active"} className={view === "active" ? "active" : ""} onClick={() => setView("active")}>Ativos</button>
      <button type="button" role="tab" aria-selected={view === "archived"} className={view === "archived" ? "active" : ""} onClick={() => setView("archived")}>Arquivados</button>
    </div>
    {loading ? <p className="task-cards-status" role="status">Carregando cards...</p>
      : error ? <p className="task-cards-error" role="alert">{error}</p>
        : tasks.length === 0 ? <p className="task-cards-empty">{view === "active" ? "Nenhum card ativo nesta coluna." : "Nenhum card arquivado nesta coluna."}</p>
          : <div className="task-cards-list">{tasks.map(task => <TaskCard key={task.id} task={task} actions={actionsFor(task)} />)}</div>}

    <Modal open={formOpen} onClose={() => { if (!saving) setFormOpen(false); }} title="Novo card">
      <form className="task-form" onSubmit={event => void submitTask(event)}>
        <label htmlFor={`task-title-${taskGroupId}`}>Título</label>
        <input id={`task-title-${taskGroupId}`} value={title} onChange={event => setTitle(event.target.value)} maxLength={200} required autoFocus />

        <label htmlFor={`task-description-${taskGroupId}`}>Descrição</label>
        <textarea id={`task-description-${taskGroupId}`} value={description} onChange={event => setDescription(event.target.value)} rows={4} />

        <label htmlFor={`task-priority-${taskGroupId}`}>Prioridade</label>
        <select id={`task-priority-${taskGroupId}`} value={priority} onChange={event => setPriority(event.target.value as TaskPriority | "")}>
          <option value="">Sem prioridade</option>
          <option value="LOW">Baixa</option>
          <option value="MEDIUM">Média</option>
          <option value="HIGH">Alta</option>
        </select>

        <label htmlFor={`task-assignee-${taskGroupId}`}>Responsável (UUID)</label>
        <input id={`task-assignee-${taskGroupId}`} value={assigneeId} onChange={event => setAssigneeId(event.target.value)} placeholder="UUID do responsável" />

        <label htmlFor={`task-due-date-${taskGroupId}`}>Prazo</label>
        <input id={`task-due-date-${taskGroupId}`} type="datetime-local" value={dueDate} onChange={event => setDueDate(event.target.value)} />

        <div className="task-form-actions">
          <button type="submit" disabled={saving}>{saving ? "Salvando..." : "Criar card"}</button>
          <button type="button" className="secondary-button" disabled={saving} onClick={() => setFormOpen(false)}>Cancelar</button>
        </div>
      </form>
    </Modal>

    <Modal open={Boolean(pendingAction)} onClose={() => { if (!actionSaving) setPendingAction(null); }} title={pendingAction?.action === "delete" ? "Deletar card" : pendingAction?.action === "restore" ? "Restaurar card" : "Arquivar card"}>
      <div className={`task-archive-confirm${pendingAction?.action === "delete" ? " task-delete-confirm" : ""}`}>
        <p>{pendingAction?.action === "delete"
          ? <>Deseja deletar <strong>{pendingAction.task.title}</strong> permanentemente? Essa ação não pode ser desfeita.</>
          : pendingAction?.action === "restore"
            ? <>Deseja restaurar <strong>{pendingAction.task.title}</strong> para os cards ativos?</>
            : <>Deseja arquivar <strong>{pendingAction?.task.title}</strong>? O card deixará de aparecer entre os cards ativos desta coluna.</>}</p>
        <div className="task-form-actions">
          <button type="button" className={pendingAction?.action === "delete" ? "task-delete-button" : ""} disabled={actionSaving} onClick={() => void confirmTaskAction()}>{actionSaving ? "Processando..." : pendingAction?.action === "delete" ? "Deletar permanentemente" : pendingAction?.action === "restore" ? "Restaurar" : "Arquivar"}</button>
          <button type="button" className="secondary-button" disabled={actionSaving} onClick={() => setPendingAction(null)}>Cancelar</button>
        </div>
      </div>
    </Modal>
  </div>;
}
