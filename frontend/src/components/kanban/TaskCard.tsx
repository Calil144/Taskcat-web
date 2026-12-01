import { CalendarDays, Flag, UserRound } from "lucide-react";
import type { TaskCardData } from "../../types/task";
import "./TaskCard.css";

interface TaskCardProps {
  task: TaskCardData;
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

export default function TaskCard({ task }: TaskCardProps) {
  return (
    <article className="kanban-task-card" aria-labelledby={`task-${task.id}-title`}>
      <h3 id={`task-${task.id}-title`}>{task.title}</h3>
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
