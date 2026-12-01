export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";

export interface TaskCardData {
  id: string;
  title: string;
  description?: string;
  assignee?: string;
  priority?: TaskPriority;
  dueDate?: string;
}

export interface TaskRecord {
  id: string;
  taskGroupId: string;
  creatorId: string;
  assigneeId: string | null;
  title: string;
  description: string | null;
  priority: TaskPriority | null;
  position: number;
  dueDate: string | null;
  isArchived: boolean;
  createdAt: string;
}

export interface CreateTaskInput {
  taskGroupId: string;
  title: string;
  description: string | null;
  priority: TaskPriority | null;
  assigneeId: string | null;
  dueDate: string | null;
}

export type UpdateTaskInput = Pick<CreateTaskInput, "title" | "description" | "priority" | "assigneeId" | "dueDate">;
