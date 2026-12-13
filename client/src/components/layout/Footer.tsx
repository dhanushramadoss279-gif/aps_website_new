import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { Facebook, Instagram, Linkedin, Youtube } from '../ui/SocialIcons';
import { NAV_LINKS } from '../../config/site';
import { useSite } from '../../context/SiteContext';

export default function Footer() {
  const { settings, services } = useSite();
  const socials = [
    { href: settings.social?.facebook, label: 'Facebook', Icon: Facebook },
    { href: settings.social?.youtube, label: 'YouTube', Icon: Youtube },
    { href: settings.social?.instagram, label: 'Instagram', Icon: Instagram },
    { href: settings.social?.linkedin, label: 'LinkedIn', Icon: Linkedin },
  ].filter((s) => s.href);

  return (
    <footer className="bg-navy-footer text-white/85">
      <div className="container-site grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1.1fr_1.1fr]">
        <div>
          <Link to="/" className="inline-block rounded-2xl bg-white p-3 shadow-card" aria-label="APS Fabrication – Home">
            <img src="/images/aps-logo.png" alt="APS Fabrication – Artisans of Precision Steel" width={280} height={226} className="h-20 w-auto" loading="lazy" />
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/75">
            Precision Engineering. Premium Fabrication. Gates, railings, laser cutting, corten steel, designer furniture and architectural metal works.
          </p>
          {socials.length > 0 && (
            <div className="mt-5">
              <p className="mb-2 text-sm font-semibold text-white">Follow Us</p>
              <ul className="flex gap-2.5">
                {socials.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-navy transition hover:bg-sky hover:text-white">
                      <Icon className="h-[18px] w-[18px]" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">Quick Links</h3>
          <ul className="space-y-2 text-sm">
            {NAV_LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="hover:text-sky">{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">Services</h3>
          <ul className="space-y-2 text-sm">
            {services.map((s) => (
              <li key={s.slug}>
                <Link to={`/services/${s.slug}`} className="hover:text-sky">{s.title}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">Contact Information</h3>
          <ul className="space-y-3 text-sm">
            {settings.phone && (
              <li>
                <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="flex gap-2.5 hover:text-sky"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-sky" /> {settings.phone}</a>
              </li>
            )}
            {settings.email && (
              <li>
                <a href={`mailto:${settings.email}`} className="flex gap-2.5 break-all hover:text-sky"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-sky" /> {settings.email}</a>
              </li>
            )}
            {settings.address && (
              <li className="flex gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky" /> <span className="whitespace-pre-line">{settings.address}</span></li>
            )}
            {!settings.phone && !settings.email && !settings.address && (
              <li>
                <Link to="/contact" className="underline hover:text-sky">Send us an enquiry</Link>
              </li>
            )}
            {settings.workingHours && <li className="text-white/70">{settings.workingHours}</li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-site flex flex-col items-center justify-between gap-2 py-4 text-xs text-white/70 sm:flex-row">
          <p>© {new Date().getFullYear()} APS Fabrication. All Rights Reserved.</p>
          <p className="flex gap-3">
            <Link to="/privacy-policy" className="hover:text-sky">Privacy Policy</Link>
            <span aria-hidden="true">|</span>
            <Link to="/terms" className="hover:text-sky">Terms &amp; Conditions</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
