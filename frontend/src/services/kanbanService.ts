import type { Board, TaskGroup } from "../types/kanban";
import type { CreateTaskInput, TaskRecord, UpdateTaskInput } from "../types/task";
import { requestApi } from "./apiClient";

function authorizationHeaders(token: string): HeadersInit {
  return { Authorization: `Bearer ${token}` };
}

export async function getProjectBoards(token: string, projectId: string): Promise<Board[]> {
  const result = await requestApi<{ boards: Board[] }>(
    `/api/v1/boards/project/${projectId}`,
    { headers: authorizationHeaders(token), cache: "no-store" },
    "Não foi possível carregar os quadros do projeto.",
  );
  return result.boards;
}

export function updateBoardColor(token: string, boardId: string, colorHex: string): Promise<void> {
  return requestApi<void>(
    `/api/v1/boards/${boardId}/color`,
    { method: "PATCH", headers: { ...authorizationHeaders(token), "Content-Type": "application/json" }, body: JSON.stringify({ colorHex }) },
    "Não foi possível alterar a cor do quadro.",
  );
}

export async function getProjectColorMap(token: string, projectIds: string[]): Promise<Record<string, string>> {
  const results = await Promise.allSettled(projectIds.map(async (projectId) => ({
    projectId,
    boards: await getProjectBoards(token, projectId),
  })));
  const colors: Record<string, string> = {};
  for (const result of results) {
    if (result.status !== "fulfilled") continue;
    const color = result.value.boards[0]?.colorHex?.trim();
    if (color && /^#(?:[\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i.test(color)) colors[result.value.projectId] = color;
  }
  return colors;
}

export async function getBoardTaskGroups(token: string, boardId: string, archived = false): Promise<TaskGroup[]> {
  const result = await requestApi<{ taskGroups: TaskGroup[] }>(
    `/api/v1/task-groups/board/${boardId}?archived=${archived}`,
    { headers: authorizationHeaders(token) },
    "Não foi possível carregar as colunas do quadro.",
  );
  return result.taskGroups;
}

export async function createProjectBoard(token: string, projectId: string, name: string): Promise<string> {
  const result = await requestApi<{ id: string }>(
    "/api/v1/boards",
    {
      method: "POST",
      headers: { ...authorizationHeaders(token), "Content-Type": "application/json" },
      body: JSON.stringify({ name, projectId }),
    },
    "Não foi possível criar o quadro do projeto.",
  );
  return result.id;
}

export async function createTaskGroup(
  token: string,
  boardId: string,
  name: string,
  position: number,
): Promise<string> {
  const result = await requestApi<{ id: string }>(
    "/api/v1/task-groups",
    {
      method: "POST",
      headers: { ...authorizationHeaders(token), "Content-Type": "application/json" },
      body: JSON.stringify({ name, position, boardId }),
    },
    "Não foi possível criar a coluna.",
  );
  return result.id;
}

export function renameTaskGroup(token: string, taskGroupId: string, name: string): Promise<void> {
  return requestApi<void>(
    `/api/v1/task-groups/${taskGroupId}/rename`,
    {
      method: "PATCH",
      headers: { ...authorizationHeaders(token), "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    },
    "Não foi possível renomear a coluna.",
  );
}

export function archiveTaskGroup(token: string, taskGroupId: string): Promise<void> {
  return requestApi<void>(
    `/api/v1/task-groups/${taskGroupId}/archive`,
    { method: "PATCH", headers: authorizationHeaders(token) },
    "Não foi possível arquivar a coluna.",
  );
}

export function restoreTaskGroup(token: string, taskGroupId: string): Promise<void> {
  return requestApi<void>(
    `/api/v1/task-groups/${taskGroupId}/restore`,
    { method: "PATCH", headers: authorizationHeaders(token) },
    "Não foi possível desarquivar a coluna.",
  );
}

export function moveTaskGroup(token: string, taskGroupId: string, boardId: string, newPosition: number): Promise<void> {
  return requestApi<void>(
    `/api/v1/task-groups/${taskGroupId}/move`,
    {
      method: "PATCH",
      headers: { ...authorizationHeaders(token), "Content-Type": "application/json" },
      body: JSON.stringify({ boardId, newPosition }),
    },
    "Não foi possível reordenar as colunas.",
  );
}

export function deleteTaskGroup(token: string, taskGroupId: string): Promise<void> {
  return requestApi<void>(
    `/api/v1/task-groups/${taskGroupId}`,
    { method: "DELETE", headers: authorizationHeaders(token) },
    "Não foi possível excluir a coluna.",
  );
}

export function getTaskGroupTasks(token: string, taskGroupId: string, archived = false): Promise<TaskRecord[]> {
  return requestApi<TaskRecord[]>(
    `/api/v1/tasks?taskGroupId=${encodeURIComponent(taskGroupId)}&archived=${archived}`,
    { headers: authorizationHeaders(token), cache: "no-store" },
    "Não foi possível carregar os cards da coluna.",
  );
}

export function createTask(token: string, input: CreateTaskInput): Promise<TaskRecord> {
  return requestApi<TaskRecord>(
    "/api/v1/tasks",
    {
      method: "POST",
      headers: { ...authorizationHeaders(token), "Content-Type": "application/json" },
      body: JSON.stringify(input),
    },
    "Não foi possível criar o card.",
  );
}

export function archiveTask(token: string, taskId: string): Promise<void> {
  return requestApi<void>(
    `/api/v1/tasks/${taskId}/archive`,
    { method: "PATCH", headers: authorizationHeaders(token) },
    "Não foi possível arquivar o card.",
  );
}

export function updateTask(token: string, taskId: string, input: UpdateTaskInput): Promise<TaskRecord> {
  return requestApi<TaskRecord>(
    `/api/v1/tasks/${taskId}`,
    {
      method: "PUT",
      headers: { ...authorizationHeaders(token), "Content-Type": "application/json" },
      body: JSON.stringify(input),
    },
    "Não foi possível editar o card.",
  );
}

export function moveTaskPosition(token: string, taskId: string, newPosition: number): Promise<TaskRecord> {
  return requestApi<TaskRecord>(
    `/api/v1/tasks/${taskId}/move`,
    {
      method: "PATCH",
      headers: { ...authorizationHeaders(token), "Content-Type": "application/json" },
      body: JSON.stringify({ newPosition }),
    },
    "Não foi possível reordenar o card.",
  );
}

export function moveTaskToTaskGroup(token: string, taskId: string, taskGroupId: string): Promise<TaskRecord> {
  return requestApi<TaskRecord>(
    `/api/v1/tasks/${taskId}/task-group`,
    {
      method: "PATCH",
      headers: { ...authorizationHeaders(token), "Content-Type": "application/json" },
      body: JSON.stringify({ taskGroupId }),
    },
    "Não foi possível mover o card para outra coluna.",
  );
}

export function restoreTask(token: string, taskId: string): Promise<void> {
  return requestApi<void>(
    `/api/v1/tasks/${taskId}/restore`,
    { method: "PATCH", headers: authorizationHeaders(token) },
    "Não foi possível restaurar o card.",
  );
}

export function deleteTask(token: string, taskId: string): Promise<void> {
  return requestApi<void>(
    `/api/v1/tasks/${taskId}`,
    { method: "DELETE", headers: authorizationHeaders(token) },
    "Não foi possível excluir o card.",
  );
}
