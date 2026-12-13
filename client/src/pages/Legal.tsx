import PageHero from '../components/ui/PageHero';
import { useSite } from '../context/SiteContext';
import { useSeo } from '../lib/useSeo';

export default function Legal({ kind }: { kind: 'privacy' | 'terms' }) {
  const { settings } = useSite();
  const privacy = kind === 'privacy';
  useSeo(privacy ? 'Privacy Policy' : 'Terms & Conditions');
  const contact = [settings.email, settings.phone].filter(Boolean).join(' / ') || 'the contact page on this website';
  return (
    <>
      <PageHero crumb={privacy ? 'Privacy Policy' : 'Terms & Conditions'} title={privacy ? 'Privacy Policy' : 'Terms & Conditions'} />
      <section className="py-10 sm:py-14">
        <div className="container-site max-w-3xl space-y-5 text-[15px] leading-relaxed text-ink [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold">
          {privacy ? (
            <>
              <p>This policy explains how APS Fabrication ("we", "us") handles information you share through this website.</p>
              <h2>Information we collect</h2>
              <p>When you submit an enquiry or quote request – through a form or our website assistant – we collect the details you provide: name, mobile number, email (optional), required service, project location, project description and any reference images you upload.</p>
              <h2>How we use it</h2>
              <p>We use this information only to respond to your enquiry, prepare quotations, arrange site visits and communicate about your project. We do not sell your personal information.</p>
              <h2>Storage & security</h2>
              <p>Enquiries are stored securely and are accessible only to authorised staff. Reference images are not publicly accessible.</p>
              <h2>WhatsApp</h2>
              <p>If you contact us through WhatsApp, your messages are also subject to WhatsApp's own privacy policy.</p>
              <h2>Your choices</h2>
              <p>You may ask us to access, correct or delete your enquiry details at any time by contacting us at {contact}.</p>
              <h2>Changes</h2>
              <p>We may update this policy from time to time. The latest version is always available on this page.</p>
            </>
          ) : (
            <>
              <p>By using this website you agree to these terms.</p>
              <h2>Website content</h2>
              <p>Project photographs and content on this website belong to APS Fabrication and may not be reused without permission. Images are representative; finished products may vary based on site conditions, materials and design choices.</p>
              <h2>Quotations</h2>
              <p>Any information on this website is for general guidance only. Prices, specifications and timelines are confirmed only in a written quotation issued by APS Fabrication after understanding your requirements.</p>
              <h2>Enquiries</h2>
              <p>Submitting an enquiry does not create a contract. Our team will contact you to discuss your requirement.</p>
              <h2>Contact</h2>
              <p>Questions about these terms can be sent to {contact}.</p>
            </>
          )}
        </div>
      </section>
    </>
  );
}
