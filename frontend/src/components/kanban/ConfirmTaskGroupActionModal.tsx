import Modal from "../ui/Modal";

export type TaskGroupAction = "archive" | "restore" | "delete";

const copy: Record<TaskGroupAction, { title: string; confirm: string; description: (name: string) => string }> = {
  archive: {
    title: "Arquivar coluna",
    confirm: "Arquivar coluna",
    description: name => `Arquivar “${name}”? Ela deixará a lista de colunas ativas.`,
  },
  restore: {
    title: "Desarquivar coluna",
    confirm: "Desarquivar coluna",
    description: name => `Desarquivar “${name}” e devolvê-la às colunas ativas?`,
  },
  delete: {
    title: "Excluir coluna permanentemente",
    confirm: "Excluir permanentemente",
    description: name => `Excluir “${name}” permanentemente? Esta operação não pode ser desfeita.`,
  },
};

export default function ConfirmTaskGroupActionModal({
  action,
  name,
  saving,
  onClose,
  onConfirm,
}: {
  action: TaskGroupAction | null;
  name: string;
  saving: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const item = action ? copy[action] : null;

  return <Modal open={Boolean(action)} onClose={onClose} title={item?.title ?? "Confirmar ação"}>
    <div className={action === "delete" ? "task-group-delete-warning" : ""}>
      <p>{item?.description(name)}</p>
      {action === "delete" && <p>As tarefas e subtarefas desta coluna também serão excluídas.</p>}
      <div className="task-group-confirm-actions">
        <button type="button" className={action === "delete" ? "task-group-delete-button" : ""} disabled={saving} onClick={onConfirm}>
          {saving ? "Processando..." : item?.confirm}
        </button>
        <button type="button" className="task-group-cancel-button" disabled={saving} onClick={onClose}>Cancelar</button>
      </div>
    </div>
  </Modal>;
}
