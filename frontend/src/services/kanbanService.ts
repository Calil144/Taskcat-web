import type { Board, TaskGroup } from "../types/kanban";
import { requestApi } from "./apiClient";

function authorizationHeaders(token: string): HeadersInit {
  return { Authorization: `Bearer ${token}` };
}

export async function getProjectBoards(token: string, projectId: string): Promise<Board[]> {
  const result = await requestApi<{ boards: Board[] }>(
    `/api/v1/boards/project/${projectId}`,
    { headers: authorizationHeaders(token) },
    "Não foi possível carregar os quadros do projeto.",
  );
  return result.boards;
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

export function deleteTaskGroup(token: string, taskGroupId: string): Promise<void> {
  return requestApi<void>(
    `/api/v1/task-groups/${taskGroupId}`,
    { method: "DELETE", headers: authorizationHeaders(token) },
    "Não foi possível excluir a coluna.",
  );
}
