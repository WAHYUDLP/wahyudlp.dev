import { useEffect, useState } from 'react';
import api from '../api/client';
import Navbar from '../components/public/Navbar';
import HeroSection from '../components/public/HeroSection';
import SkillsSection from '../components/public/SkillsSection';
import ExperienceSection from '../components/public/ExperienceSection';
import ProjectsSection from '../components/public/ProjectsSection';
import WritingsSection from '../components/public/WritingsSection';
import ContactSection from '../components/public/ContactSection';
import Footer from '../components/public/Footer';

export default function HomePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    async function fetchPortfolio() {
      try {
        const response = await api.get('/portfolio');
        if (active) {
          setData(response.data);
          if (response.data?.settings?.full_name) {
            document.title = `${response.data.settings.full_name} — Portfolio`;
          }
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || 'Failed to load portfolio data from the server.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchPortfolio();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-paper text-ink dark:bg-ink dark:text-paper">
        <div className="h-16 border-b border-line dark:border-line-dark" />
        <div className="layout-wrap space-y-6 py-20">
          <div className="h-4 w-48 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-12 w-3/4 max-w-2xl animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-20 w-full max-w-xl animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="grid grid-cols-1 gap-6 pt-12 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-6 text-center text-ink dark:bg-ink dark:text-paper">
        <p className="font-mono text-xs uppercase tracking-widest text-red-600 dark:text-red-400">
          API Connection Error
        </p>
        <h1 className="mt-2 font-display text-2xl font-bold">Unable to load portfolio</h1>
        <p className="mt-2 max-w-md text-sm text-muted dark:text-muted-dark">{error}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-6 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper text-ink dark:bg-ink dark:text-paper">
      <Navbar settings={data?.settings} />
      <main>
        <HeroSection
          settings={data?.settings}
          projects={data?.projects || []}
          writingCount={data?.writings?.length || 0}
        />
        <ProjectsSection projects={data?.projects} />
        <ExperienceSection
          experiences={data?.experiences}
          certifications={data?.certifications}
          settings={data?.settings}
        />
        <SkillsSection skills={data?.skills} />
        <WritingsSection writings={data?.writings} />
        <ContactSection settings={data?.settings} />
      </main>
      <Footer settings={data?.settings} />
    </div>
  );
}
