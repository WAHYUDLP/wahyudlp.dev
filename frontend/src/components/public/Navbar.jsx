import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const NAV_ITEMS = [
  { label: 'Projects', href: '/#projects' },
  { label: 'Experience', href: '/#experience' },
  { label: 'Education', href: '/#education' },
  { label: 'Skills', href: '/#skills' },
  { label: 'Publications', href: '/#writings' },
  { label: 'Contact', href: '/#contact' },
];

export default function Navbar({ settings }) {
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/';

  const monogram = settings?.monogram || 'WD.';
  const isAvailable = settings?.is_available !== '0';

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur-md dark:border-line-dark dark:bg-ink/85">
      <div className="layout-wrap flex h-16 items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight text-ink dark:text-paper"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-ink font-mono text-xs font-bold text-paper dark:bg-accent dark:text-white">
              {monogram.replace('.', '')}
            </span>
            <span className="hidden sm:inline">{settings?.short_name || 'Wahyu'}</span>
          </Link>

          {isAvailable && (
            <div className="hidden items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 dark:border-line-dark dark:bg-ink-surface lg:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="font-mono text-[11px] text-muted dark:text-muted-dark">
                {settings?.availability_status || 'Available for work'}
              </span>
            </div>
          )}
        </div>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) =>
            isHome ? (
              <a
                key={item.label}
                href={item.href.replace('/', '')}
                className="rounded-md px-3 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-ink dark:text-muted-dark dark:hover:bg-ink-surface dark:hover:text-paper"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.label}
                to={item.href}
                className="rounded-md px-3 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-ink dark:text-muted-dark dark:hover:bg-ink-surface dark:hover:text-paper"
              >
                {item.label}
              </Link>
            ),
          )}

          <div className="ml-3 flex items-center gap-2 border-l border-line pl-3 dark:border-line-dark">
            <a
              href={isHome ? '#contact' : '/#contact'}
              className="inline-flex items-center gap-1 rounded-md bg-accent px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
            >
              Let&apos;s Talk
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="flex h-8 w-8 items-center justify-center rounded-md border border-line bg-surface text-ink transition-colors hover:border-zinc-400 dark:border-line-dark dark:bg-ink-surface dark:text-paper dark:hover:border-zinc-600"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="flex h-9 w-9 items-center justify-center rounded-md border border-line bg-surface text-ink dark:border-line-dark dark:bg-ink-surface dark:text-paper"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-md border border-line bg-surface text-ink dark:border-line-dark dark:bg-ink-surface dark:text-paper"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-line bg-surface px-5 py-4 dark:border-line-dark dark:bg-ink-surface md:hidden">
          <div className="flex flex-col gap-2">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-md px-2 py-2 text-sm font-medium text-ink hover:bg-paper dark:text-paper dark:hover:bg-ink"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
