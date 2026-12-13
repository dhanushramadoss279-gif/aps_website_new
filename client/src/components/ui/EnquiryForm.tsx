import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { CheckCircle2, ImagePlus, Loader2, Send, X } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { ApiError, submitEnquiry, type EnquiryPayload } from '../../lib/api';
import { isEmail, normalizeIndianMobile } from '../../lib/validation';
import { whatsappLink } from '../../lib/whatsapp';
import { WhatsAppIcon } from '../layout/WhatsAppButton';

type Variant = 'contact' | 'quote' | 'compact';
type Values = Record<'name' | 'mobile' | 'email' | 'service' | 'location' | 'message' | 'propertyType' | 'timeline' | 'budget' | 'website', string>;

const EMPTY: Values = { name: '', mobile: '', email: '', service: '', location: '', message: '', propertyType: '', timeline: '', budget: '', website: '' };
const MAX_FILES = 3;
const MAX_MB = 5;

function validate(v: Values, variant: Variant) {
  const e: Partial<Record<keyof Values, string>> = {};
  if (v.name.trim().length < 2) e.name = 'Please enter your name';
  if (!normalizeIndianMobile(v.mobile)) e.mobile = 'Please enter a valid 10-digit mobile number';
  if (v.email.trim() && !isEmail(v.email)) e.email = 'Please enter a valid email';
  if (variant === 'quote' && !v.service) e.service = 'Please select a service';
  if (variant === 'quote' && v.message.trim().length < 10) e.message = 'Please describe your project (at least 10 characters)';
  if (variant !== 'quote' && v.message.trim().length < 3) e.message = 'Please enter a short message';
  return e;
}

