import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { CATEGORIES } from '../data/categories';
import ServiceIcon from '../components/ui/ServiceIcon';
import { Modal, PageTitle, useAdmin, useToast } from './AdminApp';

interface Svc {
  _id: string;
  slug: string;
  title: string;
  shortTitle: string;
  category: string;
  icon: string;
  image: string;
  summary: string;
  description: string;
  features: string[];
  published: boolean;
  order: number;
}
const ICONS = ['gate', 'railing', 'glass', 'laser', 'corten', 'door', 'building', 'furniture', 'sculpture', 'structure', 'interior'];

export default function ServicesAdmin() {
  const { onAuthError } = useAdmin();
  const toast = useToast();
  const [items, setItems] = useState<Svc[] | null>(null);
  const [editing, setEditing] = useState<Partial<Svc> | null>(null);

  const load = useCallback(() => {
    api<{ items: Svc[] }>('/api/admin/services').then(
      (r) => setItems(r.items),
      (e) => {
        onAuthError(e);
        toast.show(e.message, true);
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onAuthError]);
  useEffect(load, [load]);

  const remove = async (s: Svc) => {
    if (!confirm(`Delete the service "${s.title}"?`)) return;
    try {
      await api(`/api/admin/services/${s._id}`, { method: 'DELETE' });
      toast.show('Deleted');
      load();
    } catch (e) {
      toast.show((e as Error).message, true);
    }
  };

  return (
    <>
      <PageTitle title="Services">
        <button type="button" className="btn-primary" onClick={() => setEditing({ published: true, icon: 'building', order: (items?.length ?? 0) + 1, features: [] })}>
          <Plus className="h-4 w-4" /> Add service
        </button>
      </PageTitle>
      {!items ? (
        <Loader2 className="mx-auto mt-16 h-7 w-7 animate-spin text-sky" />
      ) : (
        <ul className="space-y-3">
          {items.map((s) => (
            <li key={s._id} className="card flex flex-wrap items-center gap-4 p-3">
              <img src={s.image} alt="" className="h-16 w-24 rounded-lg object-cover" />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 font-semibold text-navy"><ServiceIcon name={s.icon} className="h-4 w-4 text-sky" /> {s.title} {!s.published && <span className="rounded bg-slate-100 px-1.5 text-xs text-slate-600">hidden</span>}</p>
                <p className="line-clamp-1 text-sm text-ink-muted">{s.summary}</p>
                <p className="text-xs text-ink-muted">/services/{s.slug} · order {s.order}</p>
              </div>
              <div className="flex gap-1">
                <button type="button" className="btn-ghost py-1.5 text-xs" onClick={() => setEditing(s)}><Pencil className="h-3.5 w-3.5" /> Edit</button>
                <button type="button" className="btn py-1.5 text-xs text-red-600 hover:bg-red-50" onClick={() => remove(s)}><Trash2 className="h-3.5 w-3.5" /> Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing && (
        <ServiceForm
          item={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            toast.show('Saved');
            load();
          }}
        />
      )}
      {toast.el}
    </>
  );
}

function ServiceForm({ item, onClose, onSaved }: { item: Partial<Svc>; onClose: () => void; onSaved: () => void }) {
  const [v, setV] = useState({
    title: item.title ?? '',
    slug: item.slug ?? '',
    shortTitle: item.shortTitle ?? '',
    category: item.category ?? '',
    icon: item.icon ?? 'building',
    summary: item.summary ?? '',
    description: item.description ?? '',
    features: (item.features ?? []).join('\n'),
    published: item.published ?? true,
    order: item.order ?? 0,
  });
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const fd = new FormData();
    Object.entries(v).forEach(([k, val]) => fd.append(k, String(val)));
    if (file) fd.append('image', file);
    try {
      await api(item._id ? `/api/admin/services/${item._id}` : '/api/admin/services', { method: item._id ? 'PATCH' : 'POST', body: fd });
      onSaved();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={item._id ? 'Edit service' : 'Add service'} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="s-title">Title *</label>
          <input
            id="s-title"
            required
            className="field"
            value={v.title}
            onChange={(e) => setV({ ...v, title: e.target.value, slug: item._id ? v.slug : e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') })}
          />
        </div>
        <div>
          <label className="field-label" htmlFor="s-slug">URL slug *</label>
          <input id="s-slug" required pattern="[a-z0-9-]{2,80}" className="field" value={v.slug} onChange={set('slug')} />
        </div>
        <div>
          <label className="field-label" htmlFor="s-short">Short title</label>
          <input id="s-short" maxLength={60} className="field" value={v.shortTitle} onChange={set('shortTitle')} />
        </div>
        <div>
          <label className="field-label" htmlFor="s-cat">Gallery category (related projects)</label>
          <select id="s-cat" className="field" value={v.category} onChange={set('category')}>
            <option value="">None</option>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="s-icon">Icon</label>
          <select id="s-icon" className="field" value={v.icon} onChange={set('icon')}>
            {ICONS.map((i) => <option key={i}>{i}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="s-sum">Short description (cards)</label>
          <textarea id="s-sum" rows={2} maxLength={300} className="field" value={v.summary} onChange={set('summary')} />
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="s-desc">Full description</label>
          <textarea id="s-desc" rows={5} maxLength={4000} className="field" value={v.description} onChange={set('description')} />
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="s-feat">Key features (one per line)</label>
          <textarea id="s-feat" rows={4} className="field" value={v.features} onChange={set('features')} />
        </div>
        <div>
          <label className="field-label" htmlFor="s-img">Card image {item._id && '(optional)'}</label>
          {item.image && !file && <img src={item.image} alt="" className="mb-2 h-20 w-32 rounded-lg object-cover" />}
          <input id="s-img" type="file" accept="image/jpeg,image/png,image/webp" className="field" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </div>
        <div>
          <label className="field-label" htmlFor="s-order">Display order</label>
          <input id="s-order" type="number" min={0} className="field" value={v.order} onChange={(e) => setV({ ...v, order: Number(e.target.value) })} />
          <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={v.published} onChange={(e) => setV({ ...v, published: e.target.checked })} /> Visible on website</label>
        </div>
        {error && <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-sm text-red-700 sm:col-span-2">{error}</p>}
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" className="btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" disabled={busy} className="btn-primary">{busy && <Loader2 className="h-4 w-4 animate-spin" />} Save</button>
        </div>
      </form>
    </Modal>
  );
}
