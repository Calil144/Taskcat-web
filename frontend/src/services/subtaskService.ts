import type { Subtask } from "../types/subtask";
import { ApiError, requestApi } from "./apiClient";

function authorizationHeaders(token: string, json = false): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
    ...(json ? { "Content-Type": "application/json" } : {}),
  };
}

function normalizeSubtask(value: unknown): Subtask {
  if (typeof value !== "object" || value === null) {
    throw new ApiError("A API retornou um item de checklist inválido.", "INVALID_RESPONSE");
  }

  const item = value as Record<string, unknown>;
  const id = item.id;
  const taskId = item.taskId ?? item.taskID;
  const description = item.description ?? item.texto;
  const position = item.position ?? item.posicao;
  const completed = item.completed ?? item.status ?? item.isCompleted;
  const createdAt = item.createdAt ?? item.data;

  if (typeof id !== "string" || typeof taskId !== "string" || typeof description !== "string"
    || typeof position !== "number" || typeof completed !== "boolean") {
    throw new ApiError("A API retornou campos de checklist em formato inválido.", "INVALID_RESPONSE");
  }

  return {
    id,
    taskId,
    description,
    position,
    completed,
    createdAt: typeof createdAt === "string" ? createdAt : "",
  };
}

export async function getTaskSubtasks(token: string, taskId: string): Promise<Subtask[]> {
  const result = await requestApi<unknown>(
    `/api/v1/subtasks/task-groups/${taskId}`,
    { headers: authorizationHeaders(token), cache: "no-store" },
    "Não foi possível carregar o checklist do card.",
  );

  if (!Array.isArray(result)) {
    throw new ApiError("A API retornou uma lista de checklist inválida.", "INVALID_RESPONSE");
  }

  return result.map(normalizeSubtask);
}

export async function createSubtask(token: string, taskId: string, description: string, position: number): Promise<string> {
  const result = await requestApi<{ id: string }>(
    "/api/v1/subtasks",
    {
      method: "POST",
      headers: authorizationHeaders(token, true),
      body: JSON.stringify({ taskId, description, position }),
    },
    "Não foi possível adicionar o item ao checklist.",
  );
  return result.id;
}

export function updateSubtaskDescription(token: string, subtaskId: string, description: string): Promise<void> {
  return requestApi<void>(
    `/api/v1/subtasks/${subtaskId}/texto?texto=${encodeURIComponent(description)}`,
    { method: "PATCH", headers: authorizationHeaders(token) },
    "Não foi possível editar o item do checklist.",
  );
}

export function updateSubtaskCompletion(token: string, subtaskId: string, completed: boolean): Promise<void> {
  return requestApi<void>(
    `/api/v1/subtasks/${subtaskId}/status?status=${completed}`,
    { method: "PATCH", headers: authorizationHeaders(token) },
    "Não foi possível atualizar o item do checklist.",
  );
}

export function deleteSubtask(token: string, subtaskId: string): Promise<void> {
  return requestApi<void>(
    `/api/v1/subtasks/${subtaskId}`,
    { method: "DELETE", headers: authorizationHeaders(token) },
    "Não foi possível excluir o item do checklist.",
  );
}
