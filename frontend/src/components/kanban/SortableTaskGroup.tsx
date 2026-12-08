import { sortableTransition } from "../../utils/motion";
import { useState, type ReactNode } from "react";
import { KeyboardSensor, PointerSensor, useDroppable } from "@dnd-kit/react";
import { useSortable } from "@dnd-kit/react/sortable";
import type { TaskGroup } from "../../types/kanban";

interface SortableTaskGroupProps {
  group: TaskGroup;
  index: number;
  disabled: boolean;
  taskDropDisabled: boolean;
  children: ReactNode;
}

const sortableSensors = [
  PointerSensor.configure({ preventActivation: event => event.target instanceof Element && Boolean(event.target.closest("button, a, input, textarea, select, [data-dnd-block-column]")) }),
  KeyboardSensor,
];

export default function SortableTaskGroup({ group, index, disabled, taskDropDisabled, children }: SortableTaskGroupProps) {
  const [transition] = useState(sortableTransition);
  const sortable = useSortable({
    transition,
    id: `column:${group.id}`,
    index,
    type: "column",
    group: "columns",
    accept: "column",
    disabled,
    sensors: sortableSensors,
    data: { kind: "column", taskGroupId: group.id },
  });
  const taskDrop = useDroppable({
    id: `task-group:${group.id}`,
    type: "task-group",
    accept: "task",
    collisionPriority: 1,
    disabled: taskDropDisabled,
    data: { taskGroupId: group.id },
  });

  return <li
    ref={element => { sortable.ref(element); taskDrop.ref(element); }}
    className={`workspace-task-group${sortable.isDragging ? " workspace-task-group--dragging" : ""}${taskDrop.isDropTarget ? " workspace-task-group--drop-target" : ""}`}
  >
    <header className="workspace-task-group-heading">
      <span className="workspace-task-group-name">{group.name}</span>
    </header>
    {children}
  </li>;
}
