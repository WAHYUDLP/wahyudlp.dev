import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft, ArrowRight, Check, Film, ImagePlus, Plus, Star, Trash2, Upload, X } from 'lucide-react';
import api, { resolveMediaUrl } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import VideoPlayer from '../../components/public/VideoPlayer';

const INITIAL_FORM = {
  title: '',
  slug: '',
  summary: '',
  description: '',
  category: 'Web App',
  tech_stack: [],
  demo_type: 'live',
  demo_url: '',
  github_url: '',
  video_type: 'none',
  video_embed_url: '',
  is_featured: false,
  status: 'published',
  sort_order: 0,
};

const DEMO_TYPES = [
  { value: 'live', label: 'Live Demo (Active Website)' },
  { value: 'video', label: 'Video Demo' },
  { value: 'paper', label: 'Research Paper / Journal' },
  { value: 'prototype', label: 'Prototype (Figma, etc.)' },
  { value: 'apk', label: 'APK / Mobile Build' },
  { value: 'research', label: 'Research / Simulation' },
  { value: 'local', label: 'Local Build' },
  { value: 'inactive', label: 'Deployment Inactive' },
];

const CATEGORIES = [
  'AI & ML',
  'Web App',
  'Desktop',
  'Mobile App',
  'UI/UX Design',
  'Infrastructure',
];

const CASE_STUDY_TEMPLATE = `## Problem & Context
Describe the real-world problem, user pain points, or technical constraints that motivated this project.

## Solution & Approach
Explain the core idea, product concept, and why this architecture was chosen.

## What Was Built & How It Works
- **Core Module / Architecture**: Explain key components and how data flows end-to-end.
- **Key Integration**: Mention APIs, AI models, sensors, or database design choices.
- **User Experience**: Describe how users or operators interact with the system.

## Outcomes & Recognition
- Share measurable results, performance metrics, production adoption, HKI copyright numbers, or competition awards.`;

