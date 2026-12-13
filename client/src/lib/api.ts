export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields?: Record<string, string>,
  ) {
    super(message);
  }
}

const BASE = import.meta.env.VITE_API_BASE ?? '';

export async function api<T = unknown>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, headers, ...rest } = init;
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      credentials: 'include',
      ...rest,
      headers: json !== undefined ? { 'Content-Type': 'application/json', ...headers } : headers,
      body: json !== undefined ? JSON.stringify(json) : rest.body,
    });
  } catch {
    throw new ApiError(0, 'Could not reach the server. Please check your connection or contact us on WhatsApp.');
  }
  const ct = res.headers.get('content-type') ?? '';
  const body = ct.includes('application/json') ? await res.json().catch(() => ({})) : null;
  if (!res.ok) {
    const msg =
      (body as { error?: string } | null)?.error ??
      (res.status === 404 || res.status >= 500
        ? 'Our enquiry system is not available right now. Please contact us on WhatsApp or phone.'
        : `Request failed (${res.status})`);
    throw new ApiError(res.status, msg, (body as { fields?: Record<string, string> } | null)?.fields);
  }
  if (!ct.includes('application/json')) throw new ApiError(res.status, 'Unexpected server response');
  return body as T;
}

export interface EnquiryPayload {
  name: string;
  mobile: string;
  email?: string;
  service?: string;
  location?: string;
  message?: string;
  propertyType?: string;
  budget?: string;
  timeline?: string;
  source: 'contact' | 'quote' | 'chatbot';
  language?: 'en' | 'ta';
  website?: string; // honeypot
}

export async function submitEnquiry(data: EnquiryPayload, images: File[] = []) {
  if (images.length) {
    const fd = new FormData();
    for (const [k, v] of Object.entries(data)) if (v !== undefined) fd.append(k, String(v));
    images.forEach((f) => fd.append('images', f));
    return api<{ ok: true; reference: string }>('/api/enquiries', { method: 'POST', body: fd });
  }
  return api<{ ok: true; reference: string }>('/api/enquiries', { method: 'POST', json: data });
}
