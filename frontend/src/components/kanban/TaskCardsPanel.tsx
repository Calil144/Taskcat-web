/* dnd-kit exposes its droppable and sortable callback refs through hook results. */
/* eslint-disable react-hooks/refs */
import { useEffect, useState, type FormEvent } from "react";
import { Archive, ArchiveRestore, MoveDown, MoveRight, MoveUp, Plus, Trash2 } from "lucide-react";
import { useDroppable } from "@dnd-kit/react";
import { useSortable } from "@dnd-kit/react/sortable";
import { archiveTask, createTask, deleteTask, getTaskGroupTasks, restoreTask } from "../../services/kanbanService";
import type { TaskCardData, TaskPriority, TaskRecord } from "../../types/task";
import type { TaskGroup } from "../../types/kanban";
import { applyLocalTaskMovements, clearLocalTaskMovement, moveTaskLocally, reorderTaskLocally, saveLocalTaskOrder } from "../../services/taskMovementService";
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
  groups: TaskGroup[];
  onMoved: () => void;
}

export default function TaskCardsPanel({ taskGroupId, token, active, groups, onMoved }: TaskCardsPanelProps) {
  const toast = useToast();
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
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
  const taskGroupDrop = useDroppable({
    id: `task-group:${taskGroupId}`,
    type: "task-group",
    accept: "task",
    collisionPriority: 0,
    disabled: !active || view !== "active",
    data: { taskGroupId, taskCount: tasks.length },
  });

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
        if (!cancelled) {
          const withLocalMoves = applyLocalTaskMovements(taskGroupId, result);
          saveLocalTaskOrder(taskGroupId, withLocalMoves);
          setTasks(withLocalMoves);
        }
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
      const nextTasks = [...tasks, created];
      saveLocalTaskOrder(taskGroupId, nextTasks);
      setTasks(nextTasks);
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
      try {
        clearLocalTaskMovement(pendingAction.task.id);
      } catch {
        toast.error("A ação foi concluída, mas não foi possível limpar a movimentação local do card.");
      }
      const nextTasks = tasks.filter(task => task.id !== pendingAction.task.id);
      saveLocalTaskOrder(taskGroupId, nextTasks);
      setTasks(nextTasks);
      setPendingAction(null);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Não foi possível concluir a ação no card.");
    } finally {
      setActionSaving(false);
    }
  }

  function moveTask(task: TaskRecord, targetTaskGroupId: string, targetIndex?: number) {
    try {
      if (targetTaskGroupId === taskGroupId) {
        const withoutTask = tasks.filter(item => item.id !== task.id);
        const position = targetIndex === undefined ? withoutTask.length : Math.max(0, Math.min(targetIndex, withoutTask.length));
        withoutTask.splice(position, 0, task);
        reorderTaskLocally(task, position);
        setTasks(withoutTask);
      } else {
        moveTaskLocally(task, targetTaskGroupId, targetIndex);
        setTasks(current => current.filter(item => item.id !== task.id));
      }
      onMoved();
      toast.success("Card movido com sucesso. A movimentação está salva neste navegador.");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Não foi possível mover o card neste navegador.");
    }
  }

  function actionsFor(task: TaskRecord): TaskCardMenuAction[] {
    const actions = view === "active"
      ? [
        { label: "Arquivar", icon: Archive, onClick: () => setPendingAction({ action: "archive", task: toCard(task) }) },
        { label: "Deletar", icon: Trash2, destructive: true, onClick: () => setPendingAction({ action: "delete", task: toCard(task) }) },
      ]
      : [
        { label: "Restaurar", icon: ArchiveRestore, onClick: () => setPendingAction({ action: "restore", task: toCard(task) }) },
        { label: "Deletar", icon: Trash2, destructive: true, onClick: () => setPendingAction({ action: "delete", task: toCard(task) }) },
      ];
    if (active && view === "active") {
      actions.push(
        { label: "Mover para o início da coluna", icon: MoveUp, onClick: () => moveTask(task, taskGroupId, 0) },
        { label: "Mover para o fim da coluna", icon: MoveDown, onClick: () => moveTask(task, taskGroupId, tasks.length - 1) },
        ...groups.filter(group => !group.isArchived && group.id !== taskGroupId).map(group => ({
        label: `Mover para ${group.name}`,
        icon: MoveRight,
        onClick: () => moveTask(task, group.id),
        })),
      );
    }
    return actions;
  }

  return <div ref={taskGroupDrop.ref} className={`task-cards-panel${taskGroupDrop.isDropTarget ? " task-cards-panel--drop-target" : ""}`}>
    {active && <IconButton icon={Plus} label="Adicionar card" text="Adicionar card" onClick={() => { resetForm(); setFormOpen(true); }} />}
    <div className="task-cards-tabs" role="tablist" aria-label="Cards da coluna">
      <button type="button" role="tab" aria-selected={view === "active"} className={view === "active" ? "active" : ""} onClick={() => setView("active")}>Ativos</button>
      <button type="button" role="tab" aria-selected={view === "archived"} className={view === "archived" ? "active" : ""} onClick={() => setView("archived")}>Arquivados</button>
    </div>
    {loading ? <p className="task-cards-status" role="status">Carregando cards...</p>
      : error ? <p className="task-cards-error" role="alert">{error}</p>
        : tasks.length === 0 ? <p className="task-cards-empty">{view === "active" ? "Nenhum card ativo nesta coluna." : "Nenhum card arquivado nesta coluna."}</p>
          : <div className="task-cards-list">{tasks.map((task, index) => <SortableTaskCard
            key={task.id}
            task={task}
            index={index}
            canSort={active && view === "active"}
            actions={actionsFor(task)}
          />)}</div>}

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

function SortableTaskCard({ task, index, canSort, actions }: {
  task: TaskRecord;
  index: number;
  canSort: boolean;
  actions: TaskCardMenuAction[];
}) {
  const sortable = useSortable({
    id: `task:${task.id}`,
    index,
    type: "task",
    accept: "task",
    group: "task-cards",
    disabled: !canSort,
    data: { task, taskGroupId: task.taskGroupId },
  });

  return <TaskCard
    task={toCard(task)}
    actions={actions}
    canSort={canSort}
    sortableRef={sortable.ref}
    sortableHandleRef={canSort ? sortable.handleRef : undefined}
    isDragging={sortable.isDragging}
  />;
}
