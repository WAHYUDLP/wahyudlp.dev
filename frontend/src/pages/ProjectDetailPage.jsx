import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft, ExternalLink, Film, Images, Maximize2 } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import api, { resolveMediaUrl } from '../api/client';
import Navbar from '../components/public/Navbar';
import Footer from '../components/public/Footer';
import VideoPlayer from '../components/public/VideoPlayer';
import ImageLightbox from '../components/public/ImageLightbox';
import SmartImage from '../components/common/SmartImage';

const DEMO_LABELS = {
  live: 'Live Demo',
  video: 'Watch Demo',
  paper: 'Read Paper',
  prototype: 'Open Prototype',
  apk: 'Download / Preview APK',
  research: 'Research Link',
  local: 'Local Build Info',
  inactive: 'Deployment Inactive',
};

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    setActiveImageIdx(0);
    let active = true;

    async function load() {
      try {
        const [projectRes, portfolioRes] = await Promise.all([
          api.get(`/projects/${slug}`),
          api.get('/portfolio'),
        ]);
        if (active) {
          setProject(projectRes.data.data);
          setSettings(portfolioRes.data.settings);
          document.title = `${projectRes.data.data.title} — Portfolio`;
        }
      } catch (err) {
        if (active) {
          setError(err.response?.status === 404 ? 'Project not found.' : 'Failed to load project.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [slug]);

  const allImages = useMemo(() => {
    if (!project) return [];
    const list = [];
    const coverUrl = resolveMediaUrl(project.cover_image_url || project.cover_image);
    if (coverUrl) {
      list.push({ id: 'cover', url: coverUrl, caption: `${project.title} — Cover` });
    }
    (project.media || []).forEach((item) => {
      const url = resolveMediaUrl(item.url || item.file_path);
      if (url) {
        list.push({ id: item.id, url, caption: item.caption || project.title });
      }
    });
    return list;
  }, [project]);

  if (loading) {
    return (
      <div className="min-h-screen bg-paper text-ink dark:bg-ink dark:text-paper">
        <Navbar settings={settings} />
        <div className="layout-wrap max-w-5xl space-y-6 py-16">
          <div className="h-4 w-32 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-10 w-2/3 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="aspect-video w-full animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-paper text-ink dark:bg-ink dark:text-paper">
        <Navbar settings={settings} />
        <div className="container mx-auto max-w-2xl py-24 text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-muted">404</p>
          <h1 className="mt-2 font-display text-3xl font-bold">{error || 'Project not found'}</h1>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Portfolio
          </Link>
        </div>
      </div>
    );
  }

  const hasVideo = project.video_type && project.video_type !== 'none';
  const hasMedia = hasVideo || allImages.length > 0;

  return (
    <div className="min-h-screen bg-paper text-ink dark:bg-ink dark:text-paper">
      <Navbar settings={settings} />

      <main className="layout-wrap py-10 sm:py-12">
        <Link
          to="/#projects"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-muted transition-colors hover:text-ink dark:text-muted-dark dark:hover:text-paper"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Projects
        </Link>

        <header className="mt-5 border-b border-line pb-7 dark:border-line-dark">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted dark:text-muted-dark">
            {String(project.category || '')
              .split(',')
              .map((c) => c.trim())
              .filter(Boolean)
              .map((cat) => (
                <span
                  key={cat}
                  className="rounded border border-line bg-surface px-2.5 py-0.5 uppercase tracking-wider text-ink dark:border-line-dark dark:bg-ink-surface dark:text-paper"
                >
                  {cat}
                </span>
              ))}
            {hasVideo && (
              <span className="inline-flex items-center gap-1 rounded bg-accent px-2.5 py-0.5 uppercase tracking-wider text-white">
                <Film className="h-3 w-3" />
                Video Demo
              </span>
            )}
          </div>

          <h1 className="mt-3.5 font-display text-3xl font-extrabold leading-tight text-ink dark:text-paper sm:text-4xl">
            {project.title}
          </h1>

          <p className="mt-3.5 max-w-4xl text-base leading-relaxed text-muted dark:text-muted-dark sm:text-lg">
            {project.summary}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {(project.tech_stack || []).map((tech) => (
                <span
                  key={tech}
                  className="rounded border border-line bg-surface px-2.5 py-1 font-mono text-xs text-zinc-700 dark:border-line-dark dark:bg-ink-surface dark:text-zinc-300"
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              {project.demo_url && (
                <a
                  href={project.demo_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
                >
                  {DEMO_LABELS[project.demo_type] || 'Open Link'}
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
              {project.github_url && (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-md border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-zinc-400 dark:border-line-dark dark:bg-ink-surface dark:text-paper dark:hover:border-zinc-600"
                >
                  <FaGithub className="h-4 w-4" />
                  Source Code
                </a>
              )}
            </div>
          </div>
        </header>

        {/* Main Content: 2-column split (Sticky Media Left + Case Study Right) when media exists */}
        <div
          className={
            hasMedia
              ? 'mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12'
              : 'mt-10 max-w-4xl'
          }
        >
          {hasMedia && (
            <div className="space-y-8 lg:sticky lg:top-24 lg:col-span-5">
              {allImages.length > 0 && (
                <section>
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted dark:text-muted-dark">
                      <Images className="h-4 w-4 text-accent dark:text-accent-dark" />
                      Screenshots & Gallery ({allImages.length})
                    </h2>
                    <span className="font-mono text-[11px] text-muted dark:text-muted-dark">
                      Click to zoom
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setLightboxIndex(activeImageIdx)}
                    className="group relative flex h-[260px] w-full items-center justify-center overflow-hidden rounded-xl border border-line bg-surface p-3 shadow-sm transition-colors hover:border-zinc-400 dark:border-line-dark dark:bg-ink-surface dark:hover:border-zinc-600 sm:h-[340px]"
                  >
                    <SmartImage
                      src={(allImages[activeImageIdx] || allImages[0]).url}
                      alt={(allImages[activeImageIdx] || allImages[0]).caption}
                      decoding="async"
                      wrapperClassName="flex h-full w-full items-center justify-center rounded-md"
                      className="max-h-full max-w-full rounded-md object-contain transition-transform duration-300 group-hover:scale-[1.01]"
                    />
                    <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-md bg-ink/85 px-2.5 py-1 font-mono text-[10px] font-semibold text-white opacity-90 transition-opacity group-hover:opacity-100">
                      <Maximize2 className="h-3 w-3" />
                      Expand
                    </span>
                  </button>

                  {allImages.length > 1 && (
                    <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
                      {allImages.map((img, idx) => {
                        const isSelected = idx === activeImageIdx;
                        return (
                          <button
                            key={img.id}
                            type="button"
                            onClick={() => setActiveImageIdx(idx)}
                            className={`overflow-hidden rounded-lg border bg-surface p-1 transition-all dark:bg-ink-surface ${
                              isSelected
                                ? 'border-accent ring-2 ring-accent/25 dark:border-accent-dark'
                                : 'border-line opacity-75 hover:opacity-100 dark:border-line-dark'
                            }`}
                          >
                            <SmartImage
                              src={img.url}
                              alt={img.caption}
                              loading="lazy"
                              decoding="async"
                              compact
                              wrapperClassName="aspect-[16/10] w-full rounded"
                              className="h-full w-full object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}

              {hasVideo && (
                <section>
                  <h2 className="mb-3 flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted dark:text-muted-dark">
                    <Film className="h-4 w-4 text-accent dark:text-accent-dark" />
                    Demo Video
                  </h2>
                  <VideoPlayer
                    videoType={project.video_type}
                    videoUrl={project.video_url}
                    videoEmbedUrl={project.video_embed_url}
                    posterUrl={project.cover_image_url || project.cover_image}
                    title={project.title}
                  />
                </section>
              )}
            </div>
          )}

          {project.description && (
            <section className={hasMedia ? 'lg:col-span-7' : ''}>
              <h2 className="mb-4 font-mono text-xs uppercase tracking-widest text-muted dark:text-muted-dark">
                Case Study & Architecture
              </h2>
              <div className="markdown-body">
                <ReactMarkdown>{project.description}</ReactMarkdown>
              </div>
            </section>
          )}
        </div>
      </main>

      <ImageLightbox
        images={allImages}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />

      <Footer settings={settings} />
    </div>
  );
}
