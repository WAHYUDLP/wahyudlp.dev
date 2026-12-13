import { useEffect, useState } from 'react';
import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import api from '../../api/client';

const PUBLICATION_TYPES = [
  { value: 'journal', label: 'Journal' },
  { value: 'conference', label: 'Conference Paper' },
  { value: 'research', label: 'Research Paper' },
  { value: 'essay', label: 'Essay' },
  { value: 'article', label: 'Technical Article' },
  { value: 'preprint', label: 'Preprint / Thesis' },
];

const TYPE_LABEL_MAP = Object.fromEntries(PUBLICATION_TYPES.map((t) => [t.value, t.label]));

const EMPTY = {
  title: '',
  publication_type: 'journal',
  publisher: '',
  publication_year: String(new Date().getFullYear()),
  published_date: '',
  authors: '',
  doi_or_issn: '',
  category: '',
  external_url: '',
  description: '',
  sort_order: 0,
};

export default function WritingsPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    const { data } = await api.get('/admin/writings');
    setItems(data.data || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editingId) {
        await api.put(`/admin/writings/${editingId}`, form);
      } else {
        await api.post('/admin/writings', form);
      }
      setForm(EMPTY);
      setEditingId(null);
      await load();
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      setError(apiErrors ? Object.values(apiErrors).flat().join(' ') : 'Failed to save publication.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm({
      title: item.title || '',
      publication_type: item.publication_type || 'research',
      publisher: item.publisher || '',
      publication_year: item.publication_year || item.published_date || '',
      published_date: item.published_date || '',
      authors: item.authors || '',
      doi_or_issn: item.doi_or_issn || '',
      category: item.category || '',
      external_url: item.external_url || '',
      description: item.description || '',
      sort_order: item.sort_order ?? 0,
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this publication?')) return;
    await api.delete(`/admin/writings/${id}`);
    setItems((prev) => prev.filter((x) => x.id !== id));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Writings & Publications</h1>
        <p className="mt-1 text-sm text-muted">
          Manage journals, conference papers, research papers, essays, and technical articles with venue, year, authors, and DOI/ISSN.
        </p>
      </div>

      {error && (
        <div className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-lg border border-line bg-surface p-5 dark:border-line-dark dark:bg-ink-surface"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium">Publication Title *</label>
            <input
              type="text"
              required
              placeholder="e.g. Hybrid YOLOv8 and EfficientNet for Dental Age Estimation"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Publication Type *</label>
            <select
              value={form.publication_type}
              onChange={(e) => setForm({ ...form, publication_type: e.target.value })}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
            >
              {PUBLICATION_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium">Venue / Journal / Publisher</label>
            <input
              type="text"
              placeholder="e.g. IEEE Xplore, Journal of IT UB, Medium..."
              value={form.publisher}
              onChange={(e) => setForm({ ...form, publisher: e.target.value })}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Year *</label>
            <input
              type="text"
              required
              placeholder="2025"
              value={form.publication_year}
              onChange={(e) => setForm({ ...form, publication_year: e.target.value })}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium">Authors</label>
            <input
              type="text"
              placeholder="Wahyu Dwi Laksana Putri, et al."
              value={form.authors}
              onChange={(e) => setForm({ ...form, authors: e.target.value })}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Topic / Field *</label>
            <input
              type="text"
              required
              placeholder="AI & Computer Vision, Fintech, IoT..."
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">DOI / ISSN (Optional)</label>
            <input
              type="text"
              placeholder="10.1109/..."
              value={form.doi_or_issn}
              onChange={(e) => setForm({ ...form, doi_or_issn: e.target.value })}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 font-mono text-sm dark:border-line-dark dark:bg-ink"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium">Publication / PDF URL *</label>
            <input
              type="url"
              required
              placeholder="https://ieeexplore.ieee.org/... or Google Drive / PDF link"
              value={form.external_url}
              onChange={(e) => setForm({ ...form, external_url: e.target.value })}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Date (Optional)</label>
              <input
                type="text"
                placeholder="Jul 25, 2024"
                value={form.published_date}
                onChange={(e) => setForm({ ...form, published_date: e.target.value })}
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Order</label>
              <input
                type="number"
                min={0}
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">Abstract / Summary *</label>
          <textarea
            required
            rows={2}
            placeholder="Brief abstract or summary of this publication..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
          />
        </div>

        <div className="flex justify-end gap-2">
          {editingId && (
            <button
              type="button"
              onClick={() => { setEditingId(null); setForm(EMPTY); }}
              className="rounded-md border border-line px-3 py-2 text-xs dark:border-line-dark"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1 rounded-md bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
          >
            <Plus className="h-3.5 w-3.5" />
            {editingId ? 'Save Changes' : 'Add Publication'}
          </button>
        </div>
      </form>

      <div className="divide-y divide-line rounded-lg border border-line bg-surface dark:divide-line-dark dark:border-line-dark dark:bg-ink-surface">
        {items.map((item) => (
          <div key={item.id} className="flex flex-col justify-between gap-4 p-5 sm:flex-row">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                <span className="rounded border border-accent/40 bg-accent/10 px-2 py-0.5 font-semibold uppercase text-accent dark:text-accent-dark">
                  {TYPE_LABEL_MAP[item.publication_type] || item.publication_type || 'Paper'}
                </span>
                <span className="text-muted">{item.publication_year || item.published_date}</span>
                {item.publisher && <span className="text-ink dark:text-paper">· {item.publisher}</span>}
                <span className="text-muted">· {item.category}</span>
              </div>
              <h3 className="font-display text-base font-bold">{item.title}</h3>
              {item.authors && (
                <p className="text-xs text-muted">Authors: {item.authors}</p>
              )}
              <p className="text-sm text-muted">{item.description}</p>
              {item.doi_or_issn && (
                <p className="font-mono text-[11px] text-muted">DOI/ISSN: {item.doi_or_issn}</p>
              )}
            </div>
            <div className="flex shrink-0 items-start gap-1">
              <a
                href={item.external_url}
                target="_blank"
                rel="noreferrer"
                className="rounded border border-line p-2 text-muted hover:text-ink dark:border-line-dark"
                title="Open link"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={() => handleEdit(item)}
                className="rounded border border-line p-2 text-muted hover:text-ink dark:border-line-dark"
                title="Edit"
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
        ))}
      </div>
    </div>
  );
}
