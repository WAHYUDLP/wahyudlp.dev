import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUp, Check, Film, GripVertical, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import api, { resolveMediaUrl } from '../../api/client';

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [draggedIdx, setDraggedIdx] = useState(null);
  const [dragOverIdx, setDragOverIdx] = useState(null);
  const [orderStatus, setOrderStatus] = useState('');

  const canReorder = statusFilter === 'all';

  const loadProjects = async () => {
    setLoading(true);
    try {
      const params = statusFilter === 'all' ? {} : { status: statusFilter };
      const { data } = await api.get('/admin/projects', { params });
      setProjects(data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const persistOrder = async (nextList) => {
    const normalized = nextList.map((item, idx) => ({ ...item, sort_order: idx }));
    setProjects(normalized);
    setOrderStatus('saving');
    try {
      await api.put('/admin/projects/reorder', {
        ids: normalized.map((item) => item.id),
      });
      setOrderStatus('saved');
      setTimeout(() => setOrderStatus(''), 2000);
    } catch {
      setOrderStatus('');
      loadProjects();
    }
  };

  const moveRow = (fromIdx, toIdx) => {
    if (!canReorder || fromIdx === toIdx || toIdx < 0 || toIdx >= projects.length) {
      return;
    }
    const next = [...projects];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    persistOrder(next);
  };

  const handleDragStart = (idx) => {
    if (!canReorder) return;
    setDraggedIdx(idx);
  };

  const handleDragOver = (e, idx) => {
    if (!canReorder) return;
    e.preventDefault();
    if (dragOverIdx !== idx) {
      setDragOverIdx(idx);
    }
  };

  const handleDrop = (e, dropIdx) => {
    e.preventDefault();
    if (draggedIdx !== null && draggedIdx !== dropIdx) {
      moveRow(draggedIdx, dropIdx);
    }
    setDraggedIdx(null);
    setDragOverIdx(null);
  };

  const handleDragEnd = () => {
    setDraggedIdx(null);
    setDragOverIdx(null);
  };

  const toggleField = async (project, payload) => {
    const { data } = await api.patch(`/admin/projects/${project.id}/toggle`, payload);
    setProjects((prev) => prev.map((p) => (p.id === project.id ? data.data : p)));
  };

  const handleDelete = async (project) => {
    if (!window.confirm(`Delete "${project.title}" along with all its images and demo video?`)) {
      return;
    }
    await api.delete(`/admin/projects/${project.id}`);
    setProjects((prev) => prev.filter((p) => p.id !== project.id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold">Projects</h1>
          <p className="mt-1 text-sm text-muted dark:text-muted-dark">
            Upload projects, manage screenshots, demo videos, and visibility.
          </p>
        </div>

        <Link
          to="/admin/projects/new"
          className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover"
        >
          <Plus className="h-4 w-4" />
          New Project
        </Link>
      </div>

      <div className="rounded-md border border-line bg-surface px-4 py-3 text-xs text-muted dark:border-line-dark dark:bg-ink-surface">
        <strong>Quick guide:</strong> Drag any row up or down (or use the ↑ / ↓ buttons) to control the exact display order on your portfolio (top row = <span className="font-mono text-ink dark:text-paper">#0</span>, shown first). <span className="text-ink dark:text-paper">Featured (★)</span> projects appear in the <strong>Hero Top-Work Showcase (up to 4)</strong>.
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {['all', 'published', 'draft'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-md border px-3 py-1.5 font-mono text-xs uppercase tracking-wider ${
                statusFilter === status
                  ? 'border-ink bg-ink text-paper dark:border-paper dark:bg-paper dark:text-ink'
                  : 'border-line bg-surface text-muted dark:border-line-dark dark:bg-ink-surface'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="font-mono text-xs">
          {!canReorder && (
            <span className="text-muted">Switch to &quot;ALL&quot; to drag &amp; reorder</span>
          )}
          {orderStatus === 'saving' && <span className="text-muted">Saving order...</span>}
          {orderStatus === 'saved' && (
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <Check className="h-3.5 w-3.5" />
              Order saved
            </span>
          )}
        </div>
      </div>

      {loading ? (
        <p className="font-mono text-xs text-muted">Loading projects...</p>
      ) : projects.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line py-14 text-center dark:border-line-dark">
          <p className="text-sm text-muted">No projects found.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-line bg-surface dark:border-line-dark dark:bg-ink-surface">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line font-mono text-[11px] uppercase tracking-wider text-muted dark:border-line-dark">
              <tr>
                <th className="px-4 py-3">Project</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3" title="Featured projects appear in the Hero showcase and at the top">Featured (★)</th>
                <th className="px-4 py-3" title="Smaller numbers appear first">Order</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line dark:divide-line-dark">
              {projects.map((project, idx) => {
                const cover = resolveMediaUrl(project.cover_image_url || project.cover_image);
                const isDragging = draggedIdx === idx;
                const isDropTarget = dragOverIdx === idx && draggedIdx !== null && draggedIdx !== idx;
                return (
                  <tr
                    key={project.id}
                    draggable={canReorder}
                    onDragStart={() => handleDragStart(idx)}
                    onDragOver={(e) => handleDragOver(e, idx)}
                    onDrop={(e) => handleDrop(e, idx)}
                    onDragEnd={handleDragEnd}
                    className={`transition-colors ${
                      isDragging ? 'opacity-40' : ''
                    } ${
                      isDropTarget
                        ? 'bg-accent/10 ring-2 ring-inset ring-accent/50'
                        : 'hover:bg-paper/60 dark:hover:bg-ink/40'
                    }`}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={`shrink-0 ${
                            canReorder
                              ? 'cursor-grab text-muted hover:text-ink active:cursor-grabbing dark:hover:text-paper'
                              : 'cursor-not-allowed text-line dark:text-line-dark'
                          }`}
                          title={canReorder ? 'Drag row to reorder' : 'Switch to ALL to reorder'}
                        >
                          <GripVertical className="h-4 w-4" />
                        </span>
                        <div className="h-10 w-16 shrink-0 overflow-hidden rounded border border-line bg-zinc-100 dark:border-line-dark dark:bg-zinc-900">
                          {cover && (
                            <img src={cover} alt="" className="h-full w-full object-cover" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{project.title}</p>
                          <div className="flex items-center gap-2 font-mono text-[11px] text-muted">
                            <span>{project.category}</span>
                            {project.video_type !== 'none' && (
                              <span className="inline-flex items-center gap-1 text-accent">
                                <Film className="h-3 w-3" />
                                {project.video_type}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() =>
                          toggleField(project, {
                            status: project.status === 'published' ? 'draft' : 'published',
                          })
                        }
                        className={`rounded border px-2 py-0.5 font-mono text-[11px] uppercase ${
                          project.status === 'published'
                            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                            : 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {project.status}
                      </button>
                    </td>

                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleField(project, { is_featured: !project.is_featured })}
                        title="Toggle featured status for Hero showcase and top spotlight"
                        className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-xs ${
                          project.is_featured
                            ? 'border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-400'
                            : 'border-line text-muted dark:border-line-dark'
                        }`}
                      >
                        <Star className={`h-3.5 w-3.5 ${project.is_featured ? 'fill-current' : ''}`} />
                        {project.is_featured ? 'Featured' : 'Standard'}
                      </button>
                    </td>

                    <td className="px-4 py-3">
                      <div className="inline-flex items-center gap-1.5 font-mono text-xs text-muted">
                        <span className="w-7">#{project.sort_order}</span>
                        {canReorder && (
                          <div className="inline-flex gap-0.5">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveRow(idx, idx - 1)}
                              className="rounded border border-line p-1 hover:border-zinc-400 hover:text-ink disabled:opacity-25 dark:border-line-dark dark:hover:text-paper"
                              title="Move up"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === projects.length - 1}
                              onClick={() => moveRow(idx, idx + 1)}
                              className="rounded border border-line p-1 hover:border-zinc-400 hover:text-ink disabled:opacity-25 dark:border-line-dark dark:hover:text-paper"
                              title="Move down"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/admin/projects/${project.id}/edit`}
                          className="inline-flex items-center gap-1 rounded border border-line px-2.5 py-1.5 text-xs font-medium hover:border-zinc-400 dark:border-line-dark"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(project)}
                          className="inline-flex items-center rounded border border-line p-1.5 text-muted hover:border-red-400 hover:text-red-600 dark:border-line-dark"
                          title="Delete project"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
