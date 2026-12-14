import { useEffect, useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';

const EMPTY = { role: '', organization: '', period: '', description: '', sort_order: 0 };

export default function ExperiencesPage() {
  const { showSuccess, showError } = useToast();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY);
  const [savingEdit, setSavingEdit] = useState(false);

  const load = async () => {
    const { data } = await api.get('/admin/experiences');
    setItems(data.data || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/admin/experiences', form);
      setForm(EMPTY);
      await load();
      showSuccess('Experience added successfully.');
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to add experience.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setEditForm({
      role: item.role || '',
      organization: item.organization || '',
      period: item.period || '',
      description: item.description || '',
      sort_order: item.sort_order ?? 0,
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSavingEdit(true);
    try {
      await api.put(`/admin/experiences/${editingId}`, editForm);
      setEditingId(null);
      await load();
      showSuccess('Experience updated successfully.');
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to update experience.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this experience entry?')) return;
    await api.delete(`/admin/experiences/${id}`);
    setItems((prev) => prev.filter((x) => x.id !== id));
    showSuccess('Experience deleted.', 'Deleted');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Experiences</h1>
        <p className="mt-1 text-sm text-muted">Manage work, internship, and lab assistant history.</p>
      </div>

      <form
        onSubmit={handleCreate}
        className="space-y-3 rounded-lg border border-line bg-surface p-5 dark:border-line-dark dark:bg-ink-surface"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            placeholder="Role / Position"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
          />
          <input
            type="text"
            required
            placeholder="Organization"
            value={form.organization}
            onChange={(e) => setForm({ ...form, organization: e.target.value })}
            className="rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
          />
          <input
            type="text"
            required
            placeholder="Period (e.g. Sep 2025 - Dec 2025)"
            value={form.period}
            onChange={(e) => setForm({ ...form, period: e.target.value })}
            className="rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
          />
        </div>

        <textarea
          required
          rows={3}
          placeholder="Description of responsibilities & impact"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
        />

        <div className="flex items-center justify-between">
          <input
            type="number"
            min={0}
            value={form.sort_order}
            onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
            className="w-24 rounded-md border border-line bg-paper px-3 py-1.5 text-sm dark:border-line-dark dark:bg-ink"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1 rounded-md bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Experience
            </button>
          </div>
        </div>
      </form>

      <div className="space-y-3">
        {items.map((item) =>
          editingId === item.id ? (
            <form
              key={item.id}
              onSubmit={handleUpdate}
              className="space-y-3 rounded-lg border border-accent bg-surface p-5 ring-1 ring-accent/20 dark:bg-ink-surface"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent dark:text-accent-dark">
                  Editing Experience
                </span>
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="rounded p-1 text-muted hover:text-ink dark:hover:text-paper"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  placeholder="Role / Position"
                  value={editForm.role}
                  onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                  className="rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
                />
                <input
                  type="text"
                  required
                  placeholder="Organization"
                  value={editForm.organization}
                  onChange={(e) => setEditForm({ ...editForm, organization: e.target.value })}
                  className="rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
                />
                <input
                  type="text"
                  required
                  placeholder="Period"
                  value={editForm.period}
                  onChange={(e) => setEditForm({ ...editForm, period: e.target.value })}
                  className="rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
                />
              </div>
              <textarea
                required
                rows={3}
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
              />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted">Order:</span>
                  <input
                    type="number"
                    min={0}
                    value={editForm.sort_order}
                    onChange={(e) => setEditForm({ ...editForm, sort_order: Number(e.target.value) })}
                    className="w-20 rounded-md border border-line bg-paper px-2.5 py-1 text-sm dark:border-line-dark dark:bg-ink"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="rounded-md border border-line px-3 py-1.5 text-xs dark:border-line-dark"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="inline-flex items-center gap-1 rounded-md bg-accent px-4 py-1.5 text-xs font-semibold text-white hover:bg-accent-hover"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {savingEdit ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-lg border border-line bg-surface p-5 dark:border-line-dark dark:bg-ink-surface sm:flex-row"
            >
              <div>
                <h3 className="font-display text-base font-bold">{item.role}</h3>
                <p className="font-mono text-xs text-muted">
                  {item.organization} · {item.period}
                </p>
                <p className="mt-2 text-sm text-muted dark:text-muted-dark">{item.description}</p>
              </div>
              <div className="flex shrink-0 items-start gap-1">
                <button
                  type="button"
                  onClick={() => handleEdit(item)}
                  className="rounded border border-line p-2 text-muted hover:text-ink dark:border-line-dark"
                  title="Edit inline"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="rounded border border-line p-2 text-muted hover:text-red-600 dark:border-line-dark"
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