export default function ProjectFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();

  const [form, setForm] = useState(INITIAL_FORM);
  const [availableSkills, setAvailableSkills] = useState([]);
  const [skillFilter, setSkillFilter] = useState('');
  const [customTech, setCustomTech] = useState('');

  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const [videoFile, setVideoFile] = useState(null);
  const [existingVideoUrl, setExistingVideoUrl] = useState(null);
  const [gallery, setGallery] = useState([]);
  const [pendingGalleryFiles, setPendingGalleryFiles] = useState([]);

  const [mdTab, setMdTab] = useState('write');
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    api.get('/admin/skills').then(({ data }) => setAvailableSkills(data.data || []));
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    api
      .get(`/admin/projects/${id}`)
      .then(({ data }) => {
        const p = data.data;
        setForm({
          title: p.title || '',
          slug: p.slug || '',
          summary: p.summary || '',
          description: p.description || '',
          category: p.category || 'Web App',
          tech_stack: Array.isArray(p.tech_stack) ? p.tech_stack : [],
          demo_type: p.demo_type || 'live',
          demo_url: p.demo_url || '',
          github_url: p.github_url || '',
          video_type: p.video_type || 'none',
          video_embed_url: p.video_embed_url || '',
          is_featured: Boolean(p.is_featured),
          status: p.status || 'published',
          sort_order: p.sort_order ?? 0,
        });
        setCoverPreview(resolveMediaUrl(p.cover_image_url || p.cover_image));
        setExistingVideoUrl(p.video_url || null);
        setGallery(p.media || []);
      })
      .catch(() => setError('Failed to load project data.'))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const filteredSkillOptions = useMemo(() => {
    const q = skillFilter.trim().toLowerCase();
    if (!q) return availableSkills;
    return availableSkills.filter(
      (s) => s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q),
    );
  }, [availableSkills, skillFilter]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const toggleTech = (name) => {
    setForm((prev) => {
      const exists = prev.tech_stack.includes(name);
      return {
        ...prev,
        tech_stack: exists
          ? prev.tech_stack.filter((t) => t !== name)
          : [...prev.tech_stack, name],
      };
    });
  };

  const addCustomTech = () => {
    const clean = customTech.trim();
    if (!clean) return;
    if (!form.tech_stack.includes(clean)) {
      handleChange('tech_stack', [...form.tech_stack, clean]);
    }
    setCustomTech('');
  };

  const handleCoverSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSaving(true);
    setUploadProgress(0);

    try {
      const fd = new FormData();
      fd.append('title', form.title);
      if (form.slug.trim()) fd.append('slug', form.slug.trim());
      fd.append('summary', form.summary);
      fd.append('description', form.description);
      fd.append('category', form.category);
      fd.append('tech_stack', JSON.stringify(form.tech_stack));
      fd.append('demo_type', form.demo_type);
      if (form.demo_url.trim()) fd.append('demo_url', form.demo_url.trim());
      if (form.github_url.trim()) fd.append('github_url', form.github_url.trim());
      fd.append('video_type', form.video_type);
      if (form.video_type === 'embed' && form.video_embed_url.trim()) {
        fd.append('video_embed_url', form.video_embed_url.trim());
      }
      fd.append('is_featured', form.is_featured ? '1' : '0');
      fd.append('status', form.status);
      fd.append('sort_order', String(form.sort_order || 0));

      if (coverFile) fd.append('cover_image', coverFile);
      if (form.video_type === 'upload' && videoFile) {
        fd.append('video_file', videoFile);
      }

      const endpoint = isEdit ? `/admin/projects/${id}` : '/admin/projects';
      const { data } = await api.post(endpoint, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) {
            setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        },
      });

      const savedProject = data.data;

      if (!isEdit && pendingGalleryFiles.length > 0) {
        const gfd = new FormData();
        pendingGalleryFiles.forEach((f) => gfd.append('files[]', f));
        await api.post(`/admin/projects/${savedProject.id}/media`, gfd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      if (!isEdit) {
        showSuccess('Project created successfully.');
        navigate(`/admin/projects/${savedProject.id}/edit`, { replace: true });
      } else {
        setExistingVideoUrl(savedProject.video_url || null);
        setVideoFile(null);
        setCoverFile(null);
        setNotice('Project changes saved successfully.');
        showSuccess('Project changes saved successfully.');
      }
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      const msg =
        err.response?.status === 413
          ? 'File exceeds the server upload limit (50 MB). Please compress the video or use Embed URL.'
          : apiErrors
            ? Object.values(apiErrors).flat().join(' ')
            : err.response?.data?.message || 'Failed to save project.';
      setError(msg);
      showError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleGalleryUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    if (!isEdit) {
      setPendingGalleryFiles((prev) => [...prev, ...files]);
      return;
    }

    const fd = new FormData();
    files.forEach((f) => fd.append('files[]', f));
    try {
      const { data } = await api.post(`/admin/projects/${id}/media`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setGallery(data.media || []);
      const msg = `${files.length} gallery image(s) uploaded.`;
      setNotice(msg);
      showSuccess(msg);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to upload gallery images.';
      setError(msg);
      showError(msg);
    } finally {
      e.target.value = '';
    }
  };

  const moveGalleryItem = async (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= gallery.length) return;

    const updated = [...gallery];
    const [moved] = updated.splice(index, 1);
    updated.splice(target, 0, moved);
    setGallery(updated);

    await api.patch(`/admin/projects/${id}/media/reorder`, {
      order: updated.map((m) => m.id),
    });
  };

  const deleteGalleryItem = async (mediaId) => {
    const { data } = await api.delete(`/admin/projects/${id}/media/${mediaId}`);
    setGallery(data.media || []);
  };

  if (loading) {
    return <p className="font-mono text-xs text-muted">Loading project editor...</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/admin/projects"
          className="inline-flex items-center gap-1 font-mono text-xs text-muted hover:text-ink dark:hover:text-paper"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Projects
        </Link>
        <h1 className="mt-2 font-display text-2xl font-bold">
          {isEdit ? 'Edit Project' : 'Create New Project'}
        </h1>
      </div>

      {error && (
        <div className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      {notice && (
        <div className="rounded-md border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
          {notice}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Core Info */}
        <section className="space-y-4 rounded-lg border border-line bg-surface p-6 dark:border-line-dark dark:bg-ink-surface">
          <h2 className="font-display text-base font-bold">Basic Details</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Project Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => handleChange('title', e.target.value)}
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">URL Slug (optional, auto-generated from title)</label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => handleChange('slug', e.target.value)}
                placeholder="smart-meal-planner"
                className="w-full rounded-md border border-line bg-paper px-3 py-2 font-mono text-sm dark:border-line-dark dark:bg-ink"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Short Summary *</label>
            <textarea
              required
              rows={2}
              value={form.summary}
              onChange={(e) => handleChange('summary', e.target.value)}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
            />
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium">
                Categories (Select 1 or more — e.g. AI &amp; ML + Web App)
              </label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((c) => {
                  const selectedCats = String(form.category || '')
                    .split(',')
                    .map((x) => x.trim())
                    .filter(Boolean);
                  const active = selectedCats.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        const next = active
                          ? selectedCats.filter((x) => x !== c)
                          : [...selectedCats, c];
                        if (next.length === 0) return;
                        handleChange('category', next.join(', '));
                      }}
                      className={`rounded-md border px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                        active
                          ? 'border-ink bg-ink text-paper dark:border-paper dark:bg-paper dark:text-ink'
                          : 'border-line bg-paper text-muted hover:border-zinc-400 hover:text-ink dark:border-line-dark dark:bg-ink dark:text-muted-dark dark:hover:text-paper'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">Demo / Link Type</label>
                <select
                  value={form.demo_type}
                  onChange={(e) => handleChange('demo_type', e.target.value)}
                  className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
                >
                  {DEMO_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">Visibility Status</label>
                <select
                  value={form.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                  className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
                >
                  <option value="published">Published (Visible on Site)</option>
                  <option value="draft">Draft (Hidden)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Tech Stack Picker from Skills & Tech */}
          <div className="space-y-3 rounded-md border border-line bg-paper p-4 dark:border-line-dark dark:bg-ink">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold">Tech Stack (Pick from Skills & Tech or add custom)</label>
              <Link to="/admin/skills" className="font-mono text-[11px] text-accent hover:underline">
                Manage Skills & Tech →
              </Link>
            </div>

            {/* Selected Pills */}
            {form.tech_stack.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {form.tech_stack.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center gap-1.5 rounded-md bg-ink px-2.5 py-1 font-mono text-xs text-paper dark:bg-paper dark:text-ink"
                  >
                    {tech}
                    <button
                      type="button"
                      onClick={() => toggleTech(tech)}
                      className="opacity-70 hover:opacity-100"
                      aria-label={`Remove ${tech}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted">No technologies selected yet. Click options below.</p>
            )}

            {/* Search & Pick from Skills */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={skillFilter}
                onChange={(e) => setSkillFilter(e.target.value)}
                placeholder="Search Skills & Tech..."
                className="rounded-md border border-line bg-surface px-3 py-1.5 text-xs dark:border-line-dark dark:bg-ink-surface"
              />
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={customTech}
                  onChange={(e) => setCustomTech(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomTech();
                    }
                  }}
                  placeholder="Add custom tech (e.g. YOLOv8)..."
                  className="flex-1 rounded-md border border-line bg-surface px-3 py-1.5 text-xs dark:border-line-dark dark:bg-ink-surface"
                />
                <button
                  type="button"
                  onClick={addCustomTech}
                  className="inline-flex items-center gap-1 rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs font-medium hover:border-zinc-400 dark:border-line-dark dark:bg-ink-surface"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
            </div>

            <div className="flex max-h-36 flex-wrap gap-1.5 overflow-y-auto pt-1">
              {filteredSkillOptions.map((skill) => {
                const selected = form.tech_stack.includes(skill.name);
                return (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => toggleTech(skill.name)}
                    className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs transition-colors ${
                      selected
                        ? 'border-accent bg-accent/10 font-semibold text-accent dark:text-accent-dark'
                        : 'border-line bg-surface text-muted hover:border-zinc-400 hover:text-ink dark:border-line-dark dark:bg-ink-surface dark:text-muted-dark'
                    }`}
                  >
                    {selected && <Check className="h-3 w-3" />}
                    {skill.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sort Order & Featured with clear explanations */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-md border border-line bg-paper p-3.5 dark:border-line-dark dark:bg-ink">
              <label className="mb-1 block text-xs font-semibold">Display Order (Sort Order)</label>
              <input
                type="number"
                min={0}
                value={form.sort_order}
                onChange={(e) => handleChange('sort_order', Number(e.target.value))}
                className="w-28 rounded-md border border-line bg-surface px-3 py-1.5 text-sm dark:border-line-dark dark:bg-ink-surface"
              />
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                Controls display position on the homepage. Smaller numbers appear first (e.g. <strong>0</strong> = top, <strong>1</strong> = second).
              </p>
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-md border border-line bg-paper p-3.5 dark:border-line-dark dark:bg-ink">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => handleChange('is_featured', e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-line accent-accent"
              />
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                  <Star className="h-3.5 w-3.5 text-amber-500" />
                  Featured Project (★)
                </span>
                <p className="mt-1 text-[11px] leading-relaxed text-muted">
                  When checked, this project automatically appears in the <strong>Hero Top-Work Showcase (up to 4)</strong> and gets priority spotlight placement.
                </p>
              </div>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Demo / Paper / Prototype URL</label>
              <input
                type="url"
                value={form.demo_url}
                onChange={(e) => handleChange('demo_url', e.target.value)}
                placeholder="https://..."
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">GitHub Repository URL</label>
              <input
                type="url"
                value={form.github_url}
                onChange={(e) => handleChange('github_url', e.target.value)}
                placeholder="https://github.com/..."
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
              />
            </div>
          </div>
        </section>

        {/* Cover Image */}
        <section className="space-y-4 rounded-lg border border-line bg-surface p-6 dark:border-line-dark dark:bg-ink-surface">
          <h2 className="font-display text-base font-bold">Cover Image</h2>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="flex aspect-[16/10] w-full max-w-xs items-center justify-center overflow-hidden rounded-md border border-line bg-paper p-2 dark:border-line-dark dark:bg-ink">
              {coverPreview ? (
                <img src={coverPreview} alt="Cover preview" className="max-h-full max-w-full rounded object-contain" />
              ) : (
                <div className="flex h-full items-center justify-center font-mono text-xs text-muted">
                  No cover selected
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-line bg-paper px-4 py-2 text-xs font-semibold hover:border-zinc-400 dark:border-line-dark dark:bg-ink">
                <Upload className="h-4 w-4" />
                Choose Cover (JPG / PNG / WebP, max 5 MB)
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleCoverSelect}
                  className="hidden"
                />
              </label>
              {coverFile && <p className="font-mono text-xs text-muted">{coverFile.name}</p>}
            </div>
          </div>
        </section>

        {/* Demo Video */}
        <section className="space-y-4 rounded-lg border border-line bg-surface p-6 dark:border-line-dark dark:bg-ink-surface">
          <div className="flex items-center gap-2">
            <Film className="h-4 w-4 text-accent" />
            <h2 className="font-display text-base font-bold">Demo Video</h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { value: 'none', label: 'No Video' },
              { value: 'upload', label: 'Upload File (MP4 / WebM)' },
              { value: 'embed', label: 'Embed URL (YouTube / Loom / Vimeo)' },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleChange('video_type', opt.value)}
                className={`rounded-md border px-3 py-1.5 text-xs font-medium ${
                  form.video_type === opt.value
                    ? 'border-ink bg-ink text-paper dark:border-paper dark:bg-paper dark:text-ink'
                    : 'border-line bg-paper text-muted dark:border-line-dark dark:bg-ink'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {form.video_type === 'upload' && (
            <div className="space-y-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-line bg-paper px-4 py-2 text-xs font-semibold hover:border-zinc-400 dark:border-line-dark dark:bg-ink">
                <Upload className="h-4 w-4" />
                Select Video File (MP4 / WebM, max 50 MB)
                <input
                  type="file"
                  accept="video/mp4,video/webm"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    if (file && file.size > 50 * 1024 * 1024) {
                      showError(
                        `Selected video is ${(file.size / (1024 * 1024)).toFixed(1)} MB. Maximum direct upload is 50 MB — please compress it or use Embed URL.`,
                      );
                      e.target.value = '';
                      setVideoFile(null);
                      return;
                    }
                    setVideoFile(file);
                  }}
                  className="hidden"
                />
              </label>

              <p className="text-xs text-muted">
                Maximum direct upload is 50 MB. For larger demos, switch to <strong>Embed URL</strong> (YouTube, Loom, or Google Drive).
              </p>

              {videoFile && (
                <p className="font-mono text-xs text-muted">
                  Selected: {videoFile.name} ({(videoFile.size / (1024 * 1024)).toFixed(1)} MB)
                </p>
              )}

              {existingVideoUrl && !videoFile && (
                <div className="max-w-lg">
                  <VideoPlayer videoType="upload" videoUrl={existingVideoUrl} title={form.title} />
                </div>
              )}
            </div>
          )}

          {form.video_type === 'embed' && (
            <div className="space-y-3">
              <input
                type="url"
                value={form.video_embed_url}
                onChange={(e) => handleChange('video_embed_url', e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... or https://www.loom.com/share/..."
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
              />
              {form.video_embed_url && (
                <div className="max-w-lg">
                  <VideoPlayer
                    videoType="embed"
                    videoEmbedUrl={form.video_embed_url}
                    title={form.title}
                  />
                </div>
              )}
            </div>
          )}
        </section>

        {/* Gallery */}
        <section className="space-y-4 rounded-lg border border-line bg-surface p-6 dark:border-line-dark dark:bg-ink-surface">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold">Screenshots & Gallery</h2>
              <p className="text-xs text-muted">Upload multiple images and reorder them.</p>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-line bg-paper px-3.5 py-2 text-xs font-semibold hover:border-zinc-400 dark:border-line-dark dark:bg-ink">
              <ImagePlus className="h-4 w-4" />
              Add Gallery Images
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={handleGalleryUpload}
                className="hidden"
              />
            </label>
          </div>

          {!isEdit && pendingGalleryFiles.length > 0 && (
            <div className="space-y-2">
              <p className="font-mono text-xs text-muted">
                {pendingGalleryFiles.length} image(s) queued to upload after saving project:
              </p>
              <div className="flex flex-wrap gap-2">
                {pendingGalleryFiles.map((f, idx) => (
                  <span
                    key={`${f.name}-${idx}`}
                    className="rounded border border-line bg-paper px-2 py-1 font-mono text-xs dark:border-line-dark dark:bg-ink"
                  >
                    {f.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {gallery.length > 0 && (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {gallery.map((item, idx) => (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-md border border-line bg-paper dark:border-line-dark dark:bg-ink"
                >
                  <div className="flex aspect-[16/10] w-full items-center justify-center bg-surface p-1.5 dark:bg-ink-surface">
                    <img
                      src={resolveMediaUrl(item.url || item.file_path)}
                      alt=""
                      className="max-h-full max-w-full rounded object-contain"
                    />
                  </div>
                  <div className="flex items-center justify-between border-t border-line px-2 py-1.5 dark:border-line-dark">
                    <div className="flex gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveGalleryItem(idx, -1)}
                        className="rounded border border-line p-1 disabled:opacity-30 dark:border-line-dark"
                        title="Move left"
                      >
                        <ArrowLeft className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === gallery.length - 1}
                        onClick={() => moveGalleryItem(idx, 1)}
                        className="rounded border border-line p-1 disabled:opacity-30 dark:border-line-dark"
                        title="Move right"
                      >
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteGalleryItem(item.id)}
                      className="rounded p-1 text-muted hover:text-red-600"
                      title="Delete image"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Markdown Case Study */}
        <section className="space-y-4 rounded-lg border border-line bg-surface p-6 dark:border-line-dark dark:bg-ink-surface">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold">Case Study / Full Description (Markdown)</h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!form.description.trim() || window.confirm('Replace current description with the 4-section Case Study template?')) {
                    handleChange('description', CASE_STUDY_TEMPLATE);
                    setMdTab('write');
                  }
                }}
                className="rounded-md border border-line bg-paper px-2.5 py-1 font-mono text-[11px] font-medium text-ink transition-colors hover:border-accent hover:text-accent dark:border-line-dark dark:bg-ink dark:text-paper"
              >
                Insert Case Study Template
              </button>
              <div className="flex gap-1 rounded-md border border-line p-0.5 dark:border-line-dark">
                {['write', 'preview'].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setMdTab(tab)}
                    className={`rounded px-2.5 py-1 font-mono text-xs capitalize ${
                      mdTab === tab
                        ? 'bg-ink text-paper dark:bg-paper dark:text-ink'
                        : 'text-muted'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {mdTab === 'write' ? (
            <textarea
              rows={12}
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder={'## Problem & Context\n...\n\n## Solution & Approach\n...\n\n## What Was Built & How It Works\n...\n\n## Outcomes & Recognition\n...'}
              className="w-full rounded-md border border-line bg-paper p-3 font-mono text-sm dark:border-line-dark dark:bg-ink"
            />
          ) : (
            <div className="markdown-body min-h-[240px] rounded-md border border-line bg-paper p-4 dark:border-line-dark dark:bg-ink">
              <ReactMarkdown>{form.description || '*Nothing to preview yet.*'}</ReactMarkdown>
            </div>
          )}
        </section>

        {saving && uploadProgress > 0 && uploadProgress < 100 && (
          <div className="space-y-1.5">
            <div className="flex justify-between font-mono text-xs text-muted">
              <span>Uploading media...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
              <div
                className="h-full bg-accent transition-all"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-3">
          <Link
            to="/admin/projects"
            className="rounded-md border border-line px-4 py-2.5 text-sm font-medium dark:border-line-dark"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-60"
          >
            {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Project'}
          </button>
        </div>
      </form>
    </div>
  );
}
