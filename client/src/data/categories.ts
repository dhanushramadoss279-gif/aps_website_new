export const CATEGORIES: { id: string; label: string; ta: string }[] = [
  { id: 'gates', label: 'Gates', ta: 'கேட்கள்' },
  { id: 'ss-railings', label: 'SS & MS Railings', ta: 'ஸ்டீல் ரெயிலிங்' },
  { id: 'glass-railings', label: 'Glass Railings', ta: 'கண்ணாடி ரெயிலிங்' },
  { id: 'laser-cutting', label: 'Laser Cutting', ta: 'லேசர் கட்டிங்' },
  { id: 'corten-steel', label: 'Corten Steel', ta: 'கார்டன் ஸ்டீல்' },
  { id: 'metal-doors', label: 'Metal Doors', ta: 'மெட்டல் கதவுகள்' },
  { id: 'architectural', label: 'Architectural', ta: 'கட்டிடக்கலை' },
  { id: 'interior', label: 'Interior', ta: 'இன்டீரியர்' },
  { id: 'sculptures', label: 'Sculptures', ta: 'சிற்பங்கள்' },
  { id: 'structures', label: 'Structures', ta: 'ஸ்ட்ரக்சர்கள்' },
  { id: 'furniture', label: 'Furniture', ta: 'பர்னிச்சர்' },
];
export const categoryLabel = (id: string) => CATEGORIES.find((c) => c.id === id)?.label ?? id;
