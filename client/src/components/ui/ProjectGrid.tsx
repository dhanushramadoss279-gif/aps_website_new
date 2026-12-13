import { useMemo, useState } from 'react';
import { Expand } from 'lucide-react';
import { CATEGORIES, categoryLabel } from '../../data/categories';
import type { ProjectItem } from '../../context/SiteContext';
import Lightbox from './Lightbox';

export function CategoryFilter({ categories, value, onChange, className = '' }: { categories: string[]; value: string; onChange: (v: string) => void; className?: string }) {
  return (
    <div role="toolbar" aria-label="Filter by category" className={`no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 ${className}`}>
      {['all', ...categories].map((c) => (
        <button key={c} type="button" onClick={() => onChange(c)} aria-pressed={value === c} className={`shrink-0 ${value === c ? 'chip-on' : 'chip-off'}`}>
          {c === 'all' ? 'All' : categoryLabel(c)}
        </button>
      ))}
    </div>
  );
}

export default function ProjectGrid({
  items,
  category,
  onCategory,
  limit,
  showFilter = true,
  columns = 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
}: {
  items: ProjectItem[];
  category?: string;
  onCategory?: (c: string) => void;
  limit?: number;
  showFilter?: boolean;
  columns?: string;
}) {
  const [localCat, setLocalCat] = useState('all');
  const cat = category ?? localCat;
  const setCat = onCategory ?? setLocalCat;
  const [open, setOpen] = useState<number | null>(null);

  const cats = useMemo(() => {
    const present = new Set(items.map((i) => i.category));
    const known = CATEGORIES.map((c) => c.id).filter((c) => present.has(c));
    return [...known, ...[...present].filter((c) => !known.includes(c))];
  }, [items]);
  const filtered = useMemo(() => {
    const f = cat === 'all' ? items : items.filter((i) => i.category === cat);
    return limit ? f.slice(0, limit) : f;
  }, [items, cat, limit]);

  return (
    <div>
      {showFilter && <CategoryFilter categories={cats} value={cat} onChange={setCat} className="mb-5" />}
      <ul className={`grid gap-3 sm:gap-4 ${columns}`}>
        {filtered.map((p, i) => (
          <li key={p._id ?? p.id ?? p.image}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              className="group relative block aspect-[4/3] w-full overflow-hidden rounded-xl border border-line bg-sky-light text-left shadow-soft transition hover:shadow-lift"
              aria-label={`View ${p.title}`}
            >
              <img src={p.image} alt={p.title} loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.06]" />
              <span className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/10 to-transparent opacity-90 transition group-hover:opacity-100" />
              <span className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-navy opacity-0 transition group-hover:opacity-100">
                <Expand className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="absolute inset-x-0 bottom-0 p-2.5 sm:p-3">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-sky-soft sm:text-[11px]">{categoryLabel(p.category)}</span>
                <span className="line-clamp-2 block text-xs font-semibold leading-snug text-white sm:text-sm">{p.title}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {filtered.length === 0 && <p className="py-10 text-center text-ink-muted">No items in this category yet.</p>}
      {open !== null && <Lightbox items={filtered} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </div>
  );
}
