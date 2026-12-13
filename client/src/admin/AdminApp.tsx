import { createContext, useCallback, useContext, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { FolderKanban, Images, LayoutDashboard, Loader2, LogOut, Menu, MessageSquareText, Settings, Wrench, X } from 'lucide-react';
import { api, ApiError } from '../lib/api';
import Dashboard from './Dashboard';
import Enquiries from './Enquiries';
import ProjectsAdmin from './ProjectsAdmin';
import ServicesAdmin from './ServicesAdmin';
import SettingsAdmin from './SettingsAdmin';

interface Me {
  email: string;
  name: string;
}
interface AuthCtx {
  me: Me | null;
  logout: () => Promise<void>;
  onAuthError: (e: unknown) => void;
}
const Ctx = createContext<AuthCtx>({ me: null, logout: async () => {}, onAuthError: () => {} });
export const useAdmin = () => useContext(Ctx);

export default function AdminApp() {
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Admin | APS Fabrication';
    let m = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!m) {
      m = document.createElement('meta');
      m.name = 'robots';
      document.head.appendChild(m);
    }
    m.content = 'noindex,nofollow';
    api<{ admin: Me | null }>('/api/auth/session').then((r) => setMe(r.admin), () => setMe(null));
    return () => m?.remove();
  }, []);

  const logout = useCallback(async () => {
    await api('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setMe(null);
    navigate('/admin/login');
  }, [navigate]);

  const onAuthError = useCallback(
    (e: unknown) => {
      if (e instanceof ApiError && e.status === 401) {
        setMe(null);
        navigate('/admin/login');
      }
    },
    [navigate],
  );

  if (me === undefined)
    return (
      <div className="flex min-h-screen items-center justify-center bg-sky-light">
        <Loader2 className="h-8 w-8 animate-spin text-sky" />
      </div>
    );

  return (
    <Ctx.Provider value={{ me, logout, onAuthError }}>
      <Routes>
        <Route path="login" element={me ? <Navigate to="/admin" replace /> : <Login onLogin={setMe} />} />
        <Route
          path="*"
          element={
            me ? (
              <Shell>
                <Routes>
                  <Route index element={<Dashboard />} />
                  <Route path="enquiries" element={<Enquiries />} />
                  <Route path="projects" element={<ProjectsAdmin />} />
                  <Route path="services" element={<ServicesAdmin />} />
                  <Route path="settings" element={<SettingsAdmin />} />
                  <Route path="*" element={<Navigate to="/admin" replace />} />
                </Routes>
              </Shell>
            ) : (
              <Navigate to="/admin/login" replace />
            )
          }
        />
      </Routes>
    </Ctx.Provider>
  );
}

function Login({ onLogin }: { onLogin: (m: Me) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      onLogin(await api<Me>('/api/auth/login', { method: 'POST', json: { email, password } }));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-sky-light via-white to-sky-soft p-4">
      <form onSubmit={submit} className="card w-full max-w-sm p-7 shadow-lift">
        <img src="/images/aps-logo.png" alt="APS Fabrication" className="mx-auto h-20 w-auto" />
        <h1 className="mt-4 text-center text-xl font-bold">Admin Login</h1>
        <label htmlFor="adm-email" className="field-label mt-6">Email</label>
        <input id="adm-email" type="email" required autoComplete="username" className="field" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor="adm-pass" className="field-label mt-4">Password</label>
        <input id="adm-pass" type="password" required autoComplete="current-password" className="field" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-2.5 text-sm text-red-700">{error}</p>}
        <button type="submit" disabled={busy} className="btn-primary mt-6 w-full">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} Sign in
        </button>
        <Link to="/" className="mt-4 block text-center text-xs text-ink-muted hover:text-sky-700">← Back to website</Link>
      </form>
    </div>
  );
}

const NAV = [
  { to: '/admin', label: 'Dashboard', Icon: LayoutDashboard, end: true },
  { to: '/admin/enquiries', label: 'Enquiries', Icon: MessageSquareText },
  { to: '/admin/projects', label: 'Projects & Gallery', Icon: Images },
  { to: '/admin/services', label: 'Services', Icon: Wrench },
  { to: '/admin/settings', label: 'Settings', Icon: Settings },
];

function Shell({ children }: { children: ReactNode }) {
  const { me, logout } = useAdmin();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  const side = (
    <nav className="flex h-full flex-col bg-navy p-4 text-white" aria-label="Admin">
      <div className="mb-6 rounded-xl bg-white p-2.5">
        <img src="/images/aps-logo-horizontal.png" alt="APS Fabrication" className="h-9 w-auto" />
      </div>
      <ul className="space-y-1">
        {NAV.map(({ to, label, Icon, end }) => (
          <li key={to}>
            <NavLink to={to} end={end} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${isActive ? 'bg-sky text-white' : 'text-white/80 hover:bg-white/10'}`}>
              <Icon className="h-[18px] w-[18px]" /> {label}
            </NavLink>
          </li>
        ))}
      </ul>
      <div className="mt-auto space-y-2 border-t border-white/10 pt-4 text-xs">
        <p className="truncate text-white/70">{me?.email}</p>
        <a href="/" target="_blank" rel="noopener" className="flex items-center gap-2 text-white/80 hover:text-white"><FolderKanban className="h-4 w-4" /> View website</a>
        <button type="button" onClick={logout} className="flex items-center gap-2 text-white/80 hover:text-white"><LogOut className="h-4 w-4" /> Log out</button>
      </div>
    </nav>
  );
  return (
    <div className="min-h-screen bg-[#F4F9FD] lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="sticky top-0 hidden h-screen lg:block">{side}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy/40" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-64">{side}</div>
        </div>
      )}
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-white/90 px-4 backdrop-blur lg:hidden">
          <button type="button" onClick={() => setOpen(true)} className="rounded-lg p-2 text-navy" aria-label="Open admin menu"><Menu className="h-5 w-5" /></button>
          <span className="font-display font-semibold text-navy">APS Admin</span>
        </header>
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

/* ---------- shared admin bits ---------- */
export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-bold">{title}</h1>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

export const STATUS_STYLES: Record<string, string> = {
  New: 'bg-sky-light text-sky-700 border-sky/40',
  Contacted: 'bg-amber-50 text-amber-700 border-amber-200',
  'Quotation Sent': 'bg-violet-50 text-violet-700 border-violet-200',
  'In Progress': 'bg-blue-50 text-blue-700 border-blue-200',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
};
export const STATUSES = Object.keys(STATUS_STYLES);

export function StatusBadge({ s }: { s: string }) {
  return <span className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[s] ?? ''}`}>{s}</span>;
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', k);
      document.body.style.overflow = '';
    };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-navy/50 sm:items-center sm:p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-lift sm:max-w-2xl sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white px-5 py-3.5">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button type="button" onClick={onClose} className="rounded-full p-1.5 hover:bg-sky-light" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function useToast() {
  const [toast, setToast] = useState<{ msg: string; err?: boolean } | null>(null);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);
  const el = toast ? (
    <div role="status" className={`fixed bottom-5 right-5 z-[90] rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lift ${toast.err ? 'bg-red-600' : 'bg-emerald-600'}`}>{toast.msg}</div>
  ) : null;
  return { show: (msg: string, err = false) => setToast({ msg, err }), el };
}
