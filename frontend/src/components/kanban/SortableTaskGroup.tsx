/* dnd-kit exposes its sortable callback refs and live drag state through the hook result. */
/* eslint-disable react-hooks/refs */
import type { ReactNode } from "react";
import { GripVertical } from "lucide-react";
import { useSortable } from "@dnd-kit/react/sortable";
import type { TaskGroup } from "../../types/kanban";

interface SortableTaskGroupProps {
  group: TaskGroup;
  index: number;
  disabled: boolean;
  children: ReactNode;
}

export default function SortableTaskGroup({ group, index, disabled, children }: SortableTaskGroupProps) {
  const sortable = useSortable({
    id: `column:${group.id}`,
    index,
    type: "column",
    group: "columns",
    accept: "column",
    disabled,
    data: { kind: "column", taskGroupId: group.id },
  });

  return <li
    ref={sortable.ref}
    className={`workspace-task-group${sortable.isDragging ? " workspace-task-group--dragging" : ""}`}
  >
    <header className="workspace-task-group-heading">
      {!disabled && <button
        ref={sortable.handleRef}
        type="button"
        className="workspace-task-group-drag-handle"
        aria-label={`Mover coluna ${group.name}`}
        title="Arraste para reordenar as colunas"
      ><GripVertical size={18} aria-hidden="true" /></button>}
      <span className="workspace-task-group-name">{group.name}</span>
    </header>
    {children}
  </li>;
}
