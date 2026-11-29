import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  getAuthToken,
  isForceDemoMode,
  loginWithPassword,
  setAuthToken,
  setForceDemoMode,
} from '../lib/apiClient';

interface LayoutProps {
  children: React.ReactNode;
  usedDemo?: boolean;
  onSessionChange?: () => void;
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
    isActive
      ? 'bg-amber-400/15 text-amber-300 border border-amber-400/30'
      : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
  }`;

export function Layout({ children, usedDemo = false, onSessionChange }: LayoutProps) {
  const [token, setTokenState] = useState<string | null>(() => getAuthToken());
  const [demoMode, setDemoModeState] = useState<boolean>(() => isForceDemoMode());
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const effectiveDemo = demoMode || usedDemo;

  const handleToggleDemo = () => {
    const next = !demoMode;
    setForceDemoMode(next);
    setDemoModeState(next);
    onSessionChange?.();
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const res = await loginWithPassword(email, password);
      setTokenState(res.accessToken);
      setDemoModeState(isForceDemoMode());
      setPassword('');
      onSessionChange?.();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = () => {
    setAuthToken(null);
    setTokenState(null);
    onSessionChange?.();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400 text-slate-950 font-black text-sm">
                SWF
              </span>
              <div>
                <div className="text-base font-bold tracking-tight text-white">SWF Crypt</div>
                <div className="text-[11px] text-slate-400">Flash Preservation & Autopsy</div>
              </div>
            </Link>

            <nav className="flex flex-wrap items-center gap-1.5" aria-label="Primary Navigation">
              <NavLink to="/" end className={navLinkClass}>
                Gallery
              </NavLink>
              <NavLink to="/upload" className={navLinkClass}>
                Upload
              </NavLink>
              <NavLink to="/review" className={navLinkClass}>
                Review Queue
              </NavLink>
              <NavLink to="/admin" className={navLinkClass}>
                Admin
              </NavLink>
            </nav>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                effectiveDemo
                  ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                  : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
              }`}
            >
              {effectiveDemo ? 'Static Demo / Fallback' : 'Live API Mode'}
            </span>

            <button
              type="button"
              onClick={handleToggleDemo}
              className="px-2.5 py-1 rounded-lg text-xs font-medium border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
            >
              {demoMode ? 'Use Live API' : 'Force Demo Mode'}
            </button>

            {token ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-emerald-300 bg-emerald-950/60 border border-emerald-800/60 px-2.5 py-1 rounded-lg">
                  Token Active
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-2.5 py-1 rounded-lg text-xs font-medium border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <form onSubmit={handleLogin} className="flex items-center gap-1.5">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  aria-label="Account email"
                  className="w-36 px-2 py-1 text-xs rounded-lg bg-slate-950 border border-slate-700 text-slate-100 placeholder:text-slate-500"
                />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  aria-label="Account password"
                  className="w-28 px-2 py-1 text-xs rounded-lg bg-slate-950 border border-slate-700 text-slate-100 placeholder:text-slate-500"
                />
                <button
                  type="submit"
                  disabled={authBusy}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-400 text-slate-950 hover:bg-amber-300 disabled:opacity-50 cursor-pointer"
                >
                  {authBusy ? '...' : 'Sign In'}
                </button>
              </form>
            )}
          </div>
        </div>
        {authError && (
          <div className="bg-rose-950/80 border-t border-rose-800 px-4 py-1.5 text-xs text-rose-200 text-center">
            {authError}
          </div>
        )}
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">{children}</main>

      <footer className="border-t border-slate-900 py-4 px-4 text-center text-xs text-slate-500">
        SWF Crypt — .NET 10 + React + Ruffle Preservation Workbench
      </footer>
    </div>
  );
}
