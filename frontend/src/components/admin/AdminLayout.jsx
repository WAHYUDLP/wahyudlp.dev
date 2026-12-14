import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Award,
  Briefcase,
  Cpu,
  ExternalLink,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { ToastProvider } from '../../context/ToastContext';

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/skills', label: 'Skills & Tech', icon: Cpu },
  { to: '/admin/experiences', label: 'Experiences', icon: Briefcase },
  { to: '/admin/certifications', label: 'Certifications', icon: Award },
  { to: '/admin/writings', label: 'Writings & Papers', icon: FileText },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-ink text-paper dark:bg-paper dark:text-ink'
        : 'text-muted hover:bg-zinc-100 hover:text-ink dark:text-muted-dark dark:hover:bg-zinc-800 dark:hover:text-paper'
    }`;

  return (
    <ToastProvider>
    <div className="min-h-screen bg-paper text-ink dark:bg-ink dark:text-paper">
      <div className="flex min-h-screen items-start">
        {/* Sticky Desktop Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto border-r border-line bg-surface dark:border-line-dark dark:bg-ink-surface lg:flex">
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5 dark:border-line-dark">
            <Link to="/admin" className="font-display text-base font-extrabold tracking-tight">
              WD. <span className="font-mono text-xs font-normal text-muted">Admin</span>
            </Link>
          </div>

          <nav className="flex-1 space-y-1 p-3">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          <div className="shrink-0 space-y-2 border-t border-line p-3 dark:border-line-dark">
            <Link
              to="/"
              target="_blank"
              className="flex items-center justify-between rounded-md border border-line px-3 py-2 text-xs font-medium text-muted hover:text-ink dark:border-line-dark dark:text-muted-dark dark:hover:text-paper"
            >
              <span>View Public Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <div className="flex items-center justify-between px-1 pt-1">
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">{user?.name}</p>
                <p className="truncate font-mono text-[10px] text-muted">{user?.email}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title="Logout"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-line text-muted hover:border-red-400 hover:text-red-600 dark:border-line-dark"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
            <aside className="relative z-10 flex h-full w-64 flex-col bg-surface p-4 dark:bg-ink-surface">
              <div className="mb-4 flex items-center justify-between">
                <span className="font-display text-base font-extrabold">WD. Admin</span>
                <button type="button" onClick={() => setSidebarOpen(false)}>
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 space-y-1 overflow-y-auto">
                {ADMIN_NAV.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setSidebarOpen(false)}
                      className={navLinkClass}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </NavLink>
                  );
                })}
              </nav>
              <button
                type="button"
                onClick={handleLogout}
                className="mt-4 flex items-center gap-2 rounded-md border border-line px-3 py-2 text-xs font-medium text-red-600 dark:border-line-dark"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </aside>
          </div>
        )}

        {/* Main Content */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-surface/95 px-4 backdrop-blur-md dark:border-line-dark dark:bg-ink-surface/95 sm:px-6">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-md border border-line dark:border-line-dark lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="hidden font-mono text-xs text-muted lg:block">
              Portfolio Content Manager
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-line bg-paper text-ink dark:border-line-dark dark:bg-ink dark:text-paper"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-5xl">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
    </ToastProvider>
  );
}
