import { Archive, ArchiveRestore, Info, Pencil, Trash2 } from "lucide-react";
import ActionMenu, { type MenuAction } from "../ui/ActionMenu";
type Props = { archived?: boolean; onEdit?: () => void; onDetails?: () => void; onArchive?: () => void; onRestore?: () => void; onDelete: () => void };
export default function ProjectActionMenu({ archived, onEdit, onDetails, onArchive, onRestore, onDelete }: Props) {
  const actions: MenuAction[] = [];
  if (archived) { if (onRestore) actions.push({ label: "Restaurar", icon: ArchiveRestore, onSelect: onRestore }); }
  else { if (onEdit) actions.push({ label: "Editar", icon: Pencil, onSelect: onEdit }); if (onDetails) actions.push({ label: "Detalhes", icon: Info, onSelect: onDetails }); if (onArchive) actions.push({ label: "Arquivar", icon: Archive, onSelect: onArchive }); }
  actions.push({ label: "Deletar", icon: Trash2, onSelect: onDelete, destructive: true });
  return <ActionMenu label="Ações do projeto" actions={actions} />;
}
