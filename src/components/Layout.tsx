import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth';
import { Logo } from './Logo';
import sidePanelBg from '../images/hal-side-panel.png';

const NAV_ITEMS = [
  { to: '/', label: 'Components', icon: ComponentIcon },
  { to: '/activity', label: 'Activity Log', icon: ActivityIcon },
];

export function Layout() {
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  if (!user) return null;

  return (
    <div className="min-h-screen flex bg-hal-surface">
      {/* Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 w-64 bg-hal-navy text-slate-100 flex flex-col
          overflow-hidden transition-transform duration-200 lg:translate-x-0
          ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `url(${sidePanelBg})`,
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center 60%',
            backgroundSize: '85% auto',
            opacity: 0.08,
          }}
        />
        <div className="relative px-5 py-5 border-b border-white/10">
          <Logo variant="light" />
        </div>
        <nav className="relative flex-1 px-2 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition
                   ${
                     isActive
                       ? 'bg-white/10 text-white'
                       : 'text-slate-300 hover:text-white hover:bg-white/5'
                   }`
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
        <div className="relative p-4 border-t border-white/10 text-xs text-slate-400 bg-hal-navy/60 backdrop-blur-sm">
          <div className="font-medium text-slate-200">{user.name}</div>
          <div>
            {user.department} · {user.role}
          </div>
          <div className="truncate">@{user.loginId}</div>
          <button
            type="button"
            className="mt-3 w-full rounded-md bg-white/10 hover:bg-white/20 text-slate-100 text-xs py-1.5 font-medium"
            onClick={() => {
              logout();
              nav('/login', { replace: true });
            }}
          >
            Sign out
          </button>
        </div>
      </aside>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden no-print"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        <header className="no-print sticky top-0 z-20 bg-white border-b border-hal-border">
          <div className="h-16 flex items-center gap-3 px-4 lg:px-8">
            <button
              type="button"
              aria-label="Open navigation"
              className="lg:hidden btn-ghost -ml-2"
              onClick={() => setOpen(true)}
            >
              <MenuIcon className="h-5 w-5" />
            </button>
            <div className="lg:hidden">
              <Link to="/" className="flex items-center">
                <Logo size="sm" />
              </Link>
            </div>
            <div className="flex-1" />
            <Breadcrumbs pathname={pathname} />
            <div className="hidden sm:flex items-center gap-2 pl-4 border-l border-hal-border ml-2">
              <div className="h-8 w-8 rounded-full bg-hal-primary/10 text-hal-primary flex items-center justify-center text-xs font-semibold">
                {user.name
                  .split(' ')
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join('')}
              </div>
              <div className="text-xs leading-tight">
                <div className="font-medium text-slate-800">{user.name}</div>
                <div className="text-slate-500">{user.department}</div>
              </div>
            </div>
          </div>
        </header>

        {/* print header */}
        <div className="print-only px-6 pt-4 pb-3 border-b border-slate-300">
          <div className="flex items-center justify-between">
            <Logo />
            <div className="text-right text-xs text-slate-600">
              HAL Component File &amp; Approval Hub
              <br />
              Printed {new Date().toLocaleString()}
            </div>
          </div>
        </div>

        <main className="flex-1 px-4 lg:px-8 py-6 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function Breadcrumbs({ pathname }: { pathname: string }) {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length === 0) return null;
  return (
    <nav className="hidden md:flex items-center gap-1 text-xs text-slate-500">
      <Link to="/" className="hover:text-slate-800">
        Dashboard
      </Link>
      {parts.map((p, i) => (
        <span key={i} className="flex items-center gap-1">
          <span>/</span>
          <span className="capitalize text-slate-700 truncate max-w-[180px]">
            {p.length > 18 ? p.slice(0, 16) + '…' : p}
          </span>
        </span>
      ))}
    </nav>
  );
}

function MenuIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
    </svg>
  );
}
function ComponentIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  );
}
function ActivityIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d="M3 12h4l2-6 4 12 2-6h6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
