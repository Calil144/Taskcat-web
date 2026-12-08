import { useCallback, useEffect, useId, useState, type FormEvent } from "react";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { useToast } from "../../hooks/useToast";
import { createSubtask, deleteSubtask, getTaskSubtasks, updateSubtaskCompletion, updateSubtaskDescription } from "../../services/subtaskService";
import type { Subtask } from "../../types/subtask";

export default function TaskChecklist({ taskId, token }: { taskId: string; token: string }) {
  const id = useId();
  const toast = useToast();
  const [items, setItems] = useState<Subtask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingDescription, setEditingDescription] = useState("");
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadItems = useCallback(async () => {
    if (!token) {
      setError("Sessão expirada. Entre novamente.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      setItems(await getTaskSubtasks(token, taskId));
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Não foi possível carregar o checklist do card.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [taskId, token, toast]);

  useEffect(() => { void loadItems(); }, [loadItems]); // eslint-disable-line react-hooks/set-state-in-effect

  async function addItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = description.trim();
    if (!token || !text || saving) return;
    setSaving(true);
    try {
      const position = items.reduce((max, item) => Math.max(max, item.position), -1) + 1;
      const newId = await createSubtask(token, taskId, text, position);
      setItems(current => [...current, { id: newId, taskId, description: text, position, completed: false, createdAt: new Date().toISOString() }]);
      setDescription("");
      toast.success("Item adicionado ao checklist.");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Não foi possível adicionar o item ao checklist.");
    } finally { setSaving(false); }
  }

  async function toggleItem(item: Subtask) {
    if (!token || busyId) return;
    setBusyId(item.id);
    try {
      await updateSubtaskCompletion(token, item.id, !item.completed);
      setItems(current => current.map(entry => entry.id === item.id ? { ...entry, completed: !item.completed } : entry));
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Não foi possível atualizar o item.");
    } finally { setBusyId(null); }
  }

  async function saveEdit(item: Subtask) {
    const text = editingDescription.trim();
    if (!token || !text || busyId) return;
    setBusyId(item.id);
    try {
      await updateSubtaskDescription(token, item.id, text);
      setItems(current => current.map(entry => entry.id === item.id ? { ...entry, description: text } : entry));
      setEditingId(null);
      toast.success("Item do checklist atualizado.");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Não foi possível editar o item do checklist.");
    } finally { setBusyId(null); }
  }

  async function removeItem(item: Subtask) {
    if (!token || busyId) return;
    setBusyId(item.id);
    try {
      await deleteSubtask(token, item.id);
      setItems(current => current.filter(entry => entry.id !== item.id));
      setPendingDeleteId(null);
      toast.success("Item removido do checklist.");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Não foi possível excluir o item do checklist.");
    } finally { setBusyId(null); }
  }

  const completed = items.filter(item => item.completed).length;
  return <section className="task-checklist" aria-labelledby={`${id}-heading`}>
    <div className="task-checklist__heading"><h3 id={`${id}-heading`}>Checklist</h3>{items.length > 0 && <span>{completed}/{items.length} concluídos</span>}</div>
    {loading ? <p role="status">Carregando checklist...</p>
      : error ? <div className="task-checklist__status" role="alert"><span>{error}</span><button type="button" onClick={() => void loadItems()}>Tentar novamente</button></div>
        : items.length === 0 ? <p className="task-checklist__empty">Nenhum item neste checklist.</p>
          : <ul className="task-checklist__list">{items.map(item => <li key={item.id} className={item.completed ? "is-complete" : ""}>
            {editingId === item.id ? <form className="task-checklist__edit" onSubmit={event => { event.preventDefault(); void saveEdit(item); }}>
              <input aria-label="Descrição do item" value={editingDescription} onChange={event => setEditingDescription(event.target.value)} required autoFocus />
              <button type="submit" aria-label="Salvar item" disabled={busyId === item.id || !editingDescription.trim()}><Check size={15} /></button>
              <button type="button" aria-label="Cancelar edição" onClick={() => setEditingId(null)}><X size={15} /></button>
            </form> : <>
              <label><input type="checkbox" checked={item.completed} disabled={busyId === item.id} onChange={() => void toggleItem(item)} /><span>{item.description}</span></label>
              <div className="task-checklist__actions">
                {pendingDeleteId === item.id ? <>
                  <button type="button" aria-label={`Confirmar exclusão de ${item.description}`} title="Confirmar exclusão" disabled={Boolean(busyId)} onClick={() => void removeItem(item)}><Check size={14} /></button>
                  <button type="button" aria-label="Cancelar exclusão" title="Cancelar" disabled={Boolean(busyId)} onClick={() => setPendingDeleteId(null)}><X size={14} /></button>
                </> : <>
                  <button type="button" aria-label={`Editar ${item.description}`} title="Editar item" disabled={Boolean(busyId)} onClick={() => { setPendingDeleteId(null); setEditingId(item.id); setEditingDescription(item.description); }}><Pencil size={14} /></button>
                  <button type="button" aria-label={`Excluir ${item.description}`} title="Excluir item" disabled={Boolean(busyId)} onClick={() => setPendingDeleteId(item.id)}><Trash2 size={14} /></button>
                </>}
              </div>
            </>}
          </li>)}</ul>}
    {!loading && !error && <form className="task-checklist__add" onSubmit={event => void addItem(event)}>
      <label className="visually-hidden" htmlFor={`${id}-new`}>Novo item do checklist</label>
      <input id={`${id}-new`} value={description} onChange={event => setDescription(event.target.value)} placeholder="Adicionar um item" />
      <button type="submit" aria-label="Adicionar item ao checklist" disabled={saving || !description.trim()}>{saving ? "Salvando..." : <><Plus size={15} />Adicionar</>}</button>
    </form>}
  </section>;
}
