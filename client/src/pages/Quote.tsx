import { useSearchParams } from 'react-router-dom';
import { ClipboardList, MessageSquareText, PhoneCall } from 'lucide-react';
import PageHero from '../components/ui/PageHero';
import EnquiryForm from '../components/ui/EnquiryForm';
import { useSite } from '../context/SiteContext';
import { useSeo } from '../lib/useSeo';
import { DEFAULT_WA_MESSAGE, whatsappLink } from '../lib/whatsapp';
import { WhatsAppIcon } from '../components/layout/WhatsAppButton';

const STEPS = [
  { Icon: ClipboardList, t: 'Share your requirement', d: 'Tell us what you need, where, and attach reference photos if you have them.' },
  { Icon: PhoneCall, t: 'We discuss & measure', d: 'Our team contacts you to understand the design and arrange site measurement.' },
  { Icon: MessageSquareText, t: 'Receive your quotation', d: 'You get a clear quotation based on design, material, size and finish.' },
];

export default function Quote() {
  const { settings } = useSite();
  const [params] = useSearchParams();
  const wa = whatsappLink(settings.whatsapp, DEFAULT_WA_MESSAGE);
  useSeo('Get a Quote', 'Request a free quotation for gates, railings, glass railings, laser cutting, corten steel, metal doors, furniture and custom fabrication.');
  return (
    <>
      <PageHero crumb="Get a Quote" title="Request a Free Quote" sub="Tell us about your project and our team will prepare a detailed quotation." image="/images/glass-railings/glass-railing1.webp" />
      <section className="py-10 sm:py-14">
        <div className="container-site grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="card p-5 shadow-card sm:p-8">
            <h2 className="text-xl font-bold sm:text-2xl">Quotation Enquiry</h2>
            <p className="mb-6 mt-1 text-sm text-ink-muted">Fields marked * are required.</p>
            <EnquiryForm variant="quote" defaultService={params.get('service') ?? ''} />
          </div>
          <aside className="space-y-5">
            <div className="card p-5">
              <h3 className="font-semibold">How it works</h3>
              <ol className="mt-4 space-y-4">
                {STEPS.map(({ Icon, t, d }, i) => (
                  <li key={t} className="flex gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-light text-sky-700"><Icon className="h-5 w-5" /></span>
                    <div>
                      <p className="text-sm font-semibold text-navy">{i + 1}. {t}</p>
                      <p className="text-xs leading-relaxed text-ink-muted">{d}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            {(wa || settings.phone) && (
              <div className="rounded-2xl bg-gradient-to-br from-sky to-sky-700 p-5 text-white shadow-card">
                <h3 className="font-semibold text-white">Prefer to talk?</h3>
                <p className="mt-1 text-sm text-white/90">Reach us directly and we'll guide you.</p>
                <div className="mt-4 flex flex-col gap-2">
                  {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn bg-white text-navy hover:bg-sky-light"><WhatsAppIcon className="h-5 w-5 text-[#25D366]" /> WhatsApp Us</a>}
                  {settings.phone && <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="btn border border-white/50 text-white hover:bg-white/10"><PhoneCall className="h-4 w-4" /> {settings.phone}</a>}
                </div>
              </div>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
