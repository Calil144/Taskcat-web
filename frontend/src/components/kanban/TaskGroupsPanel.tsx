import { useEffect, useState, type FormEvent } from "react";
import { Archive, ArchiveRestore, Ellipsis, Pencil, Plus, Trash2 } from "lucide-react";
import { DragDropProvider, type DragEndEvent } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";
import ConfirmTaskGroupActionModal, { type TaskGroupAction } from "./ConfirmTaskGroupActionModal";
import IconButton from "../ui/IconButton";
import Modal from "../ui/Modal";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import { archiveTaskGroup, createTaskGroup, deleteTaskGroup, getBoardTaskGroups, getTaskGroupTasks, moveTaskGroup, moveTaskPosition, moveTaskToTaskGroup, renameTaskGroup, restoreTaskGroup } from "../../services/kanbanService";
import type { TaskGroup } from "../../types/kanban";
import type { TaskRecord } from "../../types/task";
import type { ProjectMember } from "../../types/project";
import TaskCardsPanel from "./TaskCardsPanel";
import SortableTaskGroup from "./SortableTaskGroup";
import modalCat from "../../assets/cats/modal-cat.svg";

interface PendingAction {
  action: TaskGroupAction;
  group: TaskGroup;
}

export default function TaskGroupsPanel({ boardId, canManage, members, refreshKey = 0 }: { boardId: string; canManage: boolean; members: ProjectMember[]; refreshKey?: number }) {
  const { session } = useAuth();
  const toast = useToast();
  const token = session?.accessToken ?? "";
  const [view, setView] = useState<"active" | "archived">("active");
  const [groups, setGroups] = useState<TaskGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openMenuGroupId, setOpenMenuGroupId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [actionSaving, setActionSaving] = useState(false);
  const [columnForm, setColumnForm] = useState<{ group: TaskGroup | null } | null>(null);
  const [columnName, setColumnName] = useState("");
  const [columnSaving, setColumnSaving] = useState(false);
  const [movementRevision, setMovementRevision] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadGroups() {
      if (!token) {
        setGroups([]);
        setError("Sessão expirada. Entre novamente.");
        setLoading(false);
        return;
      }
      setLoading(true);
      setError("");
      try {
        const result = await getBoardTaskGroups(token, boardId, view === "archived");
        if (!cancelled) setGroups(result);
      } catch (e) {
        const message = e instanceof Error ? e.message : "Não foi possível carregar as colunas.";
        if (!cancelled) {
          setError(message);
          toast.error(message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadGroups();
    return () => { cancelled = true; };
  }, [token, boardId, view, toast, refreshKey]);

  useEffect(() => {
    if (!openMenuGroupId) return;
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (event.target instanceof Element && !event.target.closest(".task-group-menu--open")) setOpenMenuGroupId(null);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const trigger = document.querySelector<HTMLButtonElement>(".task-group-menu--open > .icon-button-wrap > button");
      setOpenMenuGroupId(null);
      trigger?.focus();
    };
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [openMenuGroupId]);

  function handleTabKeys(event: React.KeyboardEvent<HTMLDivElement>) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const nextTab = event.key === "Home" || event.key === "ArrowLeft" ? "active" : "archived";
    setView(nextTab);
    event.currentTarget.querySelector<HTMLButtonElement>(`[data-tab='${nextTab}']`)?.focus();
  }

  function openCreateColumn() {
    setColumnName("");
    setColumnForm({ group: null });
  }

  function openRenameColumn(group: TaskGroup) {
    setColumnName(group.name);
    setColumnForm({ group });
  }

  async function saveColumn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || !columnForm || (view === "archived" && !columnForm.group)) return;
    const name = columnName.trim();
    if (!name) return;

    setColumnSaving(true);
    try {
      if (columnForm.group) {
        await renameTaskGroup(token, columnForm.group.id, name);
        setGroups(current => current.map(group => group.id === columnForm.group?.id ? { ...group, name } : group));
        toast.success("Coluna renomeada com sucesso.");
      } else {
        const position = (groups.reduce((max, group) => Math.max(max, group.position), -1)) + 1;
        const id = await createTaskGroup(token, boardId, name, position);
        setGroups(current => [...current, { id, boardId, name, position, isArchived: false }]
          .sort((left, right) => left.position - right.position));
        toast.success("Coluna criada com sucesso.");
      }
      setColumnForm(null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível salvar a coluna.");
    } finally {
      setColumnSaving(false);
    }
  }

  async function confirmTaskGroupAction() {
    if (!token || !pendingAction) return;
    setActionSaving(true);
    try {
      if (pendingAction.action === "archive") {
        await archiveTaskGroup(token, pendingAction.group.id);
        toast.success("Coluna arquivada com sucesso.");
      } else if (pendingAction.action === "restore") {
        await restoreTaskGroup(token, pendingAction.group.id);
        toast.success("Coluna desarquivada com sucesso.");
      } else {
        await deleteTaskGroup(token, pendingAction.group.id);
        toast.success("Coluna excluída permanentemente.");
      }
      setGroups(current => current.filter(group => group.id !== pendingAction.group.id));
      setPendingAction(null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível concluir a ação na coluna.");
    } finally {
      setActionSaving(false);
    }
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { source, target } = event.operation;
    if (event.canceled || !source || !target) return;

    if (source.type === "column" && isSortable(target) && target.type === "column") {
      if (!token) return;
      const groupId = String(source.data.taskGroupId ?? "");
      const nextPosition = target.index;
      const currentIndex = groups.findIndex(group => group.id === groupId);
      const destinationGroup = groups[nextPosition];
      if (!groupId || currentIndex < 0 || !destinationGroup || currentIndex === nextPosition) return;

      try {
        await moveTaskGroup(token, groupId, boardId, destinationGroup.position);
        try {
          setGroups(await getBoardTaskGroups(token, boardId, false));
        } catch {
          setGroups(current => {
            const ordered = [...current];
            const [moved] = ordered.splice(currentIndex, 1);
            ordered.splice(nextPosition, 0, moved);
            return ordered;
          });
        }
        toast.success("Coluna reordenada com sucesso.");
      } catch (cause) {
        try {
          setGroups(await getBoardTaskGroups(token, boardId, false));
        } catch {
          // Keep the current order when the recovery request also fails.
        }
        toast.error(cause instanceof Error ? cause.message : "Não foi possível reordenar as colunas.");
      }
      return;
    }

    if (source.type !== "task") return;
    const task = source.data.task as TaskRecord | undefined;
    const sourceTaskGroupId = String(source.data.taskGroupId ?? task?.taskGroupId ?? "");
    const targetTaskGroupId = String(target.data.taskGroupId ?? "");
    if (!token || !task?.id || !sourceTaskGroupId || !targetTaskGroupId) return;

    try {
      const destinationTasks = isSortable(target)
        ? null
        : await getTaskGroupTasks(token, targetTaskGroupId, false);
      const targetIndex = isSortable(target)
        ? target.index
        : destinationTasks?.length ?? 0;

      if (sourceTaskGroupId === targetTaskGroupId) {
        const movedTask = await moveTaskPosition(token, task.id, targetIndex);
        if (movedTask.id !== task.id || movedTask.taskGroupId !== sourceTaskGroupId || movedTask.position !== targetIndex) {
          throw new Error("O servidor não confirmou a reordenação do card.");
        }
      } else {
        const movedTask = await moveTaskToTaskGroup(token, task.id, targetTaskGroupId);
        if (movedTask.id !== task.id || movedTask.taskGroupId !== targetTaskGroupId) {
          throw new Error("O servidor não confirmou a mudança de coluna do card.");
        }
        const positionedTask = await moveTaskPosition(token, task.id, targetIndex);
        if (positionedTask.id !== task.id || positionedTask.taskGroupId !== targetTaskGroupId || positionedTask.position !== targetIndex) {
          throw new Error("O servidor não confirmou a posição do card na nova coluna.");
        }
      }

      const [sourceTasks, destinationTasksAfter] = await Promise.all([
        getTaskGroupTasks(token, sourceTaskGroupId, false),
        sourceTaskGroupId === targetTaskGroupId
          ? Promise.resolve(null)
          : getTaskGroupTasks(token, targetTaskGroupId, false),
      ]);
      const isPersisted = sourceTaskGroupId === targetTaskGroupId
        ? sourceTasks.some(item => item.id === task.id)
        : Boolean(destinationTasksAfter?.some(item => item.id === task.id)
          && !sourceTasks.some(item => item.id === task.id));
      if (!isPersisted) {
        throw new Error("A API respondeu, mas não confirmou a nova coluna do card.");
      }
      setMovementRevision(revision => revision + 1);
      toast.success(sourceTaskGroupId === targetTaskGroupId
        ? "Card reordenado com sucesso."
        : "Card movido para outra coluna com sucesso.");
    } catch (cause) {
      setMovementRevision(revision => revision + 1);
      toast.error(cause instanceof Error ? cause.message : "Não foi possível mover o card no servidor.");
    }
  }

  return <div className="task-groups-panel">
    <div className="task-groups-tabs" role="tablist" aria-label="Colunas" onKeyDown={handleTabKeys}>
      <button type="button" id={`active-groups-${boardId}`} data-tab="active" role="tab" aria-controls={`groups-panel-${boardId}`} aria-selected={view === "active"} tabIndex={view === "active" ? 0 : -1} className={view === "active" ? "active" : ""} onClick={() => setView("active")}>Colunas ativas</button>
      <button type="button" id={`archived-groups-${boardId}`} data-tab="archived" role="tab" aria-controls={`groups-panel-${boardId}`} aria-selected={view === "archived"} tabIndex={view === "archived" ? 0 : -1} className={view === "archived" ? "active" : ""} onClick={() => setView("archived")}>Colunas arquivadas</button>
    </div>

    <div id={`groups-panel-${boardId}`} className="task-groups-content" role="tabpanel" aria-labelledby={view === "active" ? `active-groups-${boardId}` : `archived-groups-${boardId}`}>
      {loading ? <p role="status">Carregando colunas...</p>
        : error ? <p className="workspace-error" role="alert">{error}</p>
          : groups.length === 0 && (view === "archived" || !canManage) ? <div className="workspace-empty task-groups-empty"><p>{view === "active" ? "Nenhuma coluna ativa neste quadro." : "Nenhuma coluna arquivada neste quadro."}</p></div>
            : <DragDropProvider onDragEnd={event => void handleDragEnd(event)}>
              <ol className="workspace-task-groups">{groups.map((group, index) => <SortableTaskGroup key={group.id} group={group} index={index} disabled={!canManage || view !== "active"} taskDropDisabled={view !== "active" || group.isArchived}>
              <TaskCardsPanel
                key={`${group.id}-${movementRevision}-${refreshKey}`}
                taskGroupId={group.id}
                columnName={group.name}
                token={token}
                active={!group.isArchived}
                members={members}
              />
              {canManage && <div className={`task-group-menu${openMenuGroupId === group.id ? " task-group-menu--open" : ""}`} onBlur={event => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpenMenuGroupId(null);
              }}>
                <IconButton icon={Ellipsis} label={`Ações da coluna ${group.name}`} tooltip={false} onClick={() => setOpenMenuGroupId(current => current === group.id ? null : group.id)} />
                {openMenuGroupId === group.id && <div className="task-group-menu-dropdown" role="group" aria-label={`Ações da coluna ${group.name}`}>
                  <div className="task-group-menu-item"><IconButton icon={Pencil} label={`Renomear ${group.name}`} text="Renomear" onClick={() => { setOpenMenuGroupId(null); openRenameColumn(group); }} /></div>
                  {view === "active"
                    ? <div className="task-group-menu-item"><IconButton icon={Archive} label={`Arquivar ${group.name}`} text="Arquivar" onClick={() => { setOpenMenuGroupId(null); setPendingAction({ action: "archive", group }); }} /></div>
                    : <div className="task-group-menu-item"><IconButton icon={ArchiveRestore} label={`Desarquivar ${group.name}`} text="Desarquivar" onClick={() => { setOpenMenuGroupId(null); setPendingAction({ action: "restore", group }); }} /></div>}
                  <div className="task-group-menu-item"><IconButton icon={Trash2} label={`Excluir ${group.name}`} text="Excluir" variant="destructive" onClick={() => { setOpenMenuGroupId(null); setPendingAction({ action: "delete", group }); }} /></div>
                </div>}
              </div>}
              </SortableTaskGroup>)}{view === "active" && canManage && <li className="workspace-task-group-add"><button type="button" className="workspace-task-group-add-button" aria-label="Adicionar coluna" onClick={openCreateColumn}><Plus size={28} aria-hidden="true" /></button></li>}</ol>
            </DragDropProvider>}
    </div>

    <Modal open={Boolean(columnForm)} onClose={() => { if (!columnSaving) setColumnForm(null); }} title={columnForm?.group ? "Renomear Coluna" : "Criar Coluna"} className="workspace-form-dialog">
      <form className="workspace-column-form workspace-form-modal" onSubmit={event => void saveColumn(event)}>
        <label htmlFor={`task-group-name-${boardId}`}>Nome da coluna</label>
        <input id={`task-group-name-${boardId}`} value={columnName} onChange={event => setColumnName(event.target.value)} maxLength={50} placeholder="EX: Coluna 1" required autoFocus />
        <p className="field-hint">Informe um nome com até 50 caracteres.</p>
        <div className="workspace-column-form-actions">
          <button type="submit" disabled={columnSaving}>{columnSaving ? "Criando..." : columnForm?.group ? "Salvar" : "Criar"}</button>
        </div>
        <img className="workspace-modal-cat" src={modalCat} alt="" aria-hidden="true" />
      </form>
    </Modal>

    <ConfirmTaskGroupActionModal
      action={pendingAction?.action ?? null}
      name={pendingAction?.group.name ?? ""}
      saving={actionSaving}
      onClose={() => { if (!actionSaving) setPendingAction(null); }}
      onConfirm={() => void confirmTaskGroupAction()}
    />
  </div>;
}
