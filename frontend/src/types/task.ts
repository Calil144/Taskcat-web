export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";

export interface TaskCardData {
  id: string;
  title: string;
  description?: string;
  assignee?: string;
  priority?: TaskPriority;
  dueDate?: string;
}
