import { sortableTransition } from "../../utils/motion";
import Presence from "../ui/Presence";
import { useEffect, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { KeyboardSensor, PointerSensor } from "@dnd-kit/react";
import { useSortable } from "@dnd-kit/react/sortable";
import { createTask, getTaskGroupTasks } from "../../services/kanbanService";
import type { TaskPriority, TaskRecord } from "../../types/task";
import type { ProjectMember } from "../../types/project";
import { useToast } from "../../hooks/useToast";
import Modal from "../ui/Modal";
import TaskCard from "./TaskCard";
import TaskDetailsModal from "./TaskDetailsModal";
import modalCat from "../../assets/cats/modal-cat.svg";

interface TaskCardsPanelProps {
  taskGroupId: string;
  columnName: string;
  token: string;
  active: boolean;
  members: ProjectMember[];
}

const taskSortableSensors = [
  PointerSensor.configure({ preventActivation: event => event.target instanceof Element && Boolean(event.target.closest("button, a, input, textarea, select, [data-dnd-block]")) }),
  KeyboardSensor,
];

export default function TaskCardsPanel({ taskGroupId, columnName, token, active, members }: TaskCardsPanelProps) {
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
  const [selectedTask, setSelectedTask] = useState<TaskRecord | null>(null);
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
        const result = await getTaskGroupTasks(token, taskGroupId, false);
        if (!cancelled) {
          setTasks(result);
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
  }, [taskGroupId, token, toast]);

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
      setTasks(current => [...current, created].sort((left, right) => left.position - right.position));
      setFormOpen(false);
      resetForm();
      toast.success("Card criado com sucesso.");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Não foi possível criar o card.");
    } finally {
      setSaving(false);
    }
  }

  function handleTaskUpdated(updated: TaskRecord) {
    setTasks(current => current.map(task => task.id === updated.id ? updated : task));
    setSelectedTask(updated);
  }

  function handleTaskRemoved(taskId: string) {
    setTasks(current => current.filter(task => task.id !== taskId));
    setSelectedTask(null);
  }

  return <div className="task-cards-panel">
    {loading ? <p className="task-cards-status" role="status">Carregando cards...</p>
      : error ? <p className="task-cards-error" role="alert">{error}</p>
        : tasks.length === 0 ? <p className="task-cards-empty">Nenhum card ativo nesta coluna.</p>
          : <div className="task-cards-list">{tasks.map((task, index) => <SortableTaskCard
            key={task.id}
            task={task}
            index={index}
            canSort={active}
            onOpen={() => setSelectedTask(task)}
          />)}</div>}
    {active && <button type="button" className="task-cards-add-button" aria-label="Adicionar task" title="Adicionar task" onClick={() => { resetForm(); setFormOpen(true); }}><Plus size={17} aria-hidden="true" /><span>Adicionar card</span></button>}

    <Presence>{selectedTask && <TaskDetailsModal
      key={selectedTask.id}
      task={selectedTask}
      token={token}
      members={members}
      columnName={columnName}
      onClose={() => setSelectedTask(null)}
      onUpdated={handleTaskUpdated}
      onRemoved={handleTaskRemoved}
    />}</Presence>

    <Modal open={formOpen} onClose={() => { if (!saving) setFormOpen(false); }} title="Criar Task" className="workspace-form-dialog">
      <form className="task-form workspace-form-modal" onSubmit={event => void submitTask(event)}>
        <label htmlFor={`task-title-${taskGroupId}`}>Nome da task</label>
        <input id={`task-title-${taskGroupId}`} value={title} onChange={event => setTitle(event.target.value)} maxLength={200} placeholder="EX: Task 1" required autoFocus />

        <label htmlFor={`task-description-${taskGroupId}`}>Descrição</label>
        <textarea id={`task-description-${taskGroupId}`} value={description} onChange={event => setDescription(event.target.value)} rows={4} />

        <label htmlFor={`task-priority-${taskGroupId}`}>Prioridade</label>
        <select id={`task-priority-${taskGroupId}`} value={priority} onChange={event => setPriority(event.target.value as TaskPriority | "")}>
          <option value="">Sem prioridade</option>
          <option value="LOW">Baixa</option>
          <option value="MEDIUM">Média</option>
          <option value="HIGH">Alta</option>
        </select>

        <label htmlFor={`task-assignee-${taskGroupId}`}>Responsável</label>
        <select id={`task-assignee-${taskGroupId}`} value={assigneeId} onChange={event => setAssigneeId(event.target.value)}>
          <option value="">Sem responsável</option>
          {members.map(member => <option key={member.userId} value={member.userId}>{member.username} ({member.email})</option>)}
        </select>

        <label htmlFor={`task-due-date-${taskGroupId}`}>Prazo</label>
        <input id={`task-due-date-${taskGroupId}`} type="datetime-local" value={dueDate} onChange={event => setDueDate(event.target.value)} />

        <img className="workspace-modal-cat" src={modalCat} alt="" aria-hidden="true" />
        <div className="task-form-actions workspace-form-actions">
          <button type="submit" disabled={saving}>{saving ? "Salvando..." : "Criar"}</button>
        </div>
      </form>
    </Modal>

  </div>;
}

function SortableTaskCard({ task, index, canSort, onOpen }: {
  task: TaskRecord;
  index: number;
  canSort: boolean;
  onOpen: () => void;
}) {
  const [transition] = useState(sortableTransition);
  const sortable = useSortable({
    transition,
    id: `task:${task.id}`,
    index,
    type: "task",
    accept: "task",
    group: task.taskGroupId,
    disabled: !canSort,
    sensors: taskSortableSensors,
    data: { task, taskGroupId: task.taskGroupId },
  });

  return <TaskCard
    task={task}
    onOpen={onOpen}
    canSort={canSort}
    sortableRef={sortable.ref}
    isDragging={sortable.isDragging}
  />;
}
