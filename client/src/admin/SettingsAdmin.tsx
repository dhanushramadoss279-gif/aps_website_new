import { useEffect, useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { api, ApiError } from '../lib/api';
import type { SiteSettings } from '../config/site';
import { PageTitle, useAdmin, useToast } from './AdminApp';

export default function SettingsAdmin() {
  const { onAuthError } = useAdmin();
  const toast = useToast();
  const [v, setV] = useState<SiteSettings | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<SiteSettings>('/api/admin/settings').then(setV, (e) => {
      onAuthError(e);
      toast.show(e.message, true);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!v) return <Loader2 className="mx-auto mt-16 h-7 w-7 animate-spin text-sky" />;

  const set = (k: keyof SiteSettings) => (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value });
  const setSocial = (k: keyof SiteSettings['social']) => (e: { target: { value: string } }) => setV({ ...v, social: { ...v.social, [k]: e.target.value } });

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const { companyName, tagline, phone, whatsapp, email, address, city, workingHours, mapEmbedUrl, videoUrl, social } = v;
      setV(await api<SiteSettings>('/api/admin/settings', { method: 'PUT', json: { companyName, tagline, phone, whatsapp: whatsapp.replace(/\D/g, ''), email, address, city, workingHours, mapEmbedUrl, videoUrl, social } }));
      toast.show('Settings saved – the website shows the new details on next page load');
    } catch (err) {
      onAuthError(err);
      if (err instanceof ApiError && err.fields) setErrors(err.fields);
      toast.show((err as Error).message, true);
    } finally {
      setBusy(false);
    }
  };

  const F = ({ k, label, hint, type = 'text', area }: { k: keyof SiteSettings; label: string; hint?: string; type?: string; area?: boolean }) => (
    <div className={area ? 'sm:col-span-2' : ''}>
      <label className="field-label" htmlFor={`set-${k}`}>{label}</label>
      {area ? (
        <textarea id={`set-${k}`} rows={3} className="field" value={String(v[k] ?? '')} onChange={set(k)} aria-invalid={!!errors[k]} />
      ) : (
        <input id={`set-${k}`} type={type} className="field" value={String(v[k] ?? '')} onChange={set(k)} aria-invalid={!!errors[k]} />
      )}
      {errors[k] ? <p className="field-error">{errors[k]}</p> : hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
    </div>
  );

  return (
    <>
      <PageTitle title="Settings" />
      <form onSubmit={save} className="space-y-6">
        <section className="card p-5 sm:p-6">
          <h2 className="mb-1 text-base font-semibold">Contact information</h2>
          <p className="mb-5 text-sm text-ink-muted">Shown in the header, footer, contact page and chatbot. Leave a field empty to hide it.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {F({ k: 'phone', label: 'Phone number', hint: 'As it should be displayed, e.g. +91 98xxx xxxxx' })}
            {F({ k: 'whatsapp', label: 'WhatsApp number', hint: 'Digits only with country code, e.g. 9198xxxxxxxx. Enables the floating WhatsApp button.' })}
            {F({ k: 'email', label: 'Email', type: 'email' })}
            {F({ k: 'city', label: 'City / short location', hint: 'Shown in the top bar, e.g. "Chennai, Tamil Nadu"' })}
            {F({ k: 'address', label: 'Full address', area: true })}
            {F({ k: 'workingHours', label: 'Working hours', hint: 'e.g. Mon–Sat, 9:00 AM – 7:00 PM' })}
            {F({ k: 'tagline', label: 'Tagline' })}
          </div>
        </section>
        <section className="card p-5 sm:p-6">
          <h2 className="mb-5 text-base font-semibold">Map, video & social media</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {F({ k: 'mapEmbedUrl', label: 'Google Maps embed URL', hint: 'Google Maps → Share → Embed a map → copy the src="https://www.google.com/maps/embed?..." link', area: true })}
            {F({ k: 'videoUrl', label: 'YouTube video URL', hint: 'Shows the "Watch Video" button on the homepage when set' })}
            {(['facebook', 'instagram', 'youtube', 'linkedin'] as const).map((s) => (
              <div key={s}>
                <label className="field-label capitalize" htmlFor={`soc-${s}`}>{s} URL</label>
                <input id={`soc-${s}`} type="url" className="field" placeholder="https://" value={v.social?.[s] ?? ''} onChange={setSocial(s)} aria-invalid={!!errors[`social.${s}`]} />
                {errors[`social.${s}`] && <p className="field-error">{errors[`social.${s}`]}</p>}
              </div>
            ))}
          </div>
        </section>
        <div className="flex justify-end">
          <button type="submit" disabled={busy} className="btn-primary px-8">{busy && <Loader2 className="h-4 w-4 animate-spin" />} Save settings</button>
        </div>
      </form>
      <ChangePassword />
      {toast.el}
    </>
  );
}

function ChangePassword() {
  const [cur, setCur] = useState('');
  const [next, setNext] = useState('');
  const [msg, setMsg] = useState<{ t: string; err?: boolean } | null>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api('/api/auth/change-password', { method: 'POST', json: { currentPassword: cur, newPassword: next } });
      setMsg({ t: 'Password changed' });
      setCur('');
      setNext('');
    } catch (err) {
      setMsg({ t: (err as ApiError).fields?.newPassword ?? (err as Error).message, err: true });
    }
  };
  return (
    <form onSubmit={submit} className="card mt-6 grid gap-4 p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end sm:p-6">
      <h2 className="text-base font-semibold sm:col-span-3">Change admin password</h2>
      <div>
        <label className="field-label" htmlFor="pw-cur">Current password</label>
        <input id="pw-cur" type="password" autoComplete="current-password" required className="field" value={cur} onChange={(e) => setCur(e.target.value)} />
      </div>
      <div>
        <label className="field-label" htmlFor="pw-new">New password (min 10 characters)</label>
        <input id="pw-new" type="password" autoComplete="new-password" required minLength={10} className="field" value={next} onChange={(e) => setNext(e.target.value)} />
      </div>
      <button type="submit" className="btn-primary">Update</button>
      {msg && <p className={`text-sm sm:col-span-3 ${msg.err ? 'text-red-600' : 'text-emerald-700'}`}>{msg.t}</p>}
    </form>
  );
}
