import type { TaskRecord, UpdateTaskInput } from "../types/task";

const STORAGE_KEY = "taskcat.task-movements.v1";

interface StoredMovement {
  task: TaskRecord;
  sourceTaskGroupId: string;
  taskGroupId: string;
}

interface StoredState {
  movements: Record<string, StoredMovement>;
  orders: Record<string, string[]>;
}

function readState(): StoredState {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return { movements: {}, orders: {} };

  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== "object" || parsed === null) throw new Error("Os dados locais de movimentação estão inválidos.");
  const state = parsed as Partial<StoredState>;
  return {
    movements: state.movements ?? {},
    orders: state.orders ?? {},
  };
}

function writeState(state: StoredState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function applyLocalTaskMovements(taskGroupId: string, serverTasks: TaskRecord[]): TaskRecord[] {
  const state = readState();
  const tasksById = new Map<string, TaskRecord>();

  for (const task of serverTasks) {
    const movement = state.movements[task.id];
    if (!movement || movement.taskGroupId === taskGroupId) tasksById.set(task.id, movement?.task ?? task);
  }

  for (const movement of Object.values(state.movements)) {
    if (movement.taskGroupId === taskGroupId) tasksById.set(movement.task.id, movement.task);
  }

  const tasks = [...tasksById.values()];
  const order = state.orders[taskGroupId] ?? [];
  const orderIndex = new Map(order.map((id, index) => [id, index]));
  return tasks.sort((left, right) => {
    const leftIndex = orderIndex.get(left.id);
    const rightIndex = orderIndex.get(right.id);
    if (leftIndex !== undefined || rightIndex !== undefined) {
      return (leftIndex ?? Number.MAX_SAFE_INTEGER) - (rightIndex ?? Number.MAX_SAFE_INTEGER);
    }
    return left.position - right.position;
  });
}

export function saveLocalTaskOrder(taskGroupId: string, tasks: TaskRecord[]) {
  const state = readState();
  state.orders[taskGroupId] ??= tasks.map(task => task.id);
  writeState(state);
}

export function moveTaskLocally(
  task: TaskRecord,
  targetTaskGroupId: string,
  targetIndex?: number,
) {
  const state = readState();
  const sourceTaskGroupId = task.taskGroupId;
  const sourceOrder = (state.orders[sourceTaskGroupId] ?? []).filter(id => id !== task.id);
  const targetOrder = [...(state.orders[targetTaskGroupId] ?? [])].filter(id => id !== task.id);
  const insertionIndex = targetIndex === undefined
    ? targetOrder.length
    : Math.max(0, Math.min(targetIndex, targetOrder.length));
  targetOrder.splice(insertionIndex, 0, task.id);

  state.orders[sourceTaskGroupId] = sourceOrder;
  state.orders[targetTaskGroupId] = targetOrder;
  const movedTask = { ...task, taskGroupId: targetTaskGroupId, position: insertionIndex };
  state.movements[task.id] = {
    task: movedTask,
    sourceTaskGroupId: state.movements[task.id]?.sourceTaskGroupId ?? sourceTaskGroupId,
    taskGroupId: targetTaskGroupId,
  };
  writeState(state);
}

export function reorderTaskLocally(task: TaskRecord, targetIndex: number) {
  const state = readState();
  const taskGroupId = task.taskGroupId;
  const order = [...(state.orders[taskGroupId] ?? [])].filter(id => id !== task.id);
  const insertionIndex = Math.max(0, Math.min(targetIndex, order.length));
  order.splice(insertionIndex, 0, task.id);
  state.orders[taskGroupId] = order;

  const movement = state.movements[task.id];
  if (movement) {
    state.movements[task.id] = {
      ...movement,
      task: { ...movement.task, position: insertionIndex },
    };
  }
  writeState(state);
}

export function clearLocalTaskMovement(taskId: string) {
  const state = readState();
  const movement = state.movements[taskId];
  if (!movement) return;

  delete state.movements[taskId];
  for (const [taskGroupId, order] of Object.entries(state.orders)) {
    state.orders[taskGroupId] = order.filter(id => id !== taskId);
  }
  writeState(state);
}

// Moved cards keep a local snapshot; editing must refresh it without changing their column or order.
export function updateLocalTaskDetails(taskId: string, details: UpdateTaskInput) {
  const state = readState();
  const movement = state.movements[taskId];
  if (!movement) return;

  movement.task = { ...movement.task, ...details };
  writeState(state);
}
