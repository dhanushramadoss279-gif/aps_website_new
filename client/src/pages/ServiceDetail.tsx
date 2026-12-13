import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import PageHero from '../components/ui/PageHero';
import ProjectGrid from '../components/ui/ProjectGrid';
import EnquiryForm from '../components/ui/EnquiryForm';
import { useSite } from '../context/SiteContext';
import { useSeo } from '../lib/useSeo';
import NotFound from './NotFound';

export default function ServiceDetail() {
  const { slug } = useParams();
  const { services, projects } = useSite();
  const s = services.find((x) => x.slug === slug);
  useSeo(s?.title ?? 'Service', s?.summary);
  if (!s) return <NotFound />;
  const related = projects.filter((p) => p.category === s.category);

  return (
    <>
      <PageHero crumb={s.title} title={s.title} sub={s.summary} image={s.image} />
      <section className="py-12 sm:py-14">
        <div className="container-site grid gap-10 lg:grid-cols-[1fr_380px]">
          <div>
            <img src={s.image} alt={s.title} className="aspect-[2/1] w-full rounded-2xl object-cover shadow-card md:hidden" />
            <h2 className="h-section mt-6 md:mt-0">About this service</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-ink">{s.description}</p>
            {s.features && s.features.length > 0 && (
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {s.features.map((f) => (
                  <li key={f} className="flex gap-2.5 rounded-xl border border-line bg-sky-light/50 p-3 text-sm font-medium text-navy">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-sky-700" /> {f}
                  </li>
                ))}
              </ul>
            )}
            {related.length > 0 && (
              <>
                <h2 className="h-section mt-12">Related projects</h2>
                <p className="mb-5 mt-2 text-sm text-ink-muted">Click any photo to view it larger.</p>
                <ProjectGrid items={related} showFilter={false} columns="grid-cols-2 md:grid-cols-3" />
              </>
            )}
          </div>
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="card p-5 shadow-card sm:p-6">
              <h2 className="text-xl font-bold">Enquire about {s.shortTitle || s.title}</h2>
              <p className="mb-4 mt-1 text-sm text-ink-muted">Share your requirement and we'll get back to you.</p>
              <EnquiryForm variant="compact" defaultService={s.title} />
            </div>
            <div className="card mt-5 p-5">
              <h3 className="mb-3 text-sm font-semibold">Other services</h3>
              <ul className="space-y-1.5 text-sm">
                {services.filter((x) => x.slug !== s.slug).map((x) => (
                  <li key={x.slug}>
                    <Link to={`/services/${x.slug}`} className="flex items-center justify-between rounded-lg px-2 py-1.5 text-ink hover:bg-sky-light hover:text-sky-700">
                      {x.title} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
