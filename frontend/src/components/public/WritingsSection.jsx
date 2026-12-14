import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, ChevronDown, ChevronUp, FileText, Search } from 'lucide-react';

const INITIAL_VISIBLE = 4;

const TYPE_META = {
  journal: { label: 'Journal', style: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' },
  conference: { label: 'Conference', style: 'border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-blue-400' },
  research: { label: 'Research Paper', style: 'border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-400' },
  essay: { label: 'Essay', style: 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400' },
  article: { label: 'Article', style: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-400' },
  preprint: { label: 'Preprint', style: 'border-zinc-400/50 bg-zinc-500/10 text-zinc-700 dark:text-zinc-300' },
};

export default function WritingsSection({ writings = [] }) {
  const [activeType, setActiveType] = useState('all');
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);

  const types = useMemo(() => {
    const present = Array.from(new Set(writings.map((w) => w.publication_type || 'research')));
    return ['all', ...present];
  }, [writings]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return writings.filter((w) => {
      const matchType = activeType === 'all' || (w.publication_type || 'research') === activeType;
      if (!matchType) return false;
      if (!q) return true;
      return (
        w.title?.toLowerCase().includes(q) ||
        w.publisher?.toLowerCase().includes(q) ||
        w.category?.toLowerCase().includes(q) ||
        String(w.publication_year || w.published_date || '').toLowerCase().includes(q)
      );
    });
  }, [writings, activeType, search]);

  const visibleItems = filtered.slice(0, visibleCount);
  const remaining = filtered.length - visibleItems.length;

  return (
    <section id="writings" className="scroll-mt-16 border-b border-line py-20 dark:border-line-dark sm:py-24">
      <div className="layout-wrap">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
            <p className="font-mono text-xs uppercase tracking-widest text-accent dark:text-accent-dark">
              04 / Research & Publications
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-ink dark:text-paper sm:text-4xl">
              Writings &{' '}
              <span className="font-serif font-normal italic">Papers</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted dark:text-muted-dark">
              Published papers, academic research, essays, and technical notes across AI, security, IoT, and software systems.
            </p>

            {/* Lightweight Search */}
            <div className="relative mt-6">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted dark:text-muted-dark" />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setVisibleCount(INITIAL_VISIBLE);
                }}
                placeholder="Search title, venue, or year..."
                className="w-full rounded-md border border-line bg-surface py-2 pl-9 pr-3 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none dark:border-line-dark dark:bg-ink-surface dark:text-paper dark:placeholder:text-muted-dark"
              />
            </div>

            {types.length > 2 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {types.map((t) => {
                  const active = activeType === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        setActiveType(t);
                        setVisibleCount(INITIAL_VISIBLE);
                      }}
                      className={`rounded-md border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                        active
                          ? 'border-ink bg-ink text-paper dark:border-paper dark:bg-paper dark:text-ink'
                          : 'border-line bg-surface text-muted hover:text-ink dark:border-line-dark dark:bg-ink-surface dark:text-muted-dark'
                      }`}
                    >
                      {t === 'all' ? 'All' : TYPE_META[t]?.label || t}
                    </button>
                  );
                })}
              </div>
            )}

            <p className="mt-4 font-mono text-[11px] text-muted dark:text-muted-dark">
              Showing {visibleItems.length} of {filtered.length} {filtered.length === 1 ? 'publication' : 'publications'}
            </p>
          </div>

          <div className="lg:col-span-8">
            {visibleItems.length === 0 ? (
              <div className="rounded-xl border border-dashed border-line py-14 text-center dark:border-line-dark">
                <p className="text-sm text-muted dark:text-muted-dark">
                  No publications match your current filter.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {visibleItems.map((item) => {
                  const meta = TYPE_META[item.publication_type] || TYPE_META.research;
                  const targetPath = item.slug ? `/writings/${item.slug}` : null;
                  const CardTag = targetPath ? Link : 'div';
                  const cardProps = targetPath ? { to: targetPath } : {};

                  return (
                    <CardTag
                      key={item.id || item.title}
                      {...cardProps}
                      className="group block rounded-xl border border-line bg-surface p-6 transition-all hover:-translate-y-0.5 hover:border-zinc-400 hover:shadow-sm dark:border-line-dark dark:bg-ink-surface dark:hover:border-zinc-600"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                          <span className={`rounded border px-2 py-0.5 font-semibold uppercase tracking-wider ${meta.style}`}>
                            {meta.label}
                          </span>
                          <span className="font-semibold text-ink dark:text-paper">
                            {item.publication_year || item.published_date}
                          </span>
                          {item.publisher && (
                            <span className="text-muted dark:text-muted-dark">
                              · {item.publisher}
                            </span>
                          )}
                        </div>

                        {targetPath && (
                          <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-muted transition-colors group-hover:text-accent dark:text-muted-dark dark:group-hover:text-accent-dark">
                            <BookOpen className="h-3.5 w-3.5" />
                            Read
                            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                          </span>
                        )}
                      </div>

                      <h3 className="mt-3 font-display text-lg font-bold leading-snug text-ink transition-colors group-hover:text-accent dark:text-paper dark:group-hover:text-accent-dark sm:text-xl">
                        {item.title}
                      </h3>

                      {item.authors && (
                        <p className="mt-1 text-xs font-medium text-muted dark:text-muted-dark">
                          {item.authors}
                        </p>
                      )}

                      <p className="mt-2.5 text-sm leading-relaxed text-muted dark:text-muted-dark">
                        {item.description}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-3 font-mono text-[11px] text-muted dark:text-muted-dark">
                        <span className="rounded border border-line bg-paper px-2 py-0.5 dark:border-line-dark dark:bg-ink">
                          {item.category}
                        </span>
                        {(item.pdf_url || item.pdf_path) && (
                          <span className="inline-flex items-center gap-1 rounded border border-accent/30 bg-accent/10 px-2 py-0.5 text-accent dark:text-accent-dark">
                            <FileText className="h-3 w-3" />
                            PDF
                          </span>
                        )}
                        {item.doi_or_issn && <span>DOI/ISSN: {item.doi_or_issn}</span>}
                      </div>
                    </CardTag>
                  );
                })}

                {filtered.length > INITIAL_VISIBLE && (
                  <div className="pt-2 text-center">
                    {remaining > 0 ? (
                      <button
                        type="button"
                        onClick={() => setVisibleCount((prev) => prev + 6)}
                        className="inline-flex items-center gap-2 rounded-md border border-line bg-surface px-5 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-ink dark:border-line-dark dark:bg-ink-surface dark:text-paper dark:hover:border-paper"
                      >
                        Show More Publications ({remaining} remaining)
                        <ChevronDown className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setVisibleCount(INITIAL_VISIBLE)}
                        className="inline-flex items-center gap-2 rounded-md border border-line bg-surface px-5 py-2.5 text-xs font-semibold text-muted transition-colors hover:text-ink dark:border-line-dark dark:bg-ink-surface dark:text-muted-dark dark:hover:text-paper"
                      >
                        Show Fewer Publications
                        <ChevronUp className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
