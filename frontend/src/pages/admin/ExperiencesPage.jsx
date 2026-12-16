import { useEffect, useState } from 'react';
import { Calendar, Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';

const EMPLOYMENT_TYPES = [
  'Full-time',
  'Part-time',
  'Internship',
  'Freelance',
  'Contract',
  'Committee',
  'Organization',
];

const EMPTY = {
  role: '',
  organization: '',
  employment_type: 'Full-time',
  start_date: '',
  end_date: '',
  is_current: false,
  period: '',
  description: '',
  sort_order: 0,
};

function formatPeriodPreview(startDate, endDate, isCurrent, fallback = '') {
  if (!startDate) return fallback || 'Select start date';
  const fmt = (val) => {
    const [y, m, d] = val.split('-').map(Number);
    if (!y || !m) return val;
    const date = new Date(y, m - 1, d || 1);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };
  const start = fmt(startDate);
  if (isCurrent) return `${start} - Present`;
  if (!endDate) return start;
  const end = fmt(endDate);
  return start === end ? start : `${start} - ${end}`;
}

function ExperienceFields({ values, setValues }) {
  const preview = formatPeriodPreview(
    values.start_date,
    values.end_date,
    values.is_current,
    values.period,
  );

  return (
    <>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-medium">Role / Position *</label>
          <input
            type="text"
            required
            placeholder="e.g. Full-Stack Application Developer"
            value={values.role}
            onChange={(e) => setValues({ ...values, role: e.target.value })}
            className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">Company / Organization *</label>
          <input
            type="text"
            required
            placeholder="e.g. PT Surabaya Industrial Estate Rungkut (SIER)"
            value={values.organization}
            onChange={(e) => setValues({ ...values, organization: e.target.value })}
            className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">Employment Type *</label>
          <select
            value={values.employment_type || 'Full-time'}
            onChange={(e) => setValues({ ...values, employment_type: e.target.value })}
            className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
          >
            {EMPLOYMENT_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-medium">Start Date *</label>
          <input
            type="date"
            required={!values.period}
            value={values.start_date || ''}
            onChange={(e) => setValues({ ...values, start_date: e.target.value })}
            className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">End Date</label>
          <input
            type="date"
            disabled={values.is_current}
            required={!values.is_current && Boolean(values.start_date)}
            min={values.start_date || undefined}
            value={values.is_current ? '' : (values.end_date || '')}
            onChange={(e) => setValues({ ...values, end_date: e.target.value })}
            className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50 dark:border-line-dark dark:bg-ink"
          />
        </div>

        <div className="flex flex-col justify-end gap-1.5 pb-1">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={Boolean(values.is_current)}
              onChange={(e) =>
                setValues({
                  ...values,
                  is_current: e.target.checked,
                  end_date: e.target.checked ? '' : values.end_date,
                })
              }
              className="h-4 w-4 rounded border-line accent-accent"
            />
            Currently working here (Present)
          </label>
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted">
            <Calendar className="h-3 w-3 text-accent dark:text-accent-dark" />
            Display: <span className="font-semibold text-ink dark:text-paper">{preview}</span>
          </p>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium">Description (Responsibilities &amp; Impact) *</label>
        <textarea
          required
          rows={3}
          placeholder="Describe your work, impact, and key deliverables..."
          value={values.description}
          onChange={(e) => setValues({ ...values, description: e.target.value })}
          className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
        />
      </div>
    </>
  );
}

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
      const apiErrors = err.response?.data?.errors;
      showError(
        apiErrors ? Object.values(apiErrors).flat().join(' ') : err.response?.data?.message || 'Failed to add experience.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setEditForm({
      role: item.role || '',
      organization: item.organization || '',
      employment_type: item.employment_type || 'Full-time',
      start_date: item.start_date || '',
      end_date: item.end_date || '',
      is_current: Boolean(item.is_current),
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
      const apiErrors = err.response?.data?.errors;
      showError(
        apiErrors ? Object.values(apiErrors).flat().join(' ') : err.response?.data?.message || 'Failed to update experience.',
      );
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
        <p className="mt-1 text-sm text-muted">
          Manage work, internship, freelance, contract, and leadership history with calendar dates and employment type.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-lg border border-line bg-surface p-5 dark:border-line-dark dark:bg-ink-surface"
      >
        <ExperienceFields values={form} setValues={setForm} />

        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted">Display Order:</span>
            <input
              type="number"
              min={0}
              value={form.sort_order}
              onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
              className="w-20 rounded-md border border-line bg-paper px-3 py-1.5 text-sm dark:border-line-dark dark:bg-ink"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1 rounded-md bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
          >
            <Plus className="h-3.5 w-3.5" />
            {saving ? 'Adding...' : 'Add Experience'}
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {items.map((item) =>
          editingId === item.id ? (
            <form
              key={item.id}
              onSubmit={handleUpdate}
              className="space-y-4 rounded-lg border border-accent bg-surface p-5 ring-1 ring-accent/20 dark:bg-ink-surface"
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

              <ExperienceFields values={editForm} setValues={setEditForm} />

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted">Display Order:</span>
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
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-base font-bold">{item.role}</h3>
                  {item.employment_type && (
                    <span className="rounded border border-accent/40 bg-accent/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-accent dark:text-accent-dark">
                      {item.employment_type}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 font-mono text-xs text-muted">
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