export default function EnquiryForm({ variant = 'contact', defaultService = '' }: { variant?: Variant; defaultService?: string }) {
  const { services, settings } = useSite();
  const [v, setV] = useState<Values>({ ...EMPTY, service: defaultService });
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({});
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [serverError, setServerError] = useState('');
  const [reference, setReference] = useState('');
  const formRef = useRef<HTMLFormElement>(null);
  const id = (k: string) => `${variant}-${k}`;

  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  const set = (k: keyof Values) => (e: { target: { value: string } }) => {
    setV((s) => ({ ...s, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const addFiles = (list: FileList | null) => {
    setFileError('');
    if (!list) return;
    const next = [...files];
    for (const f of Array.from(list)) {
      if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { setFileError('Only JPG, PNG or WEBP images'); continue; }
      if (f.size > MAX_MB * 1024 * 1024) { setFileError(`Each image must be under ${MAX_MB} MB`); continue; }
      if (next.length >= MAX_FILES) { setFileError(`Up to ${MAX_FILES} images`); break; }
      next.push(f);
    }
    setFiles(next);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validate(v, variant);
    setErrors(errs);
    if (Object.keys(errs).length) {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    setStatus('sending');
    setServerError('');
    const payload: EnquiryPayload = {
      ...v,
      mobile: v.mobile.trim(),
      source: variant === 'quote' ? 'quote' : 'contact',
      language: 'en',
    };
    try {
      const res = await submitEnquiry(payload, files);
      setReference(res.reference);
      setStatus('done');
      setV({ ...EMPTY });
      setFiles([]);
    } catch (err) {
      const ae = err as ApiError;
      if (ae.fields) setErrors(ae.fields as typeof errors);
      setServerError(ae.message);
      setStatus('error');
    }
  };

  const waFallback = whatsappLink(
    settings.whatsapp,
    `Hello APS Fabrication, I would like to enquire.\nName: ${v.name}\nMobile: ${v.mobile}\nService: ${v.service}\nLocation: ${v.location}\n${v.message}`,
  );

  if (status === 'done')
    return (
      <div className="flex flex-col items-center rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center" role="status">
        <CheckCircle2 className="h-10 w-10 text-emerald-600" aria-hidden="true" />
        <p className="mt-3 font-display text-lg font-semibold text-navy">Thank you! Your enquiry has been submitted successfully.</p>
        <p className="mt-1 text-sm text-ink-muted">Our team will contact you.{reference && <> Reference: <strong className="text-navy">{reference}</strong></>}</p>
        <button type="button" className="btn-outline mt-4" onClick={() => setStatus('idle')}>Send another enquiry</button>
      </div>
    );

  const compact = variant === 'compact';
  const err = (k: keyof Values) =>
    errors[k] ? (
      <p id={id(k) + '-err'} className="field-error">{errors[k]}</p>
    ) : null;
  const a11y = (k: keyof Values) => ({ id: id(k), 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? id(k) + '-err' : undefined });

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className={compact ? 'space-y-2.5' : 'space-y-4'}>
      {/* honeypot */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>Website <input tabIndex={-1} autoComplete="off" value={v.website} onChange={set('website')} /></label>
      </div>

      <div className={`grid sm:grid-cols-2 ${compact ? 'gap-2.5' : 'gap-4'}`}>
        <div>
          <label htmlFor={id('name')} className={compact ? 'sr-only' : 'field-label'}>Name *</label>
          <input {...a11y('name')} className="field" placeholder="Your Name *" autoComplete="name" value={v.name} onChange={set('name')} maxLength={100} />
          {err('name')}
        </div>
        <div>
          <label htmlFor={id('mobile')} className={compact ? 'sr-only' : 'field-label'}>Mobile Number *</label>
          <input {...a11y('mobile')} className="field" placeholder="Mobile Number *" type="tel" inputMode="tel" autoComplete="tel" value={v.mobile} onChange={set('mobile')} maxLength={16} />
          {err('mobile')}
        </div>
        <div>
          <label htmlFor={id('email')} className={compact ? 'sr-only' : 'field-label'}>Email</label>
          <input {...a11y('email')} className="field" placeholder="Email" type="email" autoComplete="email" value={v.email} onChange={set('email')} maxLength={150} />
          {err('email')}
        </div>
        <div>
          <label htmlFor={id('service')} className={compact ? 'sr-only' : 'field-label'}>Required Service{variant === 'quote' ? ' *' : ''}</label>
          <select {...a11y('service')} className="field" value={v.service} onChange={set('service')}>
            <option value="">{variant === 'quote' ? 'Select a service *' : 'Required Service'}</option>
            {services.map((s) => <option key={s.slug} value={s.title}>{s.title}</option>)}
            <option value="Other">Other</option>
          </select>
          {err('service')}
        </div>
        <div className={variant === 'quote' ? '' : 'sm:col-span-2'}>
          <label htmlFor={id('location')} className={compact ? 'sr-only' : 'field-label'}>Project Location</label>
          <input {...a11y('location')} className="field" placeholder="Project Location (Area / City)" autoComplete="address-level2" value={v.location} onChange={set('location')} maxLength={200} />
          {err('location')}
        </div>
        {variant === 'quote' && (
          <>
            <div>
              <label htmlFor={id('propertyType')} className="field-label">Property Type</label>
              <select id={id('propertyType')} className="field" value={v.propertyType} onChange={set('propertyType')}>
                <option value="">Select</option>
                {['Residential', 'Commercial', 'Industrial', 'Institutional', 'Other'].map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor={id('timeline')} className="field-label">Expected Timeline</label>
              <select id={id('timeline')} className="field" value={v.timeline} onChange={set('timeline')}>
                <option value="">Select</option>
                {['Immediately', 'Within 1 month', '1–3 months', '3+ months', 'Just exploring'].map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor={id('budget')} className="field-label">Approximate Budget (optional)</label>
              <input id={id('budget')} className="field" placeholder="e.g. ₹1–2 lakh" value={v.budget} onChange={set('budget')} maxLength={60} />
            </div>
          </>
        )}
      </div>

      <div>
        <label htmlFor={id('message')} className={compact ? 'sr-only' : 'field-label'}>{variant === 'quote' ? 'Project Description *' : 'Message *'}</label>
        <textarea
          {...a11y('message')}
          className="field resize-y"
          rows={compact ? 3 : 5}
          placeholder={variant === 'quote' ? 'Describe your project – dimensions, design ideas, material/finish preference…' : 'Your Message *'}
          value={v.message}
          onChange={set('message')}
          maxLength={3000}
        />
        {err('message')}
      </div>

      {variant === 'quote' && (
        <div>
          <p className="field-label">Reference Images (optional, up to {MAX_FILES}, max {MAX_MB} MB each)</p>
          <div className="flex flex-wrap gap-3">
            {files.map((f, i) => (
              <div key={f.name + i} className="relative h-20 w-20 overflow-hidden rounded-xl border border-line">
                <img src={previews[i]} alt={f.name} className="h-full w-full object-cover" />
                <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} className="absolute right-1 top-1 rounded-full bg-white/90 p-0.5 text-navy" aria-label={`Remove ${f.name}`}>
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            {files.length < MAX_FILES && (
              <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-sky/50 bg-sky-light text-[11px] font-semibold text-sky-700 hover:border-sky">
                <ImagePlus className="h-5 w-5" aria-hidden="true" /> Add
                <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
              </label>
            )}
          </div>
          {fileError && <p className="field-error">{fileError}</p>}
        </div>
      )}

      {status === 'error' && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          <p className="font-semibold">Your enquiry could not be submitted.</p>
          <p className="mt-0.5">{serverError}</p>
          {waFallback && (
            <a href={waFallback} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 font-semibold text-emerald-700 underline">
              <WhatsAppIcon className="h-4 w-4" /> Send these details on WhatsApp instead
            </a>
          )}
        </div>
      )}

      <button type="submit" disabled={status === 'sending'} className={`btn-primary ${compact ? 'w-full' : 'w-full sm:w-auto sm:px-8'}`}>
        {status === 'sending' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {status === 'sending' ? 'Submitting…' : variant === 'quote' ? 'Submit Quote Request' : 'Submit Enquiry'}
      </button>
      {!compact && <p className="text-xs text-ink-muted">By submitting, you agree to be contacted about your enquiry. See our <a href="/privacy-policy" className="underline">Privacy Policy</a>.</p>}
    </form>
  );
}
