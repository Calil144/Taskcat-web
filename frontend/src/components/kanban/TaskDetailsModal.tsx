import { useId, useState, type FormEvent } from "react";
import { Archive, Pencil, Trash2 } from "lucide-react";
import { archiveTask, deleteTask, updateTask } from "../../services/kanbanService";
import { useToast } from "../../hooks/useToast";
import type { ProjectMember } from "../../types/project";
import type { TaskPriority, TaskRecord } from "../../types/task";
import Modal from "../ui/Modal";
import ConfirmActionModal, { type ConfirmAction } from "../projects/ConfirmActionModal";
import TaskChecklist from "./TaskChecklist";
import "./TaskDetailsModal.css";

interface TaskDetailsModalProps {
  task: TaskRecord;
  token: string;
  members: ProjectMember[];
  columnName: string;
  onClose: () => void;
  onUpdated: (task: TaskRecord) => void;
  onRemoved: (taskId: string) => void;
}

const priorityLabels = { LOW: "Baixa", MEDIUM: "Média", HIGH: "Alta" };

function formatDueDate(value: string | null): string {
  if (!value) return "Sem prazo";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("pt-BR");
}

export default function TaskDetailsModal({ task, token, members, columnName, onClose, onUpdated, onRemoved }: TaskDetailsModalProps) {
  const id = useId();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? "");
  const [priority, setPriority] = useState<TaskPriority | "">(task.priority ?? "");
  const [assigneeId, setAssigneeId] = useState(task.assigneeId ?? "");
  const [dueDate, setDueDate] = useState(task.dueDate ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [pendingAction, setPendingAction] = useState<ConfirmAction | null>(null);
  const [actionSaving, setActionSaving] = useState(false);
  const assignee = members.find(member => member.userId === task.assigneeId);

  function startEditing() {
    setTitle(task.title);
    setDescription(task.description ?? "");
    setPriority(task.priority ?? "");
    setAssigneeId(task.assigneeId ?? "");
    setDueDate(task.dueDate ?? "");
    setError("");
    setEditing(true);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const trimmedTitle = title.trim();
    if (!token || !trimmedTitle) {
      setError(!token ? "Sessão expirada. Entre novamente." : "O título do card é obrigatório.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const updated = await updateTask(token, task.id, {
        title: trimmedTitle,
        description: description.trim() || null,
        priority: priority || null,
        assigneeId: assigneeId || null,
        dueDate: dueDate || null,
      });
      onUpdated(updated);
      setEditing(false);
      toast.success("Card atualizado com sucesso.");
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Não foi possível editar o card.";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  async function confirmTaskAction() {
    if (!token || !pendingAction || actionSaving || editing) return;
    setActionSaving(true);
    try {
      if (pendingAction === "archive") {
        await archiveTask(token, task.id);
        toast.success("Task arquivada com sucesso.");
      } else {
        await deleteTask(token, task.id);
        toast.success("Task excluída permanentemente.");
      }
      onRemoved(task.id);
      onClose();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Não foi possível concluir a ação na task.");
    } finally {
      setActionSaving(false);
    }
  }

  return <>
  <Modal open onClose={() => { if (!saving && !actionSaving) onClose(); }} closeOnEscape={!saving && !actionSaving} title={editing ? "Editar task" : "Detalhes da task"}>
    {editing ? <form className="task-form" onSubmit={event => void submit(event)} aria-busy={saving}>
      <fieldset className="task-details-fields" disabled={saving}>
        <legend className="task-details-legend">Informações do card</legend>
        <label htmlFor={`${id}-title`}>Título</label>
        <input id={`${id}-title`} value={title} onChange={event => setTitle(event.target.value)} maxLength={200} required autoFocus />

        <label htmlFor={`${id}-description`}>Descrição</label>
        <textarea id={`${id}-description`} value={description} onChange={event => setDescription(event.target.value)} rows={4} />

        <label htmlFor={`${id}-priority`}>Prioridade</label>
        <select id={`${id}-priority`} value={priority} onChange={event => setPriority(event.target.value as TaskPriority | "")}>
          <option value="">Sem prioridade</option>
          <option value="LOW">Baixa</option>
          <option value="MEDIUM">Média</option>
          <option value="HIGH">Alta</option>
        </select>

        <label htmlFor={`${id}-assignee`}>Responsável</label>
        <select id={`${id}-assignee`} value={assigneeId} onChange={event => setAssigneeId(event.target.value)}>
          <option value="">Sem responsável</option>
          {assigneeId && !members.some(member => member.userId === assigneeId) && <option value={assigneeId}>Responsável atual (fora dos membros)</option>}
          {members.map(member => <option key={member.userId} value={member.userId}>{member.username} ({member.email})</option>)}
        </select>

        <label htmlFor={`${id}-due-date`}>Prazo</label>
        <input id={`${id}-due-date`} type="datetime-local" step="any" value={dueDate} onChange={event => setDueDate(event.target.value)} />
      </fieldset>
      {error && <p className="task-details-error" role="alert">{error}</p>}
      <div className="task-form-actions">
        <button type="submit" disabled={saving || !title.trim()}>{saving ? "Salvando..." : "Salvar alterações"}</button>
      </div>
    </form> : <div className="task-details">
      <dl className="task-details-list">
        <div><dt>Título</dt><dd>{task.title}</dd></div>
        <div><dt>Descrição</dt><dd>{task.description || "Sem descrição"}</dd></div>
        <div><dt>Prioridade</dt><dd>{task.priority ? priorityLabels[task.priority] : "Sem prioridade"}</dd></div>
        <div><dt>Responsável</dt><dd>{assignee ? `${assignee.username} (${assignee.email})` : task.assigneeId ? "Usuário não encontrado" : "Sem responsável"}</dd></div>
        <div><dt>Prazo</dt><dd>{formatDueDate(task.dueDate)}</dd></div>
        <div><dt>Coluna</dt><dd>{columnName}</dd></div>
        <div><dt>Situação</dt><dd>{task.isArchived ? "Arquivada" : "Ativa"}</dd></div>
      </dl>
      <TaskChecklist taskId={task.id} token={token} />
      <div className="task-details-actions">
        <button type="button" className="task-details-archive" onClick={() => setPendingAction("archive")}><Archive size={16} aria-hidden="true" />Arquivar task</button>
        <button type="button" className="task-details-delete" onClick={() => setPendingAction("delete")}><Trash2 size={16} aria-hidden="true" />Excluir task</button>
        <button type="button" className="task-details-edit" onClick={startEditing}><Pencil size={16} aria-hidden="true" />Editar task</button>
      </div>
    </div>}
  </Modal>
  <ConfirmActionModal action={pendingAction} name={task.title} saving={actionSaving} entity="task" onClose={() => { if (!actionSaving) setPendingAction(null); }} onConfirm={() => void confirmTaskAction()} />
  </>;
}
