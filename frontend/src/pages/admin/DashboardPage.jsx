import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus } from 'lucide-react';
import api from '../../api/client';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="font-mono text-xs text-muted">Loading dashboard...</p>;
  }

  const stats = data?.stats || {};
  const cards = [
    { label: 'Published Projects', value: stats.projects_published ?? 0 },
    { label: 'Draft Projects', value: stats.projects_draft ?? 0 },
    { label: 'Skills', value: stats.skills_total ?? 0 },
    { label: 'Writings', value: stats.writings_total ?? 0 },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold">Dashboard</h1>
          <p className="mt-1 text-sm text-muted dark:text-muted-dark">
            Overview of your portfolio content and media.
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

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-lg border border-line bg-surface p-5 dark:border-line-dark dark:bg-ink-surface"
          >
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted dark:text-muted-dark">
              {card.label}
            </p>
            <p className="mt-2 font-display text-3xl font-bold">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-line bg-surface dark:border-line-dark dark:bg-ink-surface">
        <div className="flex items-center justify-between border-b border-line px-5 py-4 dark:border-line-dark">
          <h2 className="font-display text-base font-bold">Recently Updated Projects</h2>
          <Link
            to="/admin/projects"
            className="inline-flex items-center gap-1 font-mono text-xs text-accent hover:underline"
          >
            All Projects
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-line dark:divide-line-dark">
          {(data?.recent_projects || []).map((project) => (
            <div
              key={project.id}
              className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center"
            >
              <div>
                <p className="text-sm font-semibold">{project.title}</p>
                <p className="font-mono text-[11px] text-muted">
                  {project.category} · {project.status} · {project.media_count ?? 0} gallery images
                </p>
              </div>
              <Link
                to={`/admin/projects/${project.id}/edit`}
                className="font-mono text-xs text-accent hover:underline"
              >
                Edit
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
