export function whatsappLink(number: string, text: string) {
  const n = (number ?? '').replace(/\D/g, '');
  if (!n) return '';
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
}
export const DEFAULT_WA_MESSAGE =
  'Hello APS Fabrication, I would like to enquire about a fabrication project.';
