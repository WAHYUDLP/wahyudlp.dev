import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const SAVED_USERNAME_KEY = 'portfolio_admin_saved_username';

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState(() => localStorage.getItem(SAVED_USERNAME_KEY) || '');
  const [password, setPassword] = useState('');
  const [rememberUsername, setRememberUsername] = useState(
    () => Boolean(localStorage.getItem(SAVED_USERNAME_KEY)),
  );
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login(username.trim(), password);
      if (rememberUsername) {
        localStorage.setItem(SAVED_USERNAME_KEY, username.trim());
      } else {
        localStorage.removeItem(SAVED_USERNAME_KEY);
      }
      navigate('/admin', { replace: true });
    } catch (err) {
      if (err.response?.status === 429) {
        setError('Too many login attempts. Please wait 1 minute and try again.');
      } else {
        setError(err.response?.data?.message || 'Sign in failed. Please check your username and password.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-4 text-ink dark:bg-ink dark:text-paper">
      <div className="w-full max-w-sm">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-1.5 font-mono text-xs text-muted hover:text-ink dark:text-muted-dark dark:hover:text-paper"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Portfolio
        </Link>

        <div className="rounded-lg border border-line bg-surface p-6 dark:border-line-dark dark:bg-ink-surface">
          <div className="mb-6 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-md border border-line bg-paper dark:border-line-dark dark:bg-ink">
              <Lock className="h-4 w-4 text-accent" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold">Admin Sign In</h1>
              <p className="font-mono text-[11px] text-muted">Manage projects & media</p>
            </div>
          </div>

          {error && (
            <div className="mb-4 rounded-md border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="username" className="mb-1.5 block text-xs font-medium">
                Username or Email
              </label>
              <input
                id="username"
                name="username"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Wahyu Cantik"
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm focus:border-accent focus:outline-none dark:border-line-dark dark:bg-ink"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-xs font-medium">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-md border border-line bg-paper py-2 pl-3 pr-10 text-sm focus:border-accent focus:outline-none dark:border-line-dark dark:bg-ink"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-ink dark:hover:text-paper"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-muted dark:text-muted-dark">
              <input
                type="checkbox"
                checked={rememberUsername}
                onChange={(e) => setRememberUsername(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-line accent-accent"
              />
              Remember username on this browser
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
