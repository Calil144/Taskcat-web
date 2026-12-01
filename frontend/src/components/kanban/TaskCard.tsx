import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import { CalendarDays, Ellipsis, Flag, GripVertical, UserRound } from "lucide-react";
import type { TaskCardData } from "../../types/task";
import IconButton from "../ui/IconButton";
import "./TaskCard.css";

export interface TaskCardMenuAction {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  disabled?: boolean;
  destructive?: boolean;
}

interface TaskCardProps {
  task: TaskCardData;
  actions: TaskCardMenuAction[];
  onOpen: () => void;
  sortableRef?: (element: Element | null) => void;
  sortableHandleRef?: (element: Element | null) => void;
  canSort?: boolean;
  isDragging?: boolean;
}

const priorityLabels = {
  LOW: "Baixa",
  MEDIUM: "Média",
  HIGH: "Alta",
} as const;

function formatDueDate(value: string): string {
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
  }).format(date);
}

export default function TaskCard({ task, actions, onOpen, sortableRef, sortableHandleRef, canSort, isDragging }: TaskCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <article
      ref={sortableRef}
      className={`kanban-task-card${isDragging ? " kanban-task-card--dragging" : ""}`}
      aria-labelledby={`task-${task.id}-title`}
    >
      <header className="kanban-task-card__header">
        {canSort && <button ref={sortableHandleRef} type="button" className="task-card-drag-handle" aria-label={`Mover card ${task.title}`} title="Arraste para reordenar ou mover">
          <GripVertical size={16} aria-hidden="true" />
        </button>}
        <h3 id={`task-${task.id}-title`}><button type="button" className="kanban-task-card__open" onClick={onOpen} aria-label={`Ver detalhes de ${task.title}`}>{task.title}</button></h3>
        <div className="task-card-menu" onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setMenuOpen(false);
        }}>
          <IconButton icon={Ellipsis} label={`Ações do card ${task.title}`} onClick={() => setMenuOpen(open => !open)} />
          {menuOpen && <div className="task-card-menu-dropdown" role="group" aria-label={`Ações do card ${task.title}`}>
            {actions.map(action => <div className="task-card-menu-item" key={action.label}>
              <IconButton
                icon={action.icon}
                label={`${action.label} ${task.title}`}
                text={action.label}
                variant={action.destructive ? "destructive" : "default"}
                disabled={action.disabled}
                onClick={() => { setMenuOpen(false); action.onClick(); }}
              />
            </div>)}
          </div>}
        </div>
      </header>
      {task.description && <p className="kanban-task-card__description">{task.description}</p>}

      {(task.priority || task.assignee || task.dueDate) && (
        <footer className="kanban-task-card__metadata">
          {task.priority && (
            <span className={`kanban-task-card__priority kanban-task-card__priority--${task.priority.toLowerCase()}`}>
              <Flag size={14} aria-hidden="true" />
              {priorityLabels[task.priority]}
            </span>
          )}
          {task.assignee && (
            <span className="kanban-task-card__detail">
              <UserRound size={14} aria-hidden="true" />
              {task.assignee}
            </span>
          )}
          {task.dueDate && (
            <span className="kanban-task-card__detail">
              <CalendarDays size={14} aria-hidden="true" />
              <time dateTime={task.dueDate}>{formatDueDate(task.dueDate)}</time>
            </span>
          )}
        </footer>
      )}
    </article>
  );
}
