import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { BookOpen, Check, ExternalLink, FileText, Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import api, { resolveMediaUrl } from '../../api/client';
import { useToast } from '../../context/ToastContext';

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
  publication_type: 'essay',
  publisher: '',
  publication_year: String(new Date().getFullYear()),
  published_date: '',
  authors: '',
  doi_or_issn: '',
  category: '',
  external_url: '',
  description: '',
  content: '',
  sort_order: 0,
};

function WritingFormFields({
  form,
  setForm,
  pdfFile,
  setPdfFile,
  existingPdfUrl,
  removePdf,
  setRemovePdf,
  previewMode,
  setPreviewMode,
}) {
  return (
    <>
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
          <label className="mb-1 block text-xs font-medium">External / Publisher URL (Optional)</label>
          <input
            type="url"
            placeholder="https://ieeexplore.ieee.org/... or conference website (leave blank if hosted here)"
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
        <label className="mb-1 block text-xs font-medium">Attach PDF File (Optional · Max 20 MB)</label>
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-line bg-paper px-3 py-2 text-xs font-medium hover:border-ink dark:border-line-dark dark:bg-ink dark:hover:border-paper">
            <Upload className="h-3.5 w-3.5" />
            <span>{pdfFile ? pdfFile.name : 'Choose PDF...'}</span>
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0] || null;
                setPdfFile(f);
                if (f && setRemovePdf) setRemovePdf(false);
              }}
            />
          </label>

          {pdfFile && (
            <button
              type="button"
              onClick={() => setPdfFile(null)}
              className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline"
            >
              <X className="h-3.5 w-3.5" /> Clear selected
            </button>
          )}

          {existingPdfUrl && !removePdf && !pdfFile && (
            <div className="flex items-center gap-3 text-xs">
              <a
                href={existingPdfUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-accent hover:underline dark:text-accent-dark"
              >
                <FileText className="h-3.5 w-3.5" /> Current PDF attached
              </a>
              <button
                type="button"
                onClick={() => setRemovePdf(true)}
                className="text-red-600 hover:underline"
              >
                Remove PDF
              </button>
            </div>
          )}

          {removePdf && (
            <span className="text-xs text-amber-600 dark:text-amber-400">
              Existing PDF will be removed on save.
            </span>
          )}
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium">Abstract / Summary *</label>
        <textarea
          required
          rows={2}
          placeholder="Brief abstract or summary shown on the portfolio card..."
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
        />
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label className="block text-xs font-medium">
            Full Essay / Article Content (Markdown · Optional)
          </label>
          <div className="inline-flex rounded-md border border-line bg-paper p-0.5 text-[11px] dark:border-line-dark dark:bg-ink">
            <button
              type="button"
              onClick={() => setPreviewMode(false)}
              className={`rounded px-2 py-0.5 font-medium ${!previewMode ? 'bg-accent text-white' : 'text-muted'}`}
            >
              Write
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode(true)}
              className={`rounded px-2 py-0.5 font-medium ${previewMode ? 'bg-accent text-white' : 'text-muted'}`}
            >
              Preview
            </button>
          </div>
        </div>

        {previewMode ? (
          <div className="markdown-body min-h-[140px] rounded-md border border-line bg-paper p-4 text-sm dark:border-line-dark dark:bg-ink">
            {form.content ? (
              <ReactMarkdown>{form.content}</ReactMarkdown>
            ) : (
              <p className="text-xs text-muted">Nothing to preview yet.</p>
            )}
          </div>
        ) : (
          <textarea
            rows={6}
            placeholder="## Overview&#10;&#10;Write your full essay, paper breakdown, or technical notes in Markdown..."
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            className="w-full rounded-md border border-line bg-paper px-3 py-2 font-mono text-xs leading-relaxed dark:border-line-dark dark:bg-ink"
          />
        )}
      </div>
    </>
  );
}

