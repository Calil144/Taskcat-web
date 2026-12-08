import { Archive, PaintBucket } from "lucide-react";
import ActionMenu, { type MenuAction } from "../ui/ActionMenu";
export default function BoardActionsMenu({ onArchivedItems, onChangeColor, canManage }: { onArchivedItems: () => void; onChangeColor: () => void; canManage: boolean }) {
  const actions: MenuAction[] = [{ label: "Itens arquivados", icon: Archive, onSelect: onArchivedItems }];
  if (canManage) actions.push({ label: "Mudar cor do quadro", icon: PaintBucket, onSelect: onChangeColor });
  return <ActionMenu label="Ações do quadro" actions={actions} className="board-actions-menu" triggerClassName="board-actions-trigger" />;
}
