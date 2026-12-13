import { useState } from 'react';
import { Link } from 'react-router-dom';
import SmartImage from '../common/SmartImage';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowDown,
  ArrowUpRight,
  Award,
  FileText,
  Film,
  GraduationCap,
  Layers,
  MapPin,
} from 'lucide-react';
import { resolveMediaUrl } from '../../api/client';

export default function HeroSection({ settings, projects = [], writingCount = 0 }) {
  const fullName = settings?.full_name || 'Wahyu Dwi Laksana Putri';
  const headline = settings?.headline || 'Building full-stack web systems & applied AI solutions.';
  const bio =
    settings?.bio ||
    'Informatics Engineering student at Universitas Brawijaya building production web platforms and applied AI systems—from enterprise internship portals at PT SIER to real-time computer vision deployed with PT Epson Indonesia.';
  const cvLink = settings?.cv_file_url
    ? resolveMediaUrl(settings.cv_file_url)
    : settings?.cv_url || null;
  const profilePhoto = resolveMediaUrl(settings?.profile_photo_url || settings?.profile_photo || '/Profil.JPG');

  // Top projects picked by Admin (is_featured = true), fallback to top 3 published
  const featuredList = projects.filter((p) => p.is_featured).slice(0, 4);
  const showcaseProjects = featuredList.length > 0 ? featuredList : projects.slice(0, 3);

  const [activeIdx, setActiveIdx] = useState(0);
  const safeIdx = activeIdx < showcaseProjects.length ? activeIdx : 0;
  const activeProject = showcaseProjects[safeIdx] || null;

  // Split last two words for expressive serif italic contrast
  const words = headline.trim().split(' ');
  const splitIndex = Math.max(1, words.length - 2);
  const headMain = words.slice(0, splitIndex).join(' ');
  const headAccent = words.slice(splitIndex).join(' ');

  return (
    <section
      id="home"
      className="bg-drafting-grid relative border-b border-line pb-8 pt-6 dark:border-line-dark sm:pb-10 sm:pt-8 lg:pb-10 lg:pt-8"
    >
      <div className="layout-wrap">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10 xl:gap-12">
          {/* Left: Identity, Specific Value Prop, Credibility Anchors, CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="lg:col-span-7"
          >
            {/* Compact Editorial Identity Bar */}
            <div className="mb-5 flex items-center gap-3.5">
              <SmartImage
                src={profilePhoto}
                alt={fullName}
                width={56}
                height={56}
                fetchPriority="high"
                decoding="async"
                compact
                wrapperClassName="h-14 w-14 shrink-0 rounded-xl border border-line shadow-sm dark:border-line-dark"
                className="h-full w-full object-cover"
              />
              <div>
                <p className="font-display text-base font-bold text-ink dark:text-paper">
                  {fullName}
                </p>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted dark:text-muted-dark">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-accent dark:text-accent-dark" />
                    {settings?.education_location || 'Malang, Indonesia'}
                  </span>
                  <span>·</span>
                  <span>{settings?.subheadline || 'Software & AI Engineer'}</span>
                </div>
              </div>
            </div>

            <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-ink dark:text-paper sm:text-5xl xl:text-[3.75rem]">
              {headMain}{' '}
              <span className="font-serif font-normal italic tracking-normal text-accent dark:text-accent-dark">
                {headAccent}
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted dark:text-muted-dark sm:text-[1.0625rem]">
              {bio}
            </p>

            {/* Clean Editorial Credibility Strip */}
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-line py-3 text-xs font-medium text-ink dark:border-line-dark dark:text-paper">
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap className="h-3.5 w-3.5 text-accent dark:text-accent-dark" />
                GPA 3.96 · Informatics UB
              </span>
              <span className="hidden text-line dark:text-line-dark sm:inline">/</span>
              <span className="inline-flex items-center gap-1.5">
                <Award className="h-3.5 w-3.5 text-accent dark:text-accent-dark" />
                Ex-Intern @ PT SIER
              </span>
              <span className="hidden text-line dark:text-line-dark sm:inline">/</span>
              <span className="inline-flex items-center gap-1.5">
                <Award className="h-3.5 w-3.5 text-accent dark:text-accent-dark" />
                1st Author · AAIML 2027 Japan
              </span>
              <span className="hidden text-line dark:text-line-dark sm:inline">/</span>
              <span className="inline-flex items-center gap-1.5">
                <Award className="h-3.5 w-3.5 text-accent dark:text-accent-dark" />
                5 Registered HKIs
              </span>
              <span className="hidden text-line dark:text-line-dark sm:inline">/</span>
              <span className="inline-flex items-center gap-1.5">
                <Award className="h-3.5 w-3.5 text-accent dark:text-accent-dark" />
                Gemastik Finalist
              </span>
              <span className="hidden text-line dark:text-line-dark sm:inline">/</span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted dark:text-muted-dark">
                <Layers className="h-3.5 w-3.5 text-accent dark:text-accent-dark" />
                {projects.length} Projects · {writingCount} Writings
              </span>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-md bg-accent px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-accent-hover"
              >
                Explore All Work
                <ArrowDown className="h-4 w-4" />
              </a>

              {cvLink && (
                <a
                  href={cvLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-md border border-line bg-surface px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-ink dark:border-line-dark dark:bg-ink-surface dark:text-paper dark:hover:border-paper"
                >
                  <FileText className="h-4 w-4" />
                  Curriculum Vitae
                </a>
              )}
            </div>
          </motion.div>

          {/* Right: Interactive Top-Project Showcase Deck (controlled via Admin Featured ★) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: 'easeOut' }}
            className="lg:col-span-5"
          >
            {activeProject ? (
              <div className="relative mx-auto w-full max-w-[490px] lg:ml-auto lg:mr-0">
                {/* Architectural offset frame */}
                <div
                  aria-hidden="true"
                  className="absolute -bottom-2 -right-2 hidden h-full w-full rounded-xl border border-line bg-paper dark:border-line-dark dark:bg-ink sm:block"
                />

                <div className="relative overflow-hidden rounded-xl border border-line bg-surface shadow-sm dark:border-line-dark dark:bg-ink-surface">
                  {/* Top Browser-like / Editorial Index Bar */}
                  <div className="flex items-center justify-between border-b border-line px-3.5 py-2 dark:border-line-dark">
                    <div className="flex items-center gap-2 font-mono text-[11px]">
                      <span className="h-2 w-2 rounded-full bg-accent dark:text-accent-dark" />
                      <span className="font-semibold uppercase tracking-wider text-ink dark:text-paper">
                        Top Work 0{safeIdx + 1} / 0{showcaseProjects.length}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-muted dark:text-muted-dark">
                      {activeProject.category}
                    </span>
                  </div>

                  {/* Interactive Preview Area */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeProject.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22 }}
                    >
                      <Link
                        to={`/projects/${activeProject.slug}`}
                        className="group relative block aspect-[16/9] w-full overflow-hidden border-b border-line bg-zinc-100 dark:border-line-dark dark:bg-zinc-900"
                      >
                        {resolveMediaUrl(activeProject.cover_image_url || activeProject.cover_image) ? (
                          <SmartImage
                            src={resolveMediaUrl(activeProject.cover_image_url || activeProject.cover_image)}
                            alt={activeProject.title}
                            fetchPriority="high"
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center font-mono text-xs text-muted">
                            No Preview
                          </div>
                        )}

                        {activeProject.video_type !== 'none' && (
                          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded bg-accent px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white shadow">
                            <Film className="h-3 w-3" />
                            Video Demo
                          </span>
                        )}

                        <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-md bg-ink/90 px-2.5 py-1 font-mono text-[10px] font-semibold text-white transition-transform group-hover:-translate-y-0.5">
                          Open Case Study
                          <ArrowUpRight className="h-3 w-3" />
                        </span>
                      </Link>

                      <div className="p-4">
                        <Link
                          to={`/projects/${activeProject.slug}`}
                          className="font-display text-base font-bold text-ink transition-colors hover:text-accent dark:text-paper dark:hover:text-accent-dark sm:text-lg"
                        >
                          {activeProject.title}
                        </Link>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted dark:text-muted-dark sm:text-sm">
                          {activeProject.summary}
                        </p>

                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {(activeProject.tech_stack || []).slice(0, 4).map((tech) => (
                            <span
                              key={tech}
                              className="rounded border border-line bg-paper px-2 py-0.5 font-mono text-[10px] text-zinc-700 dark:border-line-dark dark:bg-ink dark:text-zinc-300"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {/* Switcher Tabs for Top Projects */}
                  {showcaseProjects.length > 1 && (
                    <div
                      className="grid border-t border-line bg-paper/70 dark:border-line-dark dark:bg-ink/70"
                      style={{ gridTemplateColumns: `repeat(${showcaseProjects.length}, minmax(0, 1fr))` }}
                    >
                      {showcaseProjects.map((proj, idx) => {
                        const isActive = idx === safeIdx;
                        return (
                          <button
                            key={proj.id}
                            type="button"
                            onClick={() => setActiveIdx(idx)}
                            className={`border-r border-t-2 border-line px-3 py-2 text-left transition-colors last:border-r-0 dark:border-line-dark ${
                              isActive
                                ? 'border-t-accent bg-surface text-ink dark:border-t-accent-dark dark:bg-ink-surface dark:text-paper'
                                : 'border-t-transparent text-muted hover:text-ink dark:text-muted-dark dark:hover:text-paper'
                            }`}
                          >
                            <span
                              className={`block font-mono text-[10px] font-semibold ${
                                isActive ? 'text-accent dark:text-accent-dark' : ''
                              }`}
                            >
                              0{idx + 1}
                            </span>
                            <span className="mt-0.5 block truncate text-[11px] font-semibold">
                              {proj.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </motion.div>
        </div>

        {/* Scroll Affordance */}
        <div className="mt-8 flex items-center justify-between border-t border-line pt-4 font-mono text-[11px] text-muted dark:border-line-dark dark:text-muted-dark">
          <span>SCROLL TO EXPLORE SELECTED PROJECTS</span>
          <a
            href="#projects"
            className="inline-flex items-center gap-1.5 font-semibold text-ink transition-colors hover:text-accent dark:text-paper dark:hover:text-accent-dark"
          >
            01 / Projects
            <ArrowDown className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
