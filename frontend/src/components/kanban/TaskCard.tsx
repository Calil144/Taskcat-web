import { Flag, Info } from "lucide-react";
import type { TaskRecord } from "../../types/task";
import IconButton from "../ui/IconButton";
import "./TaskCard.css";

interface TaskCardProps {
  task: TaskRecord;
  onOpen: () => void;
  sortableRef?: (element: Element | null) => void;
  canSort?: boolean;
  isDragging?: boolean;
}

const priorityLabels = { LOW: "Baixa", MEDIUM: "Média", HIGH: "Alta" } as const;

export default function TaskCard({ task, onOpen, sortableRef, canSort, isDragging }: TaskCardProps) {
  return <article
    ref={sortableRef}
    data-dnd-block-column
    className={`kanban-task-card${isDragging ? " kanban-task-card--dragging" : ""}${canSort ? " kanban-task-card--draggable" : ""}`}
    aria-labelledby={`task-${task.id}-title`}
  >
    <header className="kanban-task-card__header">
      <h3 id={`task-${task.id}-title`}><button type="button" className="kanban-task-card__open" onClick={onOpen} aria-label={`Ver detalhes de ${task.title}`}>{task.title}</button></h3>
      <div className="kanban-task-card__header-actions">

        <IconButton icon={Info} label={`Ver detalhes de ${task.title}`} onClick={onOpen} />
      </div>
    </header>
    {task.description && <p className="kanban-task-card__description" data-dnd-block>{task.description}</p>}
        {task.priority && <span className={`kanban-task-card__priority kanban-task-card__priority--${task.priority.toLowerCase()}`} title={`Prioridade ${priorityLabels[task.priority]}`}><Flag size={12} aria-hidden="true" />{priorityLabels[task.priority]}</span>}
  </article>;
}
