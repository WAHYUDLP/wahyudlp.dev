import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown, ChevronUp, Film, Images, Search, Star } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import { resolveMediaUrl } from '../../api/client';
import SmartImage from '../common/SmartImage';

const INITIAL_GRID_COUNT = 6;

function parseCategories(raw) {
  if (!raw) return [];
  return String(raw)
    .split(',')
    .map((c) => c.trim())
    .filter(Boolean);
}

export default function ProjectsSection({ projects = [] }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [showAll, setShowAll] = useState(false);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(projects.flatMap((p) => parseCategories(p.category))),
    );
    return ['All', ...unique];
  }, [projects]);

  const filtered = useMemo(() => {
    return projects.filter((project) => {
      const projectCats = parseCategories(project.category);
      const matchCat = activeCategory === 'All' || projectCats.includes(activeCategory);
      if (!matchCat) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        project.title?.toLowerCase().includes(q) ||
        project.summary?.toLowerCase().includes(q) ||
        projectCats.some((c) => c.toLowerCase().includes(q)) ||
        (project.tech_stack || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, activeCategory, search]);

  const showSpotlight = activeCategory === 'All' && !search.trim() && filtered.length > 0 && filtered[0].is_featured;
  const spotlightProject = showSpotlight ? filtered[0] : null;
  const gridProjects = showSpotlight ? filtered.slice(1) : filtered;
  const isDefaultAllView = activeCategory === 'All' && !search.trim();
  const hasMore = isDefaultAllView && gridProjects.length > INITIAL_GRID_COUNT;
  const visibleGridProjects =
    hasMore && !showAll ? gridProjects.slice(0, INITIAL_GRID_COUNT) : gridProjects;
  const visibleTotal = visibleGridProjects.length + (spotlightProject ? 1 : 0);

  return (
    <section id="projects" className="scroll-mt-16 border-b border-line py-20 dark:border-line-dark sm:py-24">
      <div className="layout-wrap">
        <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-accent dark:text-accent-dark">
              01 / Selected Work
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-ink dark:text-paper sm:text-4xl">
              Featured{' '}
              <span className="font-serif font-normal italic">Projects</span>
            </h2>
          </div>

          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted dark:text-muted-dark" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or tech stack..."
              className="w-full rounded-md border border-line bg-surface py-2 pl-9 pr-3 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none dark:border-line-dark dark:bg-ink-surface dark:text-paper dark:placeholder:text-muted-dark"
            />
          </div>
        </div>

        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat);
                    setShowAll(false);
                  }}
                  className={`rounded-md border px-3.5 py-1.5 font-mono text-xs transition-colors ${
                    active
                      ? 'border-ink bg-ink text-paper dark:border-paper dark:bg-paper dark:text-ink'
                      : 'border-line bg-surface text-muted hover:border-zinc-400 hover:text-ink dark:border-line-dark dark:bg-ink-surface dark:text-muted-dark dark:hover:border-zinc-600 dark:hover:text-paper'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <span className="font-mono text-xs text-muted dark:text-muted-dark">
            Showing {visibleTotal} of {filtered.length}{' '}
            {filtered.length === 1 ? 'project' : 'projects'}
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line py-16 text-center dark:border-line-dark">
            <p className="text-sm text-muted dark:text-muted-dark">
              No projects match your current filter.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Lead Featured Spotlight Card */}
            {spotlightProject && (
              <motion.article
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4 }}
                className="group grid grid-cols-1 overflow-hidden rounded-xl border border-line bg-surface transition-all hover:border-zinc-400 hover:shadow-md dark:border-line-dark dark:bg-ink-surface dark:hover:border-zinc-600 lg:grid-cols-12"
              >
                <Link
                  to={`/projects/${spotlightProject.slug}`}
                  className="relative block aspect-[16/10] overflow-hidden border-b border-line bg-zinc-100 dark:border-line-dark dark:bg-zinc-900 lg:col-span-7 lg:aspect-auto lg:border-b-0 lg:border-r"
                >
                  {resolveMediaUrl(spotlightProject.cover_image_url || spotlightProject.cover_image) ? (
                    <SmartImage
                      src={resolveMediaUrl(spotlightProject.cover_image_url || spotlightProject.cover_image)}
                      alt={spotlightProject.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full min-h-[260px] items-center justify-center font-mono text-xs uppercase tracking-widest text-muted">
                      No Preview
                    </div>
                  )}

                  <div className="absolute left-4 top-4 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded bg-ink/90 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-paper">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      Spotlight
                    </span>
                    <span className="rounded bg-paper/95 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink">
                      {spotlightProject.category}
                    </span>
                  </div>
                </Link>

                <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
                  <div>
                    <div className="flex items-center gap-2 font-mono text-[11px] text-muted dark:text-muted-dark">
                      <span>FEATURED BUILD</span>
                      {spotlightProject.video_type !== 'none' && (
                        <>
                          <span>/</span>
                          <span className="inline-flex items-center gap-1 text-accent dark:text-accent-dark">
                            <Film className="h-3 w-3" />
                            Video Demo
                          </span>
                        </>
                      )}
                    </div>

                    <Link
                      to={`/projects/${spotlightProject.slug}`}
                      className="mt-3 block font-display text-2xl font-extrabold leading-tight text-ink transition-colors group-hover:text-accent dark:text-paper dark:group-hover:text-accent-dark sm:text-3xl"
                    >
                      {spotlightProject.title}
                    </Link>

                    <p className="mt-3 text-sm leading-relaxed text-muted dark:text-muted-dark sm:text-base">
                      {spotlightProject.summary}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {(spotlightProject.tech_stack || []).map((tech) => (
                        <span
                          key={tech}
                          className="rounded border border-line bg-paper px-2.5 py-1 font-mono text-[11px] text-zinc-700 dark:border-line-dark dark:bg-ink dark:text-zinc-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-line pt-5 dark:border-line-dark">
                    <Link
                      to={`/projects/${spotlightProject.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-md bg-ink px-4 py-2.5 text-xs font-semibold text-paper transition-opacity hover:opacity-90 dark:bg-paper dark:text-ink"
                    >
                      Open Case Study
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>

                    {spotlightProject.github_url && (
                      <a
                        href={spotlightProject.github_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-md border border-line px-3.5 py-2.5 text-xs font-semibold text-ink hover:border-zinc-400 dark:border-line-dark dark:text-paper dark:hover:border-zinc-600"
                      >
                        <FaGithub className="h-3.5 w-3.5" />
                        GitHub
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            )}

            {/* Remaining Projects Grid */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visibleGridProjects.map((project, idx) => {
                const cover = resolveMediaUrl(project.cover_image_url || project.cover_image);
                const hasVideo = project.video_type && project.video_type !== 'none';
                const galleryCount = project.media?.length || 0;

                return (
                  <motion.article
                    key={project.id}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.2) }}
                    className="group flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition-all hover:-translate-y-0.5 hover:border-zinc-400 hover:shadow-md dark:border-line-dark dark:bg-ink-surface dark:hover:border-zinc-600"
                  >
                    <Link
                      to={`/projects/${project.slug}`}
                      className="relative block aspect-[16/10] w-full overflow-hidden border-b border-line bg-zinc-100 dark:border-line-dark dark:bg-zinc-900"
                    >
                      {cover ? (
                        <SmartImage
                          src={cover}
                          alt={project.title}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center font-mono text-xs uppercase tracking-widest text-muted">
                          No Preview
                        </div>
                      )}

                      <div className="absolute left-3 top-3 flex items-center gap-1.5">
                        <span className="rounded bg-paper/95 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink shadow-sm dark:bg-ink/90 dark:text-paper">
                          {project.category}
                        </span>
                        {hasVideo && (
                          <span className="inline-flex items-center gap-1 rounded bg-accent px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white">
                            <Film className="h-3 w-3" />
                            Video
                          </span>
                        )}
                      </div>

                      {galleryCount > 0 && (
                        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded bg-ink/85 px-2 py-0.5 font-mono text-[10px] text-white">
                          <Images className="h-3 w-3" />
                          +{galleryCount}
                        </span>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/projects/${project.slug}`}
                          className="font-display text-lg font-bold leading-snug text-ink transition-colors group-hover:text-accent dark:text-paper dark:group-hover:text-accent-dark"
                        >
                          {project.title}
                        </Link>
                        {project.is_featured && (
                          <Star className="mt-1 h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
                        )}
                      </div>

                      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted dark:text-muted-dark">
                        {project.summary}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {(project.tech_stack || []).slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="rounded border border-line bg-paper px-2 py-0.5 font-mono text-[10px] text-zinc-700 dark:border-line-dark dark:bg-ink dark:text-zinc-300"
                          >
                            {tech}
                          </span>
                        ))}
                        {(project.tech_stack || []).length > 4 && (
                          <span className="px-1 py-0.5 font-mono text-[10px] text-muted">
                            +{project.tech_stack.length - 4}
                          </span>
                        )}
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-line pt-4 dark:border-line-dark">
                        <Link
                          to={`/projects/${project.slug}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-ink transition-colors hover:text-accent dark:text-paper dark:hover:text-accent-dark"
                        >
                          View Case Study
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>

                        <div className="flex items-center gap-2">
                          {project.demo_url && (
                            <a
                              href={project.demo_url}
                              target="_blank"
                              rel="noreferrer"
                              className="font-mono text-[11px] text-muted underline-offset-4 hover:text-ink hover:underline dark:text-muted-dark dark:hover:text-paper"
                            >
                              {project.demo_type === 'paper'
                                ? 'Paper'
                                : project.demo_type === 'prototype'
                                  ? 'Prototype'
                                  : 'Demo'}
                            </a>
                          )}
                          {project.github_url && (
                            <a
                              href={project.github_url}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`${project.title} source code`}
                              className="flex h-8 w-8 items-center justify-center rounded-md border border-line text-muted transition-colors hover:border-zinc-400 hover:text-ink dark:border-line-dark dark:text-muted-dark dark:hover:border-zinc-600 dark:hover:text-paper"
                            >
                              <FaGithub className="h-4 w-4" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>

            {hasMore && (
              <div className="flex justify-center pt-4">
                <button
                  type="button"
                  onClick={() => setShowAll((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-md border border-line bg-surface px-5 py-2.5 font-mono text-xs font-semibold text-ink transition-colors hover:border-accent hover:text-accent dark:border-line-dark dark:bg-ink-surface dark:text-paper dark:hover:border-accent-dark dark:hover:text-accent-dark"
                >
                  {showAll ? (
                    <>
                      Show Fewer Projects
                      <ChevronUp className="h-4 w-4" />
                    </>
                  ) : (
                    <>
                      Show All {filtered.length} Projects (+{gridProjects.length - INITIAL_GRID_COUNT} more)
                      <ChevronDown className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
