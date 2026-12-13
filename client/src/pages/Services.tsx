import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import PageHero from '../components/ui/PageHero';
import ServiceIcon from '../components/ui/ServiceIcon';
import { useSite } from '../context/SiteContext';
import { useSeo } from '../lib/useSeo';

export default function Services() {
  const { services } = useSite();
  useSeo('Services', 'Main & automatic gates, MS & stainless steel railings, glass railings, laser cutting, corten steel, metal doors, custom furniture, sculptures and more.');
  return (
    <>
      <PageHero crumb="Services" title="Comprehensive Fabrication Solutions" sub="From gates and railings to laser-cut art and designer furniture – custom-made to your requirements." image="/images/ss-railings/bend-railing.webp" />
      <section className="py-12 sm:py-16">
        <div className="container-site grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <article key={s.slug} id={s.slug} className="card group flex flex-col overflow-hidden transition hover:shadow-lift">
              <Link to={`/services/${s.slug}`} className="block aspect-[16/9] overflow-hidden bg-sky-light">
                <img src={s.image} alt={s.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              </Link>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-light text-navy"><ServiceIcon name={s.icon} className="h-5 w-5" /></span>
                  <h2 className="text-lg font-semibold leading-snug">{s.title}</h2>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">{s.summary}</p>
                {s.features && s.features.length > 0 && (
                  <ul className="mt-3 grid grid-cols-1 gap-1.5 text-[13px] text-ink sm:grid-cols-2">
                    {s.features.slice(0, 4).map((f) => (
                      <li key={f} className="flex gap-1.5"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky" /> {f}</li>
                    ))}
                  </ul>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-5">
                  <Link to={`/services/${s.slug}`} className="btn-outline px-4 py-2 text-xs">View Details <ArrowRight className="h-3.5 w-3.5" /></Link>
                  <Link to={`/quote?service=${encodeURIComponent(s.title)}`} className="btn-primary px-4 py-2 text-xs">Enquire Now</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
