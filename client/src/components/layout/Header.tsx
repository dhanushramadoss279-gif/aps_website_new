import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Mail, MapPin, Menu, Phone, Send, X } from 'lucide-react';
import { NAV_LINKS } from '../../config/site';
import { useSite } from '../../context/SiteContext';
import Logo from './Logo';

export default function Header() {
  const { settings, services } = useSite();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const location = settings.city || settings.address;

  return (
    <>
      {/* Top information bar */}
      <div className="hidden bg-sky-light/80 text-[13px] text-navy md:block">
        <div className="container-site flex h-9 items-center justify-between gap-4">
          <ul className="flex items-center gap-4 divide-x divide-navy/15">
            {location && (
              <li className="flex items-center gap-1.5 pl-0">
                <MapPin className="h-3.5 w-3.5 text-navy" aria-hidden="true" /> <span className="max-w-[260px] truncate">{location}</span>
              </li>
            )}
            {settings.email && (
              <li className="pl-4 first:pl-0">
                <a href={`mailto:${settings.email}`} className="flex items-center gap-1.5 hover:text-sky-700">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" /> {settings.email}
                </a>
              </li>
            )}
            {settings.phone && (
              <li className="pl-4 first:pl-0">
                <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="flex items-center gap-1.5 hover:text-sky-700">
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" /> {settings.phone}
                </a>
              </li>
            )}
            {!location && !settings.email && !settings.phone && <li className="font-medium">{settings.tagline}</li>}
          </ul>
          <p className="hidden items-center gap-3 font-medium lg:flex">
            <span>Precision in Every Detail</span>
            <span className="h-3.5 w-px bg-navy/25" />
            <span>Custom Fabrication Solutions</span>
          </p>
        </div>
      </div>

      {/* Main navigation */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled ? 'bg-white/95 shadow-card backdrop-blur' : 'bg-gradient-to-b from-sky-light/80 to-sky-light/0'
        }`}
      >
        <div className="container-site flex h-[72px] items-center justify-between gap-4">
          <Logo />
          <nav aria-label="Main" className="hidden xl:block">
            <ul className="glass flex items-center gap-1 rounded-full px-3 py-1.5 shadow-soft">
              {NAV_LINKS.map((l) =>
                l.to === '/services' ? (
                  <li key={l.to} className="group relative">
                    <NavLink to={l.to} className={navCls}>
                      {l.label} <ChevronDown className="h-3.5 w-3.5 transition group-hover:rotate-180" aria-hidden="true" />
                    </NavLink>
                    <div className="invisible absolute left-1/2 top-full z-50 w-72 -translate-x-1/2 pt-3 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                      <ul className="card max-h-[70vh] overflow-auto p-2 shadow-lift">
                        {services.map((s) => (
                          <li key={s.slug}>
                            <Link to={`/services/${s.slug}`} className="block rounded-lg px-3 py-2 text-sm text-ink hover:bg-sky-light hover:text-sky-700">
                              {s.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                ) : (
                  <li key={l.to}>
                    <NavLink to={l.to} end={l.to === '/'} className={navCls}>
                      {l.label}
                    </NavLink>
                  </li>
                ),
              )}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/quote" className="btn-primary hidden sm:inline-flex">
              <Send className="h-4 w-4" aria-hidden="true" /> Request a Quote
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-navy shadow-soft xl:hidden"
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      <div className={`fixed inset-0 z-[60] xl:hidden ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
        <div className={`absolute inset-0 bg-navy/40 transition-opacity ${open ? 'opacity-100' : 'opacity-0'}`} onClick={() => setOpen(false)} />
        <aside
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={`absolute right-0 top-0 flex h-full w-[86%] max-w-sm flex-col bg-white shadow-lift transition-transform duration-300 ${
            open ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex items-start justify-between border-b border-line p-4">
            <Logo variant="stacked" />
            <button type="button" onClick={() => setOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-light text-navy" aria-label="Close menu" tabIndex={open ? 0 : -1}>
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav aria-label="Mobile" className="flex-1 overflow-y-auto p-3">
            {NAV_LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                tabIndex={open ? 0 : -1}
                className={({ isActive }) =>
                  `flex min-h-[48px] items-center rounded-xl px-4 text-[15px] font-semibold ${isActive ? 'bg-sky-light text-sky-700' : 'text-navy hover:bg-sky-light/60'}`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="space-y-2 border-t border-line p-4 text-sm">
            {settings.phone && (
              <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="flex items-center gap-2 text-navy" tabIndex={open ? 0 : -1}>
                <Phone className="h-4 w-4 text-sky" /> {settings.phone}
              </a>
            )}
            {settings.email && (
              <a href={`mailto:${settings.email}`} className="flex items-center gap-2 text-navy" tabIndex={open ? 0 : -1}>
                <Mail className="h-4 w-4 text-sky" /> {settings.email}
              </a>
            )}
            <Link to="/quote" className="btn-primary mt-2 w-full" tabIndex={open ? 0 : -1}>
              <Send className="h-4 w-4" /> Request a Quote
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}

function navCls({ isActive }: { isActive: boolean }) {
  return `relative flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-2 text-[14px] font-medium transition ${
    isActive
      ? 'text-sky-700 after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:rounded after:bg-sky'
      : 'text-navy hover:text-sky-700'
  }`;
}
