import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { EyeOff, Loader2, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { CATEGORIES, categoryLabel } from '../data/categories';
import { Modal, PageTitle, useAdmin, useToast } from './AdminApp';

interface Item {
  _id: string;
  title: string;
  category: string;
  kind: 'project' | 'product';
  image: string;
  description: string;
  location: string;
  featured: boolean;
  published: boolean;
  order: number;
}

export default function ProjectsAdmin() {
  const { onAuthError } = useAdmin();
  const toast = useToast();
  const [items, setItems] = useState<Item[] | null>(null);
  const [kind, setKind] = useState('');
  const [cat, setCat] = useState('');
  const [editing, setEditing] = useState<Partial<Item> | null>(null);

  const load = useCallback(() => {
    api<{ items: Item[] }>('/api/admin/projects').then(
      (r) => setItems(r.items),
      (e) => {
        onAuthError(e);
        toast.show(e.message, true);
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onAuthError]);
  useEffect(load, [load]);

  const shown = useMemo(() => (items ?? []).filter((i) => (!kind || i.kind === kind) && (!cat || i.category === cat)), [items, kind, cat]);

  const remove = async (i: Item) => {
    if (!confirm(`Delete "${i.title}"?`)) return;
    try {
      await api(`/api/admin/projects/${i._id}`, { method: 'DELETE' });
      toast.show('Deleted');
      load();
    } catch (e) {
      toast.show((e as Error).message, true);
    }
  };

  return (
    <>
      <PageTitle title="Projects & Gallery">
        <button type="button" className="btn-primary" onClick={() => setEditing({ kind: 'project', published: true, featured: false, order: 0 })}>
          <Plus className="h-4 w-4" /> Add photo
        </button>
      </PageTitle>
      <div className="card mb-4 flex flex-wrap gap-3 p-4">
        <select aria-label="Type" className="field w-auto" value={kind} onChange={(e) => setKind(e.target.value)}>
          <option value="">Projects & products</option>
          <option value="project">Projects only</option>
          <option value="product">Products only</option>
        </select>
        <select aria-label="Category" className="field w-auto" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
        <span className="self-center text-sm text-ink-muted">{shown.length} items</span>
      </div>
      {!items ? (
        <Loader2 className="mx-auto mt-16 h-7 w-7 animate-spin text-sky" />
      ) : (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {shown.map((i) => (
            <li key={i._id} className="card overflow-hidden">
              <div className="relative aspect-[4/3] bg-sky-light">
                <img src={i.image} alt={i.title} loading="lazy" className={`h-full w-full object-cover ${i.published ? '' : 'opacity-40'}`} />
                <div className="absolute left-2 top-2 flex gap-1">
                  {i.featured && <span className="rounded-full bg-amber-400 p-1 text-white" title="Featured"><Star className="h-3 w-3" /></span>}
                  {!i.published && <span className="rounded-full bg-slate-600 p-1 text-white" title="Hidden"><EyeOff className="h-3 w-3" /></span>}
                </div>
              </div>
              <div className="p-3">
                <p className="line-clamp-2 text-sm font-semibold text-navy">{i.title}</p>
                <p className="text-xs text-ink-muted">{categoryLabel(i.category)} · {i.kind}</p>
                <div className="mt-2 flex gap-1">
                  <button type="button" className="btn-ghost min-h-0 px-2 py-1 text-xs" onClick={() => setEditing(i)}><Pencil className="h-3.5 w-3.5" /> Edit</button>
                  <button type="button" className="btn min-h-0 px-2 py-1 text-xs text-red-600 hover:bg-red-50" onClick={() => remove(i)}><Trash2 className="h-3.5 w-3.5" /> Delete</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing && (
        <ProjectForm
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

function ProjectForm({ item, onClose, onSaved }: { item: Partial<Item>; onClose: () => void; onSaved: () => void }) {
  const [v, setV] = useState({
    title: item.title ?? '',
    category: item.category ?? 'gates',
    kind: item.kind ?? 'project',
    description: item.description ?? '',
    location: item.location ?? '',
    featured: !!item.featured,
    published: item.published ?? true,
    order: item.order ?? 0,
  });
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState(item.image ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!item._id && !file) return setError('Please choose a photograph');
    setBusy(true);
    setError('');
    const fd = new FormData();
    Object.entries(v).forEach(([k, val]) => fd.append(k, String(val)));
    if (file) fd.append('image', file);
    try {
      await api(item._id ? `/api/admin/projects/${item._id}` : '/api/admin/projects', { method: item._id ? 'PATCH' : 'POST', body: fd });
      onSaved();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={item._id ? 'Edit photo' : 'Add project / product photo'} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="p-img">Photograph {item._id ? '(leave empty to keep current)' : '*'}</label>
          {preview && <img src={preview} alt="" className="mb-2 h-40 w-full rounded-xl object-cover" />}
          <input
            id="p-img"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="field"
            onChange={(e) => {
              const f = e.target.files?.[0] ?? null;
              setFile(f);
              if (f) setPreview(URL.createObjectURL(f));
            }}
          />
          <p className="mt-1 text-xs text-ink-muted">JPG, PNG or WEBP, up to 5 MB. Landscape photos around 1200px wide work best.</p>
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="p-title">Title *</label>
          <input id="p-title" required minLength={2} maxLength={150} className="field" value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} />
        </div>
        <div>
          <label className="field-label" htmlFor="p-cat">Category</label>
          <select id="p-cat" className="field" value={v.category} onChange={(e) => setV({ ...v, category: e.target.value, kind: e.target.value === 'furniture' ? 'product' : v.kind })}>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="p-kind">Show in</label>
          <select id="p-kind" className="field" value={v.kind} onChange={(e) => setV({ ...v, kind: e.target.value as Item['kind'] })}>
            <option value="project">Our Projects (+ Gallery)</option>
            <option value="product">Product Gallery only</option>
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="p-loc">Project location</label>
          <input id="p-loc" maxLength={150} className="field" value={v.location} onChange={(e) => setV({ ...v, location: e.target.value })} />
        </div>
        <div>
          <label className="field-label" htmlFor="p-order">Display order</label>
          <input id="p-order" type="number" min={0} className="field" value={v.order} onChange={(e) => setV({ ...v, order: Number(e.target.value) })} />
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="p-desc">Project details</label>
          <textarea id="p-desc" rows={3} maxLength={2000} className="field" value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} />
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={v.featured} onChange={(e) => setV({ ...v, featured: e.target.checked })} /> Featured on homepage</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={v.published} onChange={(e) => setV({ ...v, published: e.target.checked })} /> Visible on website</label>
        {error && <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-sm text-red-700 sm:col-span-2">{error}</p>}
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" className="btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" disabled={busy} className="btn-primary">{busy && <Loader2 className="h-4 w-4 animate-spin" />} Save</button>
        </div>
      </form>
    </Modal>
  );
}
