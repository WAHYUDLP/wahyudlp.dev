import { useEffect, useState } from 'react';
import { Award, Check, ExternalLink, Pencil, Plus, Trash2, X } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';

const EMPTY = {
  name: '',
  issuer: '',
  issued_date: '',
  credential_id: '',
  credential_url: '',
  sort_order: 0,
};

export default function CertificationsPage() {
  const { showSuccess, showError } = useToast();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY);
  const [savingEdit, setSavingEdit] = useState(false);

  const load = async () => {
    const { data } = await api.get('/admin/certifications');
    setItems(data.data || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.post('/admin/certifications', form);
      setForm(EMPTY);
      await load();
      showSuccess('Certification added successfully.');
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      const msg = apiErrors ? Object.values(apiErrors).flat().join(' ') : 'Failed to save certification.';
      setError(msg);
      showError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setEditForm({
      name: item.name || '',
      issuer: item.issuer || '',
      issued_date: item.issued_date || '',
      credential_id: item.credential_id || '',
      credential_url: item.credential_url || '',
      sort_order: item.sort_order ?? 0,
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSavingEdit(true);
    try {
      await api.put(`/admin/certifications/${editingId}`, editForm);
      setEditingId(null);
      await load();
      showSuccess('Certification updated successfully.');
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      showError(apiErrors ? Object.values(apiErrors).flat().join(' ') : 'Failed to update certification.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this certification?')) return;
    await api.delete(`/admin/certifications/${id}`);
    setItems((prev) => prev.filter((c) => c.id !== id));
    showSuccess('Certification deleted.', 'Deleted');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Certifications & Awards</h1>
        <p className="mt-1 text-sm text-muted">
          Manage professional certifications, licenses, and honors displayed under your Background section.
        </p>
      </div>

      {error && (
        <div className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-lg border border-line bg-surface p-5 dark:border-line-dark dark:bg-ink-surface"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium">Certification / Award Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. TensorFlow Developer Certificate"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Issuing Organization *</label>
            <input
              type="text"
              required
              placeholder="e.g. Google, Dicoding, AWS, Puspresnas"
              value={form.issuer}
              onChange={(e) => setForm({ ...form, issuer: e.target.value })}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium">Issued Date *</label>
            <input
              type="text"
              required
              placeholder="e.g. Nov 2025"
              value={form.issued_date}
              onChange={(e) => setForm({ ...form, issued_date: e.target.value })}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Credential ID (Optional)</label>
            <input
              type="text"
              placeholder="e.g. CERT-2025-8821"
              value={form.credential_id}
              onChange={(e) => setForm({ ...form, credential_id: e.target.value })}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 font-mono text-sm dark:border-line-dark dark:bg-ink"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Verification / PDF URL (Optional)</label>
            <input
              type="url"
              placeholder="https://..."
              value={form.credential_url}
              onChange={(e) => setForm({ ...form, credential_url: e.target.value })}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Display Order</label>
            <input
              type="number"
              min={0}
              value={form.sort_order}
              onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1 rounded-md bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Certification
          </button>
        </div>
      </form>

      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line py-12 text-center dark:border-line-dark">
          <Award className="mx-auto h-6 w-6 text-muted" />
          <p className="mt-2 text-sm text-muted">No certifications added yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {items.map((item) =>
            editingId === item.id ? (
              <form
                key={item.id}
                onSubmit={handleUpdate}
                className="space-y-3 rounded-lg border border-accent bg-surface p-4 ring-1 ring-accent/20 dark:bg-ink-surface sm:col-span-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent dark:text-accent-dark">
                    Editing Certification
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="rounded p-1 text-muted hover:text-ink dark:hover:text-paper"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    placeholder="Certification / Award Name *"
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Issuing Organization *"
                    value={editForm.issuer}
                    onChange={(e) => setEditForm({ ...editForm, issuer: e.target.value })}
                    className="rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                  <input
                    type="text"
                    required
                    placeholder="Issued Date *"
                    value={editForm.issued_date}
                    onChange={(e) => setEditForm({ ...editForm, issued_date: e.target.value })}
                    className="rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
                  />
                  <input
                    type="text"
                    placeholder="Credential ID"
                    value={editForm.credential_id}
                    onChange={(e) => setEditForm({ ...editForm, credential_id: e.target.value })}
                    className="rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
                  />
                  <input
                    type="url"
                    placeholder="Credential URL"
                    value={editForm.credential_url}
                    onChange={(e) => setEditForm({ ...editForm, credential_url: e.target.value })}
                    className="rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
                  />
                  <input
                    type="number"
                    min={0}
                    placeholder="Order"
                    value={editForm.sort_order}
                    onChange={(e) => setEditForm({ ...editForm, sort_order: Number(e.target.value) })}
                    className="rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
                  />
                </div>
                <div className="flex justify-end gap-2">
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
              </form>
            ) : (
              <div
                key={item.id}
                className="flex items-start justify-between gap-4 rounded-lg border border-line bg-surface p-4 dark:border-line-dark dark:bg-ink-surface"
              >
                <div className="min-w-0">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-accent dark:text-accent-dark">
                    {item.issuer} · {item.issued_date}
                  </p>
                  <h3 className="mt-1 font-display text-base font-bold">{item.name}</h3>
                  {item.credential_id && (
                    <p className="mt-1 font-mono text-[11px] text-muted">ID: {item.credential_id}</p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {item.credential_url && (
                    <a
                      href={item.credential_url}
                      target="_blank"
                      rel="noreferrer"
                      title="Verify credential"
                      className="rounded border border-line p-1.5 text-muted hover:text-ink dark:border-line-dark"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleEdit(item)}
                    title="Edit inline"
                    className="rounded border border-line p-1.5 text-muted hover:text-ink dark:border-line-dark"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    title="Delete"
                    className="rounded border border-line p-1.5 text-muted hover:text-red-600 dark:border-line-dark"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ),
          )}
        </div>
      )}
    </div>
  );
}
