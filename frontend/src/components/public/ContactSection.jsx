import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react';

export default function ContactSection({ settings }) {
  const [copied, setCopied] = useState(false);

  const email = settings?.email || 'wahyudwilaksanaputri@gmail.com';
  const socials = [
    { label: 'GitHub', href: settings?.github_url },
    { label: 'LinkedIn', href: settings?.linkedin_url },
    { label: 'Instagram', href: settings?.instagram_url },
  ].filter((item) => Boolean(item.href));

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <section id="contact" className="scroll-mt-16 py-20 sm:py-24">
      <div className="layout-wrap">
        <div className="overflow-hidden rounded-2xl border border-stone-800 bg-ink p-8 text-paper sm:p-12 lg:p-14">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs uppercase tracking-widest text-accent-dark">
                05 / Get In Touch
              </p>
              <h2 className="mt-3 font-display text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
                Ready to build something{' '}
                <span className="font-serif font-normal italic text-zinc-300">meaningful?</span>
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                Open to software engineering internships, AI research collaborations, and full-stack product builds.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-xl border border-stone-800 bg-stone-900/75 p-6">
                <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                  Direct Email
                </p>
                <p className="mt-1 break-all font-display text-lg font-bold text-white">
                  {email}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  <a
                    href={`mailto:${email}`}
                    className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
                  >
                    <Mail className="h-4 w-4" />
                    Send Email
                  </a>

                  <button
                    type="button"
                    onClick={copyEmail}
                    className="inline-flex items-center gap-2 rounded-md border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-500"
                  >
                    {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                    {copied ? 'Copied' : 'Copy Address'}
                  </button>
                </div>

                {socials.length > 0 && (
                  <div className="mt-6 grid grid-cols-3 gap-2 border-t border-zinc-800 pt-5">
                    {socials.map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between rounded-md border border-zinc-800 bg-ink px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-600 hover:text-white"
                      >
                        <span>{s.label}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
