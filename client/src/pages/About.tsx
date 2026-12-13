import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import PageHero from '../components/ui/PageHero';
import ServiceIcon from '../components/ui/ServiceIcon';
import { useSite } from '../context/SiteContext';
import { useSeo } from '../lib/useSeo';

const CAPABILITIES = [
  { t: 'Materials', items: ['Stainless steel', 'Mild steel (MS)', 'Corten (weathering) steel', 'Toughened glass with steel hardware', 'Wood-finish & decorative panels'] },
  { t: 'Processes', items: ['Laser cutting of custom patterns', 'Bending & curved profiles', 'Welding, grinding & polishing', 'Gold, rose-gold & brushed finishes', 'On-site measurement & installation'] },
  { t: 'Applications', items: ['Homes & villas', 'Apartments & balconies', 'Offices & showrooms', 'Campuses & public spaces', 'Commercial & industrial facilities'] },
];

const QUALITY = [
  'Site measurement before fabrication, so every piece fits first time',
  'Drawings or design references shared for your approval',
  'Quality materials selected for the location – indoor, outdoor or coastal',
  'Clean welds, smooth edges and careful surface finishing',
  'Neat installation and site clean-up',
  'Clear communication from enquiry to handover',
];

export default function About() {
  const { services } = useSite();
  useSeo('About Us', 'About APS Fabrication – Artisans of Precision Steel. Architectural and decorative metal fabrication for homes and commercial spaces.');
  return (
    <>
      <PageHero crumb="About Us" title="Building Excellence in Metal Fabrication" sub="Artisans of Precision Steel – crafting gates, railings, glass works, laser-cut designs and architectural metal works." image="/images/sculptures/sculpture2.webp" />

      <section className="py-12 sm:py-16">
        <div className="container-site grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Who We Are</p>
            <h2 className="h-section mt-2">Precision engineering, premium fabrication</h2>
            <p className="mt-4 leading-relaxed text-ink">
              APS Fabrication designs and fabricates architectural and decorative metal work. Our portfolio spans main gates, stainless steel and glass
              railings, laser-cut panels, corten steel facades, metal doors, glass lift enclosures, sculptures and designer furniture.
            </p>
            <p className="mt-3 leading-relaxed text-ink-muted">
              Every project is made to measure. We work with homeowners, architects, interior designers and builders to turn ideas into durable,
              beautifully finished metal work.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/projects" className="btn-primary">See Our Projects <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/quote" className="btn-outline">Request a Quote</Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <img src="/images/architectural/lift-1.webp" alt="Glass lift enclosure" loading="lazy" className="row-span-2 h-full w-full rounded-2xl object-cover shadow-card" />
            <img src="/images/laser-cutting/rk-grill.webp" alt="Laser-cut art grill" loading="lazy" className="aspect-square w-full rounded-2xl object-cover shadow-card" />
            <img src="/images/metal-doors/door-2.webp" alt="Jali-pattern metal door frame" loading="lazy" className="aspect-square w-full rounded-2xl object-cover shadow-card" />
          </div>
        </div>
      </section>

      <section className="sky-band py-12 sm:py-16">
        <div className="container-site">
          <p className="eyebrow text-center">Fabrication Capabilities</p>
          <h2 className="h-section mt-2 text-center">What we work with</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {CAPABILITIES.map((c) => (
              <div key={c.t} className="card p-6">
                <h3 className="text-lg font-semibold">{c.t}</h3>
                <ul className="mt-3 space-y-2 text-sm text-ink">
                  {c.items.map((i) => (
                    <li key={i} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky" /> {i}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="container-site grid gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <p className="eyebrow">Quality Commitment</p>
            <h2 className="h-section mt-2">How we work on every project</h2>
            <ul className="mt-6 space-y-3">
              {QUALITY.map((q) => (
                <li key={q} className="flex gap-3 rounded-xl border border-line bg-sky-light/40 p-3.5 text-sm text-ink">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-sky-700" /> {q}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow">Our Services</p>
            <h2 className="h-section mt-2">Complete fabrication solutions</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {services.map((s) => (
                <li key={s.slug}>
                  <Link to={`/services/${s.slug}`} className="flex items-center gap-3 rounded-xl border border-line bg-white p-3 text-sm font-semibold text-navy shadow-soft transition hover:border-sky hover:text-sky-700">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-light"><ServiceIcon name={s.icon} className="h-5 w-5" /></span>
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
