import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, Loader2, Mail, Phone, Search, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { whatsappLink } from '../lib/whatsapp';
import { WhatsAppIcon } from '../components/layout/WhatsAppButton';
import { Modal, PageTitle, STATUSES, StatusBadge, useAdmin, useToast } from './AdminApp';

export interface Enquiry {
  _id: string;
  name: string;
  mobile: string;
  email: string;
  service: string;
  location: string;
  message: string;
  propertyType: string;
  budget: string;
  timeline: string;
  source: 'contact' | 'quote' | 'chatbot';
  language: 'en' | 'ta';
  status: string;
  notes: string;
  attachments: { originalName: string; size: number }[];
  statusHistory: { status: string; at: string; by?: string }[];
  createdAt: string;
}
interface Page {
  items: Enquiry[];
  total: number;
  page: number;
  pages: number;
}

const SOURCE_LABEL = { contact: 'Contact form', quote: 'Quote form', chatbot: 'Chatbot' } as const;

export default function Enquiries() {
  const { onAuthError } = useAdmin();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const status = params.get('status') ?? '';
  const source = params.get('source') ?? '';
  const q = params.get('q') ?? '';
  const page = Number(params.get('page') ?? 1);
  const openId = params.get('open');
  const [data, setData] = useState<Page | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(q);

  const qs = new URLSearchParams(Object.entries({ status, source, q }).filter(([, v]) => v)).toString();

  const load = useCallback(() => {
    setLoading(true);
    api<Page>(`/api/admin/enquiries?${qs}&page=${page}&limit=20`)
      .then(setData, (e) => {
        onAuthError(e);
        toast.show(e.message, true);
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qs, page, onAuthError]);
  useEffect(load, [load]);

  const setParam = (k: string, v: string) => {
    const p = new URLSearchParams(params);
    if (v) p.set(k, v);
    else p.delete(k);
    if (k !== 'page' && k !== 'open') p.delete('page');
    setParams(p, { replace: true });
  };

  return (
    <>
      <PageTitle title="Customer Enquiries">
        <a href={`/api/admin/enquiries/export.csv?${qs}`} className="btn-outline" download>
          <Download className="h-4 w-4" /> Export CSV
        </a>
      </PageTitle>

      <div className="card mb-4 flex flex-wrap items-end gap-3 p-4">
        <form
          className="relative min-w-[220px] flex-1"
          onSubmit={(e) => {
            e.preventDefault();
            setParam('q', search.trim());
          }}
        >
          <label htmlFor="enq-search" className="field-label">Search</label>
          <Search className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 text-ink-muted" />
          <input id="enq-search" className="field pl-9" placeholder="Name, mobile, email, service, location" value={search} onChange={(e) => setSearch(e.target.value)} />
        </form>
        <div>
          <label htmlFor="enq-status" className="field-label">Status</label>
          <select id="enq-status" className="field" value={status} onChange={(e) => setParam('status', e.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="enq-source" className="field-label">Source</label>
          <select id="enq-source" className="field" value={source} onChange={(e) => setParam('source', e.target.value)}>
            <option value="">All sources</option>
            {Object.entries(SOURCE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </div>

      <div className="card overflow-hidden">
        {loading && !data ? (
          <Loader2 className="mx-auto my-16 h-7 w-7 animate-spin text-sky" />
        ) : data && data.items.length === 0 ? (
          <p className="p-10 text-center text-sm text-ink-muted">No enquiries found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-sky-light/60 text-xs uppercase tracking-wide text-ink-muted">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Service</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data?.items.map((e) => (
                  <tr key={e._id} className="cursor-pointer hover:bg-sky-light/40" onClick={() => setParam('open', e._id)}>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-ink-muted">{new Date(e.createdAt).toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <button type="button" className="text-left font-semibold text-navy hover:text-sky-700" onClick={() => setParam('open', e._id)}>{e.name}</button>
                      <span className="block text-xs text-ink-muted">{e.mobile}</span>
                    </td>
                    <td className="px-4 py-3">{e.service || '—'}</td>
                    <td className="px-4 py-3">{e.location || '—'}</td>
                    <td className="px-4 py-3 text-xs">{SOURCE_LABEL[e.source]}{e.language === 'ta' ? ' · தமிழ்' : ''}</td>
                    <td className="px-4 py-3"><StatusBadge s={e.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data && data.pages > 1 && (
          <div className="flex items-center justify-between border-t border-line px-4 py-3 text-sm">
            <span className="text-ink-muted">{data.total} enquiries · page {data.page} of {data.pages}</span>
            <div className="flex gap-2">
              <button type="button" className="btn-outline py-1.5" disabled={page <= 1} onClick={() => setParam('page', String(page - 1))}>Previous</button>
              <button type="button" className="btn-outline py-1.5" disabled={page >= data.pages} onClick={() => setParam('page', String(page + 1))}>Next</button>
            </div>
          </div>
        )}
      </div>

      {openId && <EnquiryDetail id={openId} onClose={() => setParam('open', '')} onChanged={load} toast={toast.show} />}
      {toast.el}
    </>
  );
}

function EnquiryDetail({ id, onClose, onChanged, toast }: { id: string; onClose: () => void; onChanged: () => void; toast: (m: string, err?: boolean) => void }) {
  const { onAuthError } = useAdmin();
  const [e, setE] = useState<Enquiry | null>(null);
  const [status, setStatus] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<Enquiry>(`/api/admin/enquiries/${id}`).then(
      (x) => {
        setE(x);
        setStatus(x.status);
        setNotes(x.notes ?? '');
      },
      (err) => {
        onAuthError(err);
        toast(err.message, true);
        onClose();
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const save = async () => {
    setBusy(true);
    try {
      const x = await api<Enquiry>(`/api/admin/enquiries/${id}`, { method: 'PATCH', json: { status, notes } });
      setE(x);
      toast('Enquiry updated');
      onChanged();
    } catch (err) {
      onAuthError(err);
      toast((err as Error).message, true);
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    if (!confirm('Delete this enquiry permanently?')) return;
    try {
      await api(`/api/admin/enquiries/${id}`, { method: 'DELETE' });
      toast('Enquiry deleted');
      onChanged();
      onClose();
    } catch (err) {
      toast((err as Error).message, true);
    }
  };

  const row = (label: string, v?: string) =>
    v ? (
      <div className="grid grid-cols-[120px_1fr] gap-2 py-1.5 text-sm">
        <dt className="text-ink-muted">{label}</dt>
        <dd className="whitespace-pre-line break-words font-medium text-navy">{v}</dd>
      </div>
    ) : null;

  return (
    <Modal title={e ? `Enquiry from ${e.name}` : 'Enquiry'} onClose={onClose}>
      {!e ? (
        <Loader2 className="mx-auto my-10 h-7 w-7 animate-spin text-sky" />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <a href={`tel:${e.mobile}`} className="btn-outline py-1.5 text-xs"><Phone className="h-3.5 w-3.5" /> Call</a>
            <a href={whatsappLink(e.mobile, `Hello ${e.name}, this is APS Fabrication regarding your enquiry${e.service ? ` for ${e.service}` : ''}.`)} target="_blank" rel="noopener noreferrer" className="btn-outline py-1.5 text-xs"><WhatsAppIcon className="h-3.5 w-3.5 text-[#25D366]" /> WhatsApp</a>
            {e.email && <a href={`mailto:${e.email}`} className="btn-outline py-1.5 text-xs"><Mail className="h-3.5 w-3.5" /> Email</a>}
          </div>
          <dl className="divide-y divide-line rounded-xl border border-line px-4">
            {row('Reference', e._id.slice(-6).toUpperCase())}
            {row('Received', new Date(e.createdAt).toLocaleString())}
            {row('Mobile', e.mobile)}
            {row('Email', e.email)}
            {row('Service', e.service)}
            {row('Location', e.location)}
            {row('Property type', e.propertyType)}
            {row('Timeline', e.timeline)}
            {row('Budget', e.budget)}
            {row('Message', e.message)}
            {row('Source', `${SOURCE_LABEL[e.source]}${e.language === 'ta' ? ' (Tamil)' : ''}`)}
          </dl>
          {e.attachments?.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-semibold">Reference images</h3>
              <div className="flex flex-wrap gap-3">
                {e.attachments.map((a, i) => (
                  <a key={i} href={`/api/admin/enquiries/${e._id}/attachments/${i}`} target="_blank" rel="noopener noreferrer" className="block h-24 w-24 overflow-hidden rounded-xl border border-line">
                    <img src={`/api/admin/enquiries/${e._id}/attachments/${i}`} alt={a.originalName} className="h-full w-full object-cover" />
                  </a>
                ))}
              </div>
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
            <div>
              <label htmlFor="enq-st" className="field-label">Status</label>
              <select id="enq-st" className="field" value={status} onChange={(x) => setStatus(x.target.value)}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="enq-notes" className="field-label">Internal notes</label>
              <textarea id="enq-notes" className="field" rows={3} maxLength={3000} value={notes} onChange={(x) => setNotes(x.target.value)} />
            </div>
          </div>
          {e.statusHistory?.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-semibold">History</h3>
              <ol className="space-y-1 text-xs text-ink-muted">
                {e.statusHistory.map((h, i) => (
                  <li key={i}><StatusBadge s={h.status} /> {new Date(h.at).toLocaleString()} {h.by ? `· ${h.by}` : ''}</li>
                ))}
              </ol>
            </div>
          )}
          <div className="flex flex-wrap justify-between gap-2 border-t border-line pt-4">
            <button type="button" onClick={remove} className="btn text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /> Delete</button>
            <button type="button" onClick={save} disabled={busy} className="btn-primary">{busy && <Loader2 className="h-4 w-4 animate-spin" />} Save changes</button>
          </div>
        </div>
      )}
    </Modal>
  );
}
