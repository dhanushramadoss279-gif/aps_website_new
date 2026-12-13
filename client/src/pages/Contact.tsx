import { Clock3, Mail, MapPin, Phone } from 'lucide-react';
import PageHero from '../components/ui/PageHero';
import EnquiryForm from '../components/ui/EnquiryForm';
import { useSite } from '../context/SiteContext';
import { useSeo } from '../lib/useSeo';
import { DEFAULT_WA_MESSAGE, whatsappLink } from '../lib/whatsapp';
import { WhatsAppIcon } from '../components/layout/WhatsAppButton';

export default function Contact() {
  const { settings } = useSite();
  useSeo('Contact Us', 'Contact APS Fabrication for gates, railings, laser cutting and custom metal fabrication enquiries.');
  const wa = whatsappLink(settings.whatsapp, DEFAULT_WA_MESSAGE);
  const cards = [
    settings.phone && { Icon: Phone, t: 'Call Us', v: settings.phone, href: `tel:${settings.phone.replace(/\s/g, '')}` },
    wa && { Icon: WhatsAppIcon, t: 'WhatsApp', v: 'Chat with our team', href: wa, ext: true },
    settings.email && { Icon: Mail, t: 'Email', v: settings.email, href: `mailto:${settings.email}` },
    settings.address && { Icon: MapPin, t: 'Address', v: settings.address },
    settings.workingHours && { Icon: Clock3, t: 'Working Hours', v: settings.workingHours },
  ].filter(Boolean) as { Icon: (p: { className?: string }) => JSX.Element; t: string; v: string; href?: string; ext?: boolean }[];

  return (
    <>
      <PageHero crumb="Contact Us" title="Get in Touch" sub="We're here to help with your fabrication requirements. Send an enquiry and our team will contact you." image="/images/gates/gate1.webp" />
      <section className="py-10 sm:py-14">
        <div className="container-site grid gap-8 lg:grid-cols-[360px_1fr]">
          <div className="space-y-3">
            {cards.length === 0 && (
              <p className="card p-5 text-sm text-ink-muted">Send us your enquiry using the form and our team will get back to you.</p>
            )}
            {cards.map(({ Icon, t, v, href, ext }) => {
              const body = (
                <>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-light text-sky-700"><Icon className="h-5 w-5" /></span>
                  <span>
                    <span className="block text-xs font-semibold uppercase tracking-wide text-ink-muted">{t}</span>
                    <span className="block whitespace-pre-line break-words text-sm font-semibold text-navy">{v}</span>
                  </span>
                </>
              );
              return href ? (
                <a key={t} href={href} {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="card flex items-center gap-4 p-4 transition hover:border-sky hover:shadow-card">{body}</a>
              ) : (
                <div key={t} className="card flex items-center gap-4 p-4">{body}</div>
              );
            })}
          </div>
          <div className="card p-5 shadow-card sm:p-8">
            <h2 className="text-xl font-bold sm:text-2xl">Send an Enquiry</h2>
            <p className="mb-6 mt-1 text-sm text-ink-muted">Fields marked * are required.</p>
            <EnquiryForm variant="contact" />
          </div>
        </div>
        {settings.mapEmbedUrl && (
          <div className="container-site mt-10">
            <iframe
              title="APS Fabrication location map"
              src={settings.mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-80 w-full rounded-2xl border border-line shadow-card sm:h-96"
            />
          </div>
        )}
      </section>
    </>
  );
}