export default function WritingsPage() {
  const { showSuccess, showError } = useToast();
  const [items, setItems] = useState([]);

  // Create form state
  const [form, setForm] = useState(EMPTY);
  const [pdfFile, setPdfFile] = useState(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [saving, setSaving] = useState(false);

  // Inline edit state
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY);
  const [editPdfFile, setEditPdfFile] = useState(null);
  const [editExistingPdfUrl, setEditExistingPdfUrl] = useState(null);
  const [editRemovePdf, setEditRemovePdf] = useState(false);
  const [editPreviewMode, setEditPreviewMode] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  const load = async () => {
    const { data } = await api.get('/admin/writings');
    setItems(data.data || []);
  };

  useEffect(() => {
    load();
  }, []);

  const buildFormData = (values, file, removeFlag = false) => {
    const payload = new FormData();
    Object.entries(values).forEach(([key, val]) => {
      payload.append(key, val ?? '');
    });
    if (file) payload.append('pdf_file', file);
    if (removeFlag) payload.append('remove_pdf', '1');
    return payload;
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = buildFormData(form, pdfFile);
      await api.post('/admin/writings', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm(EMPTY);
      setPdfFile(null);
      setPreviewMode(false);
      await load();
      showSuccess('Publication added successfully.');
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      showError(apiErrors ? Object.values(apiErrors).flat().join(' ') : 'Failed to save publication.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setEditForm({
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
      content: item.content || '',
      sort_order: item.sort_order ?? 0,
    });
    setEditPdfFile(null);
    setEditExistingPdfUrl(resolveMediaUrl(item.pdf_url || item.pdf_path));
    setEditRemovePdf(false);
    setEditPreviewMode(false);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSavingEdit(true);
    try {
      const payload = buildFormData(editForm, editPdfFile, editRemovePdf);
      await api.post(`/admin/writings/${editingId}`, payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setEditingId(null);
      await load();
      showSuccess('Publication updated successfully.');
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      showError(apiErrors ? Object.values(apiErrors).flat().join(' ') : 'Failed to update publication.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this publication?')) return;
    await api.delete(`/admin/writings/${id}`);
    setItems((prev) => prev.filter((x) => x.id !== id));
    showSuccess('Publication deleted.', 'Deleted');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Writings & Publications</h1>
        <p className="mt-1 text-sm text-muted">
          Manage journals, conference papers, research papers, essays, and technical articles with Markdown content, PDF uploads, and external links.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-lg border border-line bg-surface p-5 dark:border-line-dark dark:bg-ink-surface"
      >
        <WritingFormFields
          form={form}
          setForm={setForm}
          pdfFile={pdfFile}
          setPdfFile={setPdfFile}
          existingPdfUrl={null}
          removePdf={false}
          setRemovePdf={() => {}}
          previewMode={previewMode}
          setPreviewMode={setPreviewMode}
        />

        <div className="flex justify-end gap-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1 rounded-md bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
          >
            <Plus className="h-3.5 w-3.5" />
            {saving ? 'Adding...' : 'Add Publication'}
          </button>
        </div>
      </form>

      <div className="divide-y divide-line rounded-lg border border-line bg-surface dark:divide-line-dark dark:border-line-dark dark:bg-ink-surface">
        {items.map((item) =>
          editingId === item.id ? (
            <form
              key={item.id}
              onSubmit={handleUpdate}
              className="space-y-4 bg-paper/60 p-5 ring-1 ring-inset ring-accent/40 dark:bg-ink/40"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent dark:text-accent-dark">
                  Editing Publication
                </span>
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="rounded p-1 text-muted hover:text-ink dark:hover:text-paper"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <WritingFormFields
                form={editForm}
                setForm={setEditForm}
                pdfFile={editPdfFile}
                setPdfFile={setEditPdfFile}
                existingPdfUrl={editExistingPdfUrl}
                removePdf={editRemovePdf}
                setRemovePdf={setEditRemovePdf}
                previewMode={editPreviewMode}
                setPreviewMode={setEditPreviewMode}
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="rounded-md border border-line px-3 py-2 text-xs dark:border-line-dark"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="inline-flex items-center gap-1 rounded-md bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
                >
                  <Check className="h-3.5 w-3.5" />
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          ) : (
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
                {item.slug && (
                  <Link
                    to={`/writings/${item.slug}`}
                    target="_blank"
                    className="rounded border border-line p-2 text-muted hover:text-ink dark:border-line-dark"
                    title="Open reading page"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                  </Link>
                )}
                {(item.pdf_url || item.pdf_path) && (
                  <a
                    href={resolveMediaUrl(item.pdf_url || item.pdf_path)}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded border border-line p-2 text-accent hover:border-accent dark:border-line-dark dark:text-accent-dark"
                    title="Open uploaded PDF"
                  >
                    <FileText className="h-3.5 w-3.5" />
                  </a>
                )}
                {item.external_url && (
                  <a
                    href={item.external_url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded border border-line p-2 text-muted hover:text-ink dark:border-line-dark"
                    title="Open external link"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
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
