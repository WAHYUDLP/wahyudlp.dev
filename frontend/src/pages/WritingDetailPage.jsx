import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft, Calendar, Download, ExternalLink, FileText, Tag, User } from 'lucide-react';
import api, { resolveMediaUrl } from '../api/client';
import Navbar from '../components/public/Navbar';
import Footer from '../components/public/Footer';

const TYPE_META = {
  journal: { label: 'Journal', style: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' },
  conference: { label: 'Conference Paper', style: 'border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-blue-400' },
  research: { label: 'Research Paper', style: 'border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-400' },
  essay: { label: 'Essay', style: 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400' },
  article: { label: 'Technical Article', style: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-400' },
  preprint: { label: 'Preprint / Thesis', style: 'border-zinc-400/50 bg-zinc-500/10 text-zinc-700 dark:text-zinc-300' },
};

export default function WritingDetailPage() {
  const { slug } = useParams();
  const [writing, setWriting] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showPdfPreview, setShowPdfPreview] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setShowPdfPreview(false);
    let active = true;

    async function load() {
      try {
        const [writingRes, portfolioRes] = await Promise.all([
          api.get(`/writings/${slug}`),
          api.get('/portfolio'),
        ]);
        if (active) {
          setWriting(writingRes.data.data);
          setSettings(portfolioRes.data.settings);
          document.title = `${writingRes.data.data.title} — Writings`;
        }
      } catch (err) {
        if (active) {
          setError(err.response?.status === 404 ? 'Publication not found.' : 'Failed to load publication.');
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

  if (loading) {
    return (
      <div className="min-h-screen bg-paper text-ink dark:bg-ink dark:text-paper">
        <Navbar settings={settings} />
        <div className="layout-wrap max-w-3xl space-y-6 py-16">
          <div className="h-4 w-36 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-10 w-5/6 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-24 w-full animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-64 w-full animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>
      </div>
    );
  }

  if (error || !writing) {
    return (
      <div className="min-h-screen bg-paper text-ink dark:bg-ink dark:text-paper">
        <Navbar settings={settings} />
        <div className="container mx-auto max-w-2xl py-24 text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-muted">404</p>
          <h1 className="mt-2 font-display text-3xl font-bold">{error || 'Publication not found'}</h1>
          <Link
            to="/#writings"
            className="mt-6 inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Writings & Papers
          </Link>
        </div>
      </div>
    );
  }

  const meta = TYPE_META[writing.publication_type] || TYPE_META.research;
  const pdfUrl = resolveMediaUrl(writing.pdf_url || writing.pdf_path);

  return (
    <div className="min-h-screen bg-paper text-ink dark:bg-ink dark:text-paper">
      <Navbar settings={settings} />

      <main className="layout-wrap py-10 sm:py-14">
        <article className="mx-auto max-w-3xl">
          <Link
            to="/#writings"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-muted transition-colors hover:text-ink dark:text-muted-dark dark:hover:text-paper"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Writings & Papers
          </Link>

          {/* Header Metadata */}
          <header className="mt-6 border-b border-line pb-8 dark:border-line-dark">
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px]">
              <span className={`rounded border px-2 py-0.5 font-semibold uppercase tracking-wider ${meta.style}`}>
                {meta.label}
              </span>
              <span className="inline-flex items-center gap-1 text-muted dark:text-muted-dark">
                <Calendar className="h-3 w-3" />
                {writing.published_date || writing.publication_year}
              </span>
              {writing.category && (
                <span className="inline-flex items-center gap-1 rounded border border-line bg-surface px-2 py-0.5 text-muted dark:border-line-dark dark:bg-ink-surface dark:text-muted-dark">
                  <Tag className="h-3 w-3" />
                  {writing.category}
                </span>
              )}
            </div>

            <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-ink dark:text-paper sm:text-4xl">
              {writing.title}
            </h1>

            <div className="mt-4 space-y-1.5 text-sm text-muted dark:text-muted-dark">
              {writing.authors && (
                <p className="flex items-start gap-2">
                  <User className="mt-0.5 h-4 w-4 shrink-0 text-accent dark:text-accent-dark" />
                  <span>{writing.authors}</span>
                </p>
              )}
              {writing.publisher && (
                <p className="font-medium text-ink/85 dark:text-paper/85">
                  {writing.publisher}
                </p>
              )}
              {writing.doi_or_issn && (
                <p className="font-mono text-xs text-muted dark:text-muted-dark">
                  DOI / Reference: {writing.doi_or_issn}
                </p>
              )}
            </div>

            {/* Summary Lead */}
            {writing.description && (
              <div className="mt-6 rounded-xl border border-line bg-surface p-5 dark:border-line-dark dark:bg-ink-surface">
                <p className="font-mono text-[11px] uppercase tracking-widest text-accent dark:text-accent-dark">
                  Summary
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink/90 dark:text-paper/90 sm:text-base">
                  {writing.description}
                </p>
              </div>
            )}

            {/* Action Buttons */}
            {(pdfUrl || writing.external_url) && (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {pdfUrl && (
                  <>
                    <a
                      href={pdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Open / Download PDF
                    </a>
                    <button
                      type="button"
                      onClick={() => setShowPdfPreview((prev) => !prev)}
                      className="inline-flex items-center gap-2 rounded-md border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-ink dark:border-line-dark dark:bg-ink-surface dark:text-paper dark:hover:border-paper"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      {showPdfPreview ? 'Hide Inline PDF' : 'Preview PDF Here'}
                    </button>
                  </>
                )}

                {writing.external_url && (
                  <a
                    href={writing.external_url}
                    target="_blank"
                    rel="noreferrer"
                    className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
                      pdfUrl
                        ? 'border border-line bg-surface text-ink hover:border-ink dark:border-line-dark dark:bg-ink-surface dark:text-paper dark:hover:border-paper'
                        : 'bg-accent text-white hover:bg-accent-hover'
                    }`}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    View Publisher / External Link
                  </a>
                )}
              </div>
            )}
          </header>

          {/* Optional Embedded PDF Viewer */}
          {pdfUrl && showPdfPreview && (
            <section className="mt-8 overflow-hidden rounded-xl border border-line bg-surface dark:border-line-dark dark:bg-ink-surface">
              <div className="flex items-center justify-between border-b border-line px-4 py-2.5 font-mono text-xs text-muted dark:border-line-dark dark:text-muted-dark">
                <span>PDF Document Preview</span>
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-accent hover:underline dark:text-accent-dark"
                >
                  Open in new tab
                </a>
              </div>
              <iframe
                src={pdfUrl}
                title={`${writing.title} PDF`}
                className="h-[720px] w-full bg-white"
              />
            </section>
          )}

          {/* Editorial Markdown Body */}
          {writing.content && (
            <section className="mt-8">
              <div className="markdown-body">
                <ReactMarkdown>{writing.content}</ReactMarkdown>
              </div>
            </section>
          )}
        </article>
      </main>

      <Footer settings={settings} />
    </div>
  );
}
