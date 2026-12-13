import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, BadgeCheck, ChevronLeft, ChevronRight, Clock3, Gem, Handshake, Layers, Lightbulb, Mail, MapPin, Phone, PlayCircle,
  Ruler, Settings2, ShieldCheck, X,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { useSeo } from '../lib/useSeo';
import SectionHeading from '../components/ui/SectionHeading';
import ServiceIcon from '../components/ui/ServiceIcon';
import ProjectGrid, { CategoryFilter } from '../components/ui/ProjectGrid';
import EnquiryForm from '../components/ui/EnquiryForm';

/* ---------------- Hero ---------------- */
function youtubeEmbed(url: string) {
  const m = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0` : null;
}

function Hero() {
  const { heroImages, settings } = useSite();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [video, setVideo] = useState(false);
  const embed = settings.videoUrl ? youtubeEmbed(settings.videoUrl) : null;

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % heroImages.length), 6000);
    return () => clearInterval(t);
  }, [paused, heroImages.length]);

  const go = (d: number) => setI((x) => (x + d + heroImages.length) % heroImages.length);

  const slides = (
    <div className="relative h-full w-full" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="carousel" aria-label="Featured projects">
      {heroImages.map((src, idx) => (
        <img
          key={src}
          src={src}
          alt={idx === i ? 'APS Fabrication project' : ''}
          aria-hidden={idx !== i}
          loading={idx === 0 ? 'eager' : 'lazy'}
          fetchPriority={idx === 0 ? 'high' : 'auto'}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${idx === i ? 'opacity-100' : 'opacity-0'}`}
        />
      ))}
      <div className="absolute bottom-4 right-4 flex gap-2 sm:bottom-6 sm:right-6">
        <button type="button" onClick={() => go(-1)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-navy shadow-card hover:bg-white" aria-label="Previous slide">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button type="button" onClick={() => go(1)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-navy shadow-card hover:bg-white" aria-label="Next slide">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
      <div className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 gap-1.5 lg:flex" aria-hidden="true">
        {heroImages.map((_, idx) => (
          <span key={idx} className={`h-1.5 rounded-full transition-all ${idx === i ? 'w-6 bg-white' : 'w-1.5 bg-white/60'}`} />
        ))}
      </div>
    </div>
  );

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-sky-light via-[#F3FAFF] to-white">
      {/* desktop: full-bleed image on the right fading into the sky background */}
      <div className="fade-left absolute inset-y-0 right-0 hidden w-[58%] lg:block">{slides}</div>
      <div className="container-site relative">
        <div className="max-w-xl py-10 sm:py-14 lg:py-20">
          <p className="eyebrow flex items-center gap-3">
            APS FABRICATION <span className="h-px w-16 bg-sky-700/50" />
          </p>
          <h1 className="mt-3 text-[2.1rem] font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-[3.1rem]">
            Precision Engineering.
            <span className="block text-sky">Premium Fabrication.</span>
          </h1>
          <p className="mt-4 max-w-md text-base text-ink sm:text-lg">
            Architectural Metal Works, Custom Fabrication and Innovative Solutions for Modern Spaces.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/projects" className="btn-primary px-6">
              Explore Our Projects <ArrowRight className="h-4 w-4" />
            </Link>
            {embed && (
              <button type="button" onClick={() => setVideo(true)} className="btn-outline px-6">
                <PlayCircle className="h-5 w-5 text-sky" /> Watch Video
              </button>
            )}
          </div>
          <ul className="mt-8 grid grid-cols-3 divide-x divide-navy/10 text-[12px] font-medium leading-tight text-navy sm:text-[13px]">
            {[
              { Icon: Gem, a: 'Quality', b: 'Workmanship' },
              { Icon: Settings2, a: 'Custom Design', b: 'Solutions' },
              { Icon: ShieldCheck, a: 'Reliable', b: 'Execution' },
            ].map(({ Icon, a, b }) => (
              <li key={a} className="flex flex-col items-start gap-2 px-3 first:pl-0 sm:flex-row sm:items-center sm:px-4">
                <Icon className="h-7 w-7 shrink-0 text-navy" strokeWidth={1.6} aria-hidden="true" />
                <span>{a}<br />{b}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {/* mobile / tablet image */}
      <div className="container-site pb-8 lg:hidden">
        <div className="relative aspect-[16/10] overflow-hidden rounded-2xl shadow-lift">{slides}</div>
      </div>

      {video && embed && (
        <div role="dialog" aria-modal="true" aria-label="Company video" className="fixed inset-0 z-[80] flex items-center justify-center bg-navy/90 p-4" onClick={() => setVideo(false)}>
          <div className="relative aspect-video w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <iframe src={embed} title="APS Fabrication video" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen className="h-full w-full rounded-xl" />
          </div>
          <button type="button" onClick={() => setVideo(false)} className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white" aria-label="Close video">
            <X className="h-5 w-5" />
          </button>
        </div>
      )}
    </section>
  );
}

/* ---------------- Services ---------------- */
function Services() {
  const { services } = useSite();
  const track = useRef<HTMLUListElement>(null);
  const scroll = (d: number) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector('li');
    el.scrollBy({ left: d * ((card?.clientWidth ?? 220) + 16) * 2, behavior: 'smooth' });
  };
  return (
    <section className="sky-gradient py-12 sm:py-14" aria-labelledby="services-h">
      <div className="container-site">
        <div id="services-h">
          <SectionHeading eyebrow="Our Services" title="Comprehensive" highlight="Fabrication" after="Solutions" />
        </div>
        <div className="relative">
          <ul ref={track} className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0">
            {services.map((s) => (
              <li key={s.slug} className="w-[72%] shrink-0 snap-start sm:w-[calc((100%-32px)/3)] lg:w-[calc((100%-64px)/5)] xl:w-[calc((100%-80px)/6)]">
                <Link to={`/services/${s.slug}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-soft transition hover:-translate-y-1 hover:shadow-lift">
                  <div className="aspect-[4/3] overflow-hidden bg-sky-light">
                    <img src={s.image} alt={s.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  </div>
                  <div className="flex flex-1 flex-col p-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-light text-navy">
                        <ServiceIcon name={s.icon} className="h-5 w-5" strokeWidth={1.7} />
                      </span>
                      <h3 className="text-[13.5px] font-semibold leading-snug text-navy">{s.title}</h3>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-muted">{s.summary}</p>
                    <span className="mt-auto flex items-center gap-1 pt-3 text-xs font-semibold text-sky-700">
                      View Details <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center justify-center gap-3">
            <button type="button" onClick={() => scroll(-1)} className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-navy shadow-soft hover:border-sky" aria-label="Scroll services left">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <Link to="/services" className="btn-outline">View All Services</Link>
            <button type="button" onClick={() => scroll(1)} className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-navy shadow-soft hover:border-sky" aria-label="Scroll services right">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- About ---------------- */
function About() {
  return (
    <section className="bg-white pb-12 pt-4 sm:pb-16 sm:pt-6" aria-labelledby="about-h">
      <div className="container-site">
        <div className="grid items-center gap-8 overflow-hidden rounded-3xl border border-line bg-gradient-to-r from-sky-light/70 to-white lg:grid-cols-[1fr_auto_1.15fr] lg:gap-0">
          <div className="p-6 sm:p-8 lg:p-10">
            <p className="eyebrow">About APS Fabrication</p>
            <h2 id="about-h" className="h-section mt-2">Building Excellence<br className="hidden sm:block" /> in Metal Fabrication</h2>
            <p className="mt-4 text-sm leading-relaxed text-ink sm:text-[15px]">
              APS Fabrication – <em>Artisans of Precision Steel</em> – designs and fabricates architectural and decorative metal work for homes and
              commercial spaces.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-[15px]">
              From main gates and railings to laser-cut panels, corten facades, sculptures and designer furniture, every piece is made to measure with
              careful attention to detail and finish.
            </p>
            <Link to="/about" className="btn-primary mt-6">Learn More <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <ul className="grid grid-cols-3 gap-3 px-6 sm:px-8 lg:grid-cols-1 lg:gap-0 lg:divide-y lg:divide-line lg:border-x lg:border-line lg:px-0">
            {[
              { Icon: BadgeCheck, t: 'Premium', s: 'Quality' },
              { Icon: Ruler, t: 'Custom', s: 'Designs' },
              { Icon: Layers, t: 'SS · MS · Glass', s: '& Corten' },
            ].map(({ Icon, t, s }) => (
              <li key={t} className="flex flex-col items-center gap-1.5 rounded-xl bg-white/70 p-3 text-center lg:rounded-none lg:bg-transparent lg:px-7 lg:py-6">
                <Icon className="h-7 w-7 text-navy" strokeWidth={1.6} aria-hidden="true" />
                <span className="text-xs font-semibold leading-tight text-navy sm:text-[13px]">{t}<br />{s}</span>
              </li>
            ))}
          </ul>
          <div className="relative h-64 sm:h-80 lg:h-full lg:min-h-[340px]">
            <img
              src="/images/glass-railings/c-1.webp"
              alt="Glass balcony railing with etched panels by APS Fabrication"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover lg:[clip-path:polygon(9%_0,100%_0,100%_100%,0_100%)]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Projects ---------------- */
const HOME_CATS = ['gates', 'ss-railings', 'glass-railings', 'architectural', 'laser-cutting', 'corten-steel', 'structures'];

function Projects() {
  const { projects } = useSite();
  const [cat, setCat] = useState('all');
  const items = useMemo(() => {
    const list = projects.filter((p) => p.kind === 'project');
    // Featured first, then one of each category so "All" shows variety
    return [...list].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  }, [projects]);
  const allView = useMemo(() => {
    const seen = new Set<string>();
    const picks = items.filter((p) => (seen.has(p.category) ? false : (seen.add(p.category), true)));
    return [...picks, ...items.filter((p) => !picks.includes(p))];
  }, [items]);

  return (
    <section id="projects" className="sky-band py-12 sm:py-16" aria-labelledby="projects-h">
      <div className="container-site grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:gap-10">
        <div className="min-w-0">
          <p className="eyebrow">Our Projects</p>
          <h2 id="projects-h" className="h-section mt-2">Our Latest Works</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-[15px]">
            Explore completed gates, railings, glass works, laser-cut designs and architectural metal works across residential and commercial spaces.
          </p>
          <CategoryFilter categories={HOME_CATS} value={cat} onChange={setCat} className="mt-5" />
          <Link to={`/projects${cat !== 'all' ? `?category=${cat}` : ''}`} className="btn-primary mt-6">
            View All Projects <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <ProjectGrid items={cat === 'all' ? allView : items} category={cat} onCategory={setCat} showFilter={false} limit={6} columns="grid-cols-2 md:grid-cols-3" />
      </div>
    </section>
  );
}

/* ---------------- Why choose us ---------------- */
const WHY = [
  { Icon: BadgeCheck, t: 'Exceptional Quality', d: 'Quality materials, clean welds and careful finishing on every job.' },
  { Icon: Handshake, t: 'Professional Team', d: 'Skilled fabricators and installers who respect your site and schedule.' },
  { Icon: Lightbulb, t: 'Custom Solutions', d: 'Designs made to your measurements, style and budget.' },
  { Icon: Clock3, t: 'On-Time Delivery', d: 'Clear timelines agreed upfront and regular progress updates.' },
  { Icon: ShieldCheck, t: 'Customer Satisfaction', d: 'Transparent quotations and support after installation.' },
];

function WhyChoose() {
  return (
    <section className="bg-white py-12 sm:py-14" aria-labelledby="why-h">
      <div className="container-site">
        <h2 id="why-h" className="mb-8 flex items-center justify-center gap-4 text-center font-display text-lg font-bold uppercase tracking-wide text-navy sm:text-2xl">
          <span className="hidden h-0.5 w-16 bg-sky-700/60 sm:block lg:w-28" />
          Why Choose APS Fabrication?
          <span className="hidden h-0.5 w-16 bg-sky-700/60 sm:block lg:w-28" />
        </h2>
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
          {WHY.map(({ Icon, t, d }, idx) => (
            <li key={t} className={`group rounded-2xl border border-line bg-gradient-to-b from-sky-light to-white p-4 text-center transition hover:-translate-y-1 hover:border-sky/50 hover:shadow-card sm:p-5 ${idx === 4 ? 'col-span-2 md:col-span-1' : ''}`}>
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-sky-700 shadow-soft transition group-hover:bg-sky group-hover:text-white">
                <Icon className="h-6 w-6" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <h3 className="mt-3 text-sm font-semibold text-navy sm:text-[15px]">{t}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{d}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- CTA + Contact ---------------- */
function CtaContact() {
  const { settings } = useSite();
  return (
    <section id="contact" className="bg-gradient-to-b from-white to-sky-light/60 pb-14 pt-2 sm:pb-16" aria-label="Request a quote and contact">
      <div className="container-site grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <div className="relative flex min-h-[300px] overflow-hidden rounded-3xl bg-gradient-to-br from-sky to-sky-700 shadow-lift">
          <img src="/images/structures/sc-1.webp" alt="" aria-hidden="true" loading="lazy" className="absolute inset-y-0 right-0 h-full w-[75%] object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-sky-700 via-sky-600/85 to-sky/10" />
          <div className="relative flex flex-col justify-center p-7 sm:p-10">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">Have a Project in Mind?</h2>
            <p className="mt-3 max-w-sm text-base text-white/90 sm:text-lg">Let's bring your vision to life with our expertise.</p>
            <Link to="/quote" className="btn mt-6 w-fit bg-navy px-7 text-white shadow-lift hover:bg-navy-700">
              Request a Free Quote <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="card p-5 shadow-card sm:p-6">
          <h2 className="text-xl font-bold sm:text-2xl">Get in Touch</h2>
          <p className="mt-1 text-sm text-ink-muted">We're here to help you with your fabrication requirements.</p>
          {(settings.phone || settings.email || settings.address) && (
            <ul className="mt-4 space-y-2 text-sm font-medium text-navy">
              {settings.phone && <li><a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="flex items-center gap-2.5 hover:text-sky-700"><Phone className="h-4 w-4 text-sky" /> {settings.phone}</a></li>}
              {settings.email && <li><a href={`mailto:${settings.email}`} className="flex items-center gap-2.5 break-all hover:text-sky-700"><Mail className="h-4 w-4 text-sky" /> {settings.email}</a></li>}
              {settings.address && <li className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky" /> {settings.city || settings.address}</li>}
            </ul>
          )}
          <div className="mt-4">
            <EnquiryForm variant="compact" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  useSeo(
    'APS Fabrication | Precision Engineering. Premium Fabrication.',
    'APS Fabrication – Artisans of Precision Steel. Custom main gates, stainless steel & glass railings, laser cutting, corten steel, metal doors, designer furniture and architectural metal works.',
  );
  return (
    <>
      <Hero />
      <Services />
      <About />
      <Projects />
      <WhyChoose />
      <CtaContact />
    </>
  );
}
