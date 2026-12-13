import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PageHero({ title, sub, image, crumb }: { title: string; sub?: string; image?: string; crumb: string }) {
  return (
    <section className="sky-band relative overflow-hidden border-b border-line">
      {image && (
        <img
          src={image}
          alt=""
          aria-hidden="true"
          className="fade-left absolute inset-y-0 right-0 hidden h-full w-1/2 object-cover opacity-90 md:block"
        />
      )}
      <div className="container-site relative py-10 sm:py-14">
        <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1 text-xs text-ink-muted">
          <Link to="/" className="hover:text-sky-700">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-navy">{crumb}</span>
        </nav>
        <h1 className="max-w-xl text-3xl font-bold leading-tight sm:text-4xl">{title}</h1>
        {sub && <p className="mt-3 max-w-lg text-sm text-ink-muted sm:text-base">{sub}</p>}
      </div>
    </section>
  );
}
