import { useMemo, useState } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { ArrowUpRight, Award, ChevronDown, ChevronUp, GraduationCap, MapPin } from 'lucide-react';

const INITIAL_EXPERIENCE_COUNT = 4;

const isHkiItem = (cert) => {
  const hay = `${cert.name || ''} ${cert.issuer || ''}`.toLowerCase();
  return hay.includes('hki') || hay.includes('djki') || hay.includes('copyright');
};

export default function ExperienceSection({ experiences = [], certifications = [], settings }) {
  const [showAllExp, setShowAllExp] = useState(false);
  const [certTab, setCertTab] = useState('all');

  const coursework = (settings?.education_coursework || '')
    .split(',')
    .map((c) => c.trim())
    .filter(Boolean);

  const hasMoreExp = experiences.length > INITIAL_EXPERIENCE_COUNT;
  const visibleExperiences =
    hasMoreExp && !showAllExp ? experiences.slice(0, INITIAL_EXPERIENCE_COUNT) : experiences;

  const { hkiCount, otherCertCount, filteredCerts } = useMemo(() => {
    const hki = certifications.filter(isHkiItem);
    const other = certifications.filter((c) => !isHkiItem(c));
    const filtered =
      certTab === 'hki' ? hki : certTab === 'certs' ? other : certifications;
    return {
      hkiCount: hki.length,
      otherCertCount: other.length,
      filteredCerts: filtered,
    };
  }, [certifications, certTab]);

  return (
    <section id="experience" className="scroll-mt-16 border-b border-line py-20 dark:border-line-dark sm:py-24">
      <div className="layout-wrap">
        <div className="mb-10">
          <p className="font-mono text-xs uppercase tracking-widest text-accent dark:text-accent-dark">
            02 / Background
          </p>
          <h2 className="mt-2 font-display text-3xl font-extrabold text-ink dark:text-paper sm:text-4xl">
            Experience &amp;{' '}
            <span className="font-serif font-normal italic">Education</span>
          </h2>
        </div>

        {/* 1. Experience & Leadership — Full-Width 2-Column Editorial Grid */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.4 }}
        >
          <div className="mb-5 flex items-center justify-between gap-2">
            <h3 className="font-mono text-xs uppercase tracking-widest text-muted dark:text-muted-dark">
              Engineering, Teaching &amp; Leadership
            </h3>
            <span className="font-mono text-[11px] text-muted dark:text-muted-dark">
              Showing {visibleExperiences.length} of {experiences.length}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visibleExperiences.map((exp, idx) => {
              const isPresent = Boolean(exp.is_current) || /present/i.test(exp.period || '');
              return (
                <article
                  key={exp.id || exp.role}
                  className="flex flex-col justify-between rounded-xl border border-line bg-surface p-6 transition-colors hover:border-zinc-400 dark:border-line-dark dark:bg-ink-surface dark:hover:border-zinc-600"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent dark:text-accent-dark">
                        {String(idx + 1).padStart(2, '0')} // {exp.organization}
                      </span>
                      <span className="inline-flex w-fit items-center gap-1.5 rounded border border-line bg-paper px-2.5 py-0.5 font-mono text-[11px] text-muted dark:border-line-dark dark:bg-ink dark:text-muted-dark">
                        {isPresent && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
                        {exp.period}
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <h4 className="font-display text-lg font-bold text-ink dark:text-paper sm:text-xl">
                        {exp.role}
                      </h4>
                      {exp.employment_type && (
                        <span className="rounded border border-line bg-paper px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted dark:border-line-dark dark:bg-ink dark:text-muted-dark">
                          {exp.employment_type}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-muted dark:text-muted-dark">
                      {exp.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          {hasMoreExp && (
            <div className="mt-6 flex justify-center sm:justify-start">
              <button
                type="button"
                onClick={() => setShowAllExp((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-md border border-line bg-surface px-4 py-2 font-mono text-xs font-semibold text-ink transition-colors hover:border-accent hover:text-accent dark:border-line-dark dark:bg-ink-surface dark:text-paper dark:hover:border-accent-dark dark:hover:text-accent-dark"
              >
                {showAllExp ? (
                  <>
                    Show Fewer
                    <ChevronUp className="h-3.5 w-3.5" />
                  </>
                ) : (
                  <>
                    Show More Experience &amp; Committees (+{experiences.length - INITIAL_EXPERIENCE_COUNT})
                    <ChevronDown className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>
          )}
        </motion.div>

        {/* 2. Academic Foundation — Horizontal Full-Width Card */}
        <motion.div
          id="education"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="mt-14 scroll-mt-24 border-t border-line pt-12 dark:border-line-dark"
        >
          <div className="mb-5 flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-accent dark:text-accent-dark" />
            <h3 className="font-mono text-xs uppercase tracking-widest text-muted dark:text-muted-dark">
              Academic Foundation
            </h3>
          </div>

          <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-line bg-surface dark:border-line-dark dark:bg-ink-surface lg:grid-cols-12">
            <div className="flex flex-col justify-between bg-ink px-6 py-6 text-paper dark:bg-stone-900 lg:col-span-5 lg:border-r lg:border-line-dark">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                    {settings?.education_period || 'Aug 2023 - Present'}
                  </p>
                  {settings?.education_badge && (
                    <span className="shrink-0 rounded bg-accent px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white">
                      {settings.education_badge}
                    </span>
                  )}
                </div>
                <h4 className="mt-2 font-display text-2xl font-bold">
                  {settings?.education_institution || 'Universitas Brawijaya'}
                </h4>
                <p className="mt-1 text-sm text-zinc-300">
                  {settings?.education_degree || 'Bachelor of Informatics Engineering'}
                </p>
              </div>

              <p className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs text-zinc-400">
                <MapPin className="h-3.5 w-3.5 text-accent-dark" />
                {settings?.education_location || 'Malang, Indonesia'}
              </p>
            </div>

            <div className="flex flex-col justify-center p-6 lg:col-span-7">
              <p className="mb-3 font-mono text-[11px] uppercase tracking-wider text-muted dark:text-muted-dark">
                Key Coursework &amp; Focus Areas
              </p>
              {coursework.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {coursework.map((course) => (
                    <span
                      key={course}
                      className="rounded-md border border-line bg-paper px-3 py-1.5 text-xs font-medium text-zinc-700 dark:border-line-dark dark:bg-ink dark:text-zinc-300"
                    >
                      {course}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted dark:text-muted-dark">
                  Software Engineering, Artificial Intelligence, Computer Vision, and Distributed Systems.
                </p>
              )}
            </div>
          </div>
        </motion.div>

        {/* 3. Intellectual Property (HKI), Certifications & Honors — With Filter Tabs */}
        {certifications.length > 0 && (
          <div className="mt-14 border-t border-line pt-12 dark:border-line-dark">
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted dark:text-muted-dark">
                <Award className="h-4 w-4 text-accent dark:text-accent-dark" />
                Intellectual Property (HKI), Certifications &amp; Honors
              </h3>

              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { key: 'all', label: `All (${certifications.length})` },
                  ...(hkiCount > 0 ? [{ key: 'hki', label: `HKI Copyrights (${hkiCount})` }] : []),
                  ...(otherCertCount > 0
                    ? [{ key: 'certs', label: `Certifications & Honors (${otherCertCount})` }]
                    : []),
                ].map((tab) => {
                  const active = certTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setCertTab(tab.key)}
                      className={`rounded-md border px-3 py-1.5 font-mono text-[11px] font-semibold transition-colors ${
                        active
                          ? 'border-accent bg-accent text-white dark:border-accent-dark dark:bg-accent-dark'
                          : 'border-line bg-surface text-muted hover:border-zinc-400 hover:text-ink dark:border-line-dark dark:bg-ink-surface dark:text-muted-dark dark:hover:text-paper'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCerts.map((cert) => (
                <div
                  key={cert.id}
                  className="flex flex-col justify-between rounded-xl border border-line bg-surface p-5 transition-colors hover:border-zinc-400 dark:border-line-dark dark:bg-ink-surface dark:hover:border-zinc-600"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                      <span className="font-semibold uppercase tracking-wider text-accent dark:text-accent-dark">
                        {cert.issuer}
                      </span>
                      <span className="shrink-0 text-muted dark:text-muted-dark">
                        {cert.issued_date}
                      </span>
                    </div>
                    <h4 className="mt-2 font-display text-base font-bold text-ink dark:text-paper">
                      {cert.name}
                    </h4>
                    {cert.credential_id && (
                      <p className="mt-1.5 font-mono text-[11px] text-muted dark:text-muted-dark">
                        ID: {cert.credential_id}
                      </p>
                    )}
                  </div>

                  {cert.credential_url && (
                    <a
                      href={cert.credential_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-flex items-center gap-1 font-mono text-xs font-semibold text-ink transition-colors hover:text-accent dark:text-paper dark:hover:text-accent-dark"
                    >
                      Verify Credential
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
