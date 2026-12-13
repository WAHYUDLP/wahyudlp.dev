import { useMemo, useState } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { SkillIcon } from '../../utils/iconRegistry';

export default function SkillsSection({ skills = [] }) {
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(skills.map((s) => s.category).filter(Boolean)));
    return ['All', ...unique];
  }, [skills]);

  const filtered = useMemo(() => {
    if (activeCategory === 'All') return skills;
    return skills.filter((s) => s.category === activeCategory);
  }, [skills, activeCategory]);

  return (
    <section id="skills" className="scroll-mt-16 border-b border-line py-20 dark:border-line-dark sm:py-24">
      <div className="layout-wrap">
        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-accent dark:text-accent-dark">
              03 / Capabilities
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-ink dark:text-paper sm:text-4xl">
              Skills &{' '}
              <span className="font-serif font-normal italic">Tech Stack</span>
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Skill categories">
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat)}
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
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.35 }}
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
        >
          {filtered.map((skill) => (
            <div
              key={skill.id || skill.name}
              className="group flex items-center gap-3 rounded-lg border border-line bg-surface p-3.5 transition-all hover:-translate-y-0.5 hover:border-accent/60 hover:shadow-sm dark:border-line-dark dark:bg-ink-surface dark:hover:border-accent-dark/60"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-line bg-paper dark:border-line-dark dark:bg-ink">
                <SkillIcon iconKey={skill.icon_key} className="h-4 w-4" colored />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink dark:text-paper">
                  {skill.name}
                </p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted dark:text-muted-dark">
                  {skill.category}
                </p>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
