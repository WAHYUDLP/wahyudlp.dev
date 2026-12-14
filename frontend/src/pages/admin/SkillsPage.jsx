import { useEffect, useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { ICON_OPTIONS, SkillIcon } from '../../utils/iconRegistry';

const EMPTY = { name: '', category: 'Web', icon_key: 'code', sort_order: 0 };
const CATEGORIES = ['Web', 'Frontend', 'Backend', 'AI', 'Mobile', 'Infra', 'Database', 'Tools'];

export default function SkillsPage() {
  const { showSuccess, showError } = useToast();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY);
  const [savingEdit, setSavingEdit] = useState(false);

  const load = async () => {
    const { data } = await api.get('/admin/skills');
    setItems(data.data || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/admin/skills', form);
      setForm(EMPTY);
      await load();
      showSuccess('Skill added successfully.');
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to add skill.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setEditForm({
      name: item.name,
      category: item.category,
      icon_key: item.icon_key,
      sort_order: item.sort_order ?? 0,
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSavingEdit(true);
    try {
      await api.put(`/admin/skills/${editingId}`, editForm);
      setEditingId(null);
      await load();
      showSuccess('Skill updated successfully.');
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to update skill.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this skill/tech item?')) return;
    await api.delete(`/admin/skills/${id}`);
    setItems((prev) => prev.filter((s) => s.id !== id));
    showSuccess('Skill deleted.', 'Deleted');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Skills & Tech Stack</h1>
        <p className="mt-1 text-sm text-muted">
          Manage your technologies and tools. Items added here automatically appear as Tech Stack options when creating or editing projects.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-lg border border-line bg-surface p-5 dark:border-line-dark dark:bg-ink-surface"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-1 block text-xs font-medium">Tech / Skill Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Laravel, PyTorch"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Icon</label>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-line bg-paper dark:border-line-dark dark:bg-ink">
                <SkillIcon iconKey={form.icon_key} className="h-4 w-4" />
              </div>
              <select
                value={form.icon_key}
                onChange={(e) => setForm({ ...form, icon_key: e.target.value })}
                className="w-full rounded-md border border-line bg-paper px-2.5 py-2 text-sm dark:border-line-dark dark:bg-ink"
              >
                {ICON_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Display Order</label>
            <input
              type="number"
              min={0}
              placeholder="0"
              value={form.sort_order}
              onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
            />
          </div>

          <div className="flex items-end gap-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-[38px] flex-1 items-center justify-center gap-1 rounded-md bg-accent px-3 text-xs font-semibold text-white hover:bg-accent-hover"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>
        </div>
        <p className="text-[11px] text-muted">
          Tip: <strong>Display Order</strong> controls the order on your public site (smaller numbers appear first, e.g. 0 = first).
        </p>
      </form>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) =>
          editingId === item.id ? (
            <form
              key={item.id}
              onSubmit={handleUpdate}
              className="space-y-3 rounded-md border border-accent bg-surface p-4 ring-1 ring-accent/20 dark:bg-ink-surface sm:col-span-2 lg:col-span-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent dark:text-accent-dark">
                  Editing Skill
                </span>
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="rounded p-1 text-muted hover:text-ink dark:hover:text-paper"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
                />
                <select
                  value={editForm.category}
                  onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                  className="rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-line bg-paper dark:border-line-dark dark:bg-ink">
                    <SkillIcon iconKey={editForm.icon_key} className="h-4 w-4" />
                  </div>
                  <select
                    value={editForm.icon_key}
                    onChange={(e) => setEditForm({ ...editForm, icon_key: e.target.value })}
                    className="w-full rounded-md border border-line bg-paper px-2.5 py-2 text-sm dark:border-line-dark dark:bg-ink"
                  >
                    {ICON_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                <input
                  type="number"
                  min={0}
                  value={editForm.sort_order}
                  onChange={(e) => setEditForm({ ...editForm, sort_order: Number(e.target.value) })}
                  className="rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="inline-flex h-[38px] flex-1 items-center justify-center gap-1 rounded-md bg-accent px-3 text-xs font-semibold text-white hover:bg-accent-hover"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {savingEdit ? 'Saving...' : 'Save'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="h-[38px] rounded-md border border-line px-2.5 text-xs dark:border-line-dark"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-md border border-line bg-surface px-4 py-3 dark:border-line-dark dark:bg-ink-surface"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded border border-line bg-paper dark:border-line-dark dark:bg-ink">
                  <SkillIcon iconKey={item.icon_key} className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{item.name}</p>
                  <p className="font-mono text-[10px] uppercase text-muted">
                    {item.category} · order #{item.sort_order}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleEdit(item)}
                  className="rounded p-1.5 text-muted hover:text-ink dark:hover:text-paper"
                  title="Edit inline"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="rounded p-1.5 text-muted hover:text-red-600"
                  title="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ),
        )}
      </div>
    </div>
  );
}
