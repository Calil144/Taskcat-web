import Modal from "../ui/Modal";

export type ConfirmAction = "archive" | "restore" | "delete";
const labels: Record<ConfirmAction, { title: string; verb: string; description: (name: string) => string }> = {
  archive: { title: "Arquivar projeto", verb: "Arquivar", description: name => `Arquivar “${name}”? O projeto deixará a lista de ativos.` },
  restore: { title: "Restaurar projeto", verb: "Restaurar", description: name => `Restaurar “${name}” e seus quadros e tarefas?` },
  delete: { title: "Excluir projeto permanentemente", verb: "Excluir", description: name => `Excluir “${name}” permanentemente? Essa operação não pode ser desfeita.` },
};
export default function ConfirmActionModal({ action, name, saving, onClose, onConfirm, entity = "project" }: { action: ConfirmAction | null; name: string; saving: boolean; onClose: () => void; onConfirm: () => void; entity?: "project" | "task" }) {
  const item = action ? entity === "task" ? {
    title: action === "archive" ? "Arquivar task" : "Excluir task permanentemente",
    verb: action === "archive" ? "Arquivar" : "Excluir permanentemente",
    description: (taskName: string) => action === "archive"
      ? `Arquivar a task “${taskName}”? Ela deixará de aparecer entre as tasks ativas.`
      : `Excluir a task “${taskName}” permanentemente? Essa operação não pode ser desfeita.`,
  } : labels[action] : null;
  return <Modal open={Boolean(action)} onClose={onClose} title={item?.title ?? "Confirmar ação"}><div className={action === "delete" ? "confirm-danger" : ""}><p>{item?.description(name)}</p><div className="project-form-actions confirm-action-buttons"><button type="button" className={action === "delete" ? "delete-button" : action === "archive" ? "archive-button" : ""} disabled={saving} onClick={onConfirm}>{saving ? "Processando..." : item?.verb}</button></div></div></Modal>;
}
