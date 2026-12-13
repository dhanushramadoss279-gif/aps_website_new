import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Images, Inbox, Loader2, Package, Wrench } from 'lucide-react';
import { api } from '../lib/api';
import { PageTitle, STATUSES, StatusBadge, STATUS_STYLES, useAdmin } from './AdminApp';

interface Stats {
  enquiries: { total: number; last7: number; byStatus: Record<string, number>; bySource: Record<string, number> };
  projects: number;
  products: number;
  services: number;
  recent: { _id: string; name: string; mobile: string; service: string; status: string; source: string; createdAt: string }[];
}

export default function Dashboard() {
  const { onAuthError } = useAdmin();
  const [s, setS] = useState<Stats | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    api<Stats>('/api/admin/stats').then(setS, (e) => {
      onAuthError(e);
      setErr(e.message);
    });
  }, [onAuthError]);

  if (err) return <p className="rounded-xl bg-red-50 p-4 text-red-700">{err}</p>;
  if (!s) return <Loader2 className="mx-auto mt-20 h-8 w-8 animate-spin text-sky" />;
  const max = Math.max(1, ...Object.values(s.enquiries.byStatus));

  const tiles = [
    { label: 'Total enquiries', v: s.enquiries.total, Icon: Inbox, to: '/admin/enquiries' },
    { label: 'Last 7 days', v: s.enquiries.last7, Icon: CalendarDays, to: '/admin/enquiries' },
    { label: 'New (unhandled)', v: s.enquiries.byStatus.New ?? 0, Icon: Inbox, to: '/admin/enquiries?status=New' },
    { label: 'Project photos', v: s.projects, Icon: Images, to: '/admin/projects' },
    { label: 'Product photos', v: s.products, Icon: Package, to: '/admin/projects' },
    { label: 'Services', v: s.services, Icon: Wrench, to: '/admin/services' },
  ];

  return (
    <>
      <PageTitle title="Dashboard" />
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {tiles.map(({ label, v, Icon, to }) => (
          <li key={label}>
            <Link to={to} className="card block p-4 transition hover:border-sky hover:shadow-card">
              <Icon className="h-5 w-5 text-sky" />
              <p className="mt-2 font-display text-2xl font-bold text-navy">{v}</p>
              <p className="text-xs text-ink-muted">{label}</p>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_1.4fr]">
        <section className="card p-5">
          <h2 className="mb-4 text-base font-semibold">Enquiries by status</h2>
          <ul className="space-y-3">
            {STATUSES.map((st) => {
              const n = s.enquiries.byStatus[st] ?? 0;
              return (
                <li key={st}>
                  <Link to={`/admin/enquiries?status=${encodeURIComponent(st)}`} className="block">
                    <div className="mb-1 flex justify-between text-sm"><span>{st}</span><span className="font-semibold">{n}</span></div>
                    <div className="h-2 overflow-hidden rounded-full bg-sky-light">
                      <div className={`h-full rounded-full border ${STATUS_STYLES[st]}`} style={{ width: `${(n / max) * 100}%`, backgroundColor: 'currentColor' }} />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
          <h3 className="mb-2 mt-6 text-sm font-semibold">By source</h3>
          <div className="flex flex-wrap gap-2 text-xs">
            {['contact', 'quote', 'chatbot'].map((k) => (
              <span key={k} className="rounded-full border border-line bg-white px-3 py-1 capitalize">{k === 'contact' ? 'Contact form' : k === 'quote' ? 'Quote form' : 'Chatbot'}: <strong>{s.enquiries.bySource[k] ?? 0}</strong></span>
            ))}
          </div>
        </section>

        <section className="card overflow-hidden">
          <div className="flex items-center justify-between p-5 pb-3">
            <h2 className="text-base font-semibold">Recent enquiries</h2>
            <Link to="/admin/enquiries" className="text-sm font-semibold text-sky-700">View all →</Link>
          </div>
          {s.recent.length === 0 ? (
            <p className="px-5 pb-6 text-sm text-ink-muted">No enquiries yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {s.recent.map((e) => (
                <li key={e._id}>
                  <Link to={`/admin/enquiries?open=${e._id}`} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 hover:bg-sky-light/50">
                    <span>
                      <span className="block text-sm font-semibold text-navy">{e.name}</span>
                      <span className="block text-xs text-ink-muted">{e.service || '—'} · {new Date(e.createdAt).toLocaleString()}</span>
                    </span>
                    <StatusBadge s={e.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
