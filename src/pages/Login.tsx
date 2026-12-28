import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth';
import { Logo } from '../components/Logo';
import { logActivity } from '../lib/activity';
import sidePanelBg from '../images/hal-side-panel.png';

export function LoginPage() {
  const user = useAuth((s) => s.user);
  const login = useAuth((s) => s.login);
  const loading = useAuth((s) => s.loading);
  const error = useAuth((s) => s.error);
  const nav = useNavigate();
  const loc = useLocation();
  const from = (loc.state as { from?: string } | null)?.from ?? '/';

  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');

  if (user) return <Navigate to={from} replace />;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const ok = await login(loginId, password);
    if (ok) {
      const u = useAuth.getState().user;
      if (u) {
        await logActivity({
          type: 'login',
          actorLoginId: u.loginId,
          actorName: u.name,
          actorDepartment: u.department,
          summary: `Signed in as ${u.loginId}`,
        });
      }
      nav(from, { replace: true });
    }
  }

  return (
    <div className="min-h-screen flex items-stretch bg-hal-navy text-white">
      <aside className="relative hidden lg:flex flex-col justify-between w-[42%] px-14 py-14 bg-gradient-to-br from-hal-navy via-hal-navyAlt to-slate-900 border-r border-white/10 overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `url(${sidePanelBg})`,
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center 55%',
            backgroundSize: '70% auto',
            opacity: 0.07,
          }}
        />
        <div className="relative">
          <Logo variant="light" size="lg" />
        </div>
        <div className="relative space-y-6">
          <h1 className="text-3xl font-semibold leading-snug">
            HAL Component File
            <br />&amp; Approval Hub
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed max-w-md">
            Component Records · Departmental Files · Approval &amp; Traceability.
            A dedicated workspace for Design, Manufacturing and Quality teams to
            upload, revise and approve engineering documentation with full
            activity history.
          </p>
          <ul className="space-y-2 text-sm text-slate-300">
            <li className="flex items-center gap-2">
              <Dot /> Independent departmental sections
            </li>
            <li className="flex items-center gap-2">
              <Dot /> Versioned file history &amp; rectifications
            </li>
            <li className="flex items-center gap-2">
              <Dot /> Approval workflow with unique activity IDs
            </li>
          </ul>
        </div>
        <div className="relative text-xs text-slate-500">
          Prototype build · For demonstration only
        </div>
      </aside>

      <main className="flex-1 flex items-center justify-center p-6 lg:p-10 bg-hal-surface text-slate-800">
        <div className="w-full max-w-md card p-8">
          <div className="lg:hidden mb-6">
            <Logo />
          </div>
          <h2 className="text-xl font-semibold text-slate-900">Sign in</h2>
          <p className="mt-1 text-sm text-slate-500">
            Use your departmental Login ID and password.
          </p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label className="label">Login ID</label>
              <input
                className="input mt-1"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                autoComplete="username"
                autoFocus
                required
              />
            </div>
            <div>
              <label className="label">Password</label>
              <input
                className="input mt-1"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            {error && (
              <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn-primary w-full"
              disabled={loading}
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-hal-border">
            <p className="label mb-2">Prototype credentials</p>
            <div className="space-y-1.5 text-xs text-slate-600 font-mono">
              <div>design / design123</div>
              <div>manufacturing / mfg123</div>
              <div>quality / quality123</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function Dot() {
  return <span className="inline-block h-1.5 w-1.5 rounded-full bg-hal-primary" />;
}
