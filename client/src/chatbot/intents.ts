import type { BotReply, EngineContext, Lang, QuickReply } from './types';

export const tr = (lang: Lang, en: string, ta: string) => (lang === 'ta' ? ta : en);

/* ---------- reusable quick replies ---------- */
export const qr = {
  services: (l: Lang): QuickReply => ({ label: tr(l, 'Our Services', 'எங்கள் சேவைகள்'), action: 'intent:services' }),
  quote: (l: Lang, service = ''): QuickReply => ({
    label: tr(l, 'Get a Quote', 'Quote பெற'),
    action: service ? `lead:${service}` : 'lead',
  }),
  yesQuote: (l: Lang, service = ''): QuickReply => ({
    label: tr(l, 'Yes, Get a Quote', 'ஆம், Quote பெற'),
    action: service ? `lead:${service}` : 'lead',
  }),
  projects: (l: Lang, category = ''): QuickReply => ({
    label: tr(l, 'View Projects', 'Projects பார்க்க'),
    action: `nav:/projects${category ? `?category=${category}` : ''}`,
  }),
  contact: (l: Lang): QuickReply => ({ label: tr(l, 'Contact Us', 'தொடர்பு கொள்ள'), action: 'intent:contact' }),
  whatsapp: (l: Lang): QuickReply => ({ label: tr(l, 'WhatsApp Us', 'WhatsApp'), action: 'wa' }),
  menu: (l: Lang): QuickReply => ({ label: tr(l, 'Main Menu', 'முதன்மை மெனு'), action: 'menu' }),
};

export const mainMenu = (l: Lang): QuickReply[] => [qr.services(l), qr.quote(l), qr.projects(l), qr.contact(l)];

/* ---------- intents ---------- */
export interface Intent {
  id: string;
  /** ASCII keywords match whole words (plural "s" allowed); RegExp / Tamil strings match anywhere. */
  keywords: (string | RegExp)[];
  reply: (lang: Lang, ctx: EngineContext) => BotReply;
}

const svc = {
  gates: 'Main Gates & Automatic Gates',
  ss: 'MS & Stainless Steel Railings',
  glass: 'Glass Railings',
  laser: 'Laser Cutting',
  corten: 'Corten Steel Fabrication',
  doors: 'Metal Doors',
  arch: 'Architectural Metal Works',
  furniture: 'Custom Furniture',
  sculpt: 'Metal Sculptures',
  struct: 'Custom Metal Structures',
  interior: 'Interior Fabrication',
};

/** Standard answer for a service: description + Quote / Projects / Contact */
const serviceReply =
  (service: string, category: string, en: string, ta: string) =>
  (l: Lang): BotReply => ({
    text: tr(l, en, ta),
    quickReplies: [qr.yesQuote(l, service), qr.projects(l, category), qr.contact(l)],
  });

export const INTENTS: Intent[] = [
  {
    id: 'greeting',
    keywords: ['hi', 'hello', 'hey', 'hai', 'vanakkam', 'good morning', 'good afternoon', 'good evening', 'வணக்கம்'],
    reply: (l) => ({
      text: tr(l, 'Hello! 👋 How can we help you with your fabrication requirements today?', 'வணக்கம்! 👋 உங்களுக்கு என்ன fabrication service தேவை?'),
      quickReplies: mainMenu(l),
    }),
  },
  {
    id: 'about',
    keywords: ['about', 'company', 'who are you', 'what is aps', 'about aps', 'your firm', 'பற்றி', 'நிறுவனம்'],
    reply: (l) => ({
      text: tr(
        l,
        'APS Fabrication – "Artisans of Precision Steel" – designs and fabricates main gates, stainless steel and glass railings, laser-cut work, corten steel, metal doors, custom furniture, sculptures and architectural metal works for homes and commercial spaces.',
        'APS Fabrication – "Artisans of Precision Steel" – வீடுகள் மற்றும் வணிக இடங்களுக்கு மெயின் கேட், ஸ்டீல் & கண்ணாடி ரெயிலிங், லேசர் கட்டிங், கார்டன் ஸ்டீல், மெட்டல் கதவுகள், பர்னிச்சர், சிற்பங்கள் மற்றும் கட்டிடக்கலை மெட்டல் வேலைகளை வடிவமைத்து தயாரிக்கிறது.',
      ),
      quickReplies: [qr.services(l), qr.projects(l), qr.quote(l)],
    }),
  },
  {
    id: 'services',
    keywords: ['service', 'what do you do', 'what you do', 'offer', 'work type', 'சேவை', 'சேவைகள்'],
    reply: (l, ctx) => ({
      text: tr(l, 'Here are our fabrication services. Tap one to know more:', 'எங்கள் fabrication சேவைகள் இவை. மேலும் அறிய ஒன்றைத் தேர்ந்தெடுக்கவும்:'),
      quickReplies: ctx.services.map((s) => ({ label: s.shortTitle || s.title, action: `intent:svc-${s.slug}` })),
    }),
  },
  {
    id: 'gate',
    keywords: ['gate', 'gates', 'compound', /கேட்(?!க)/, 'வாயில்'],
    reply: (l) => ({
      text: tr(
        l,
        'We provide custom gate fabrication solutions. Would you like to enquire about a main gate or an automatic gate?',
        'நாங்கள் custom கேட் fabrication செய்து தருகிறோம். மெயின் கேட் அல்லது ஆட்டோமேட்டிக் கேட் – எதைப் பற்றி அறிய விரும்புகிறீர்கள்?',
      ),
      quickReplies: [
        { label: tr(l, 'Main Gate', 'மெயின் கேட்'), action: 'intent:main-gate' },
        { label: tr(l, 'Automatic Gate', 'ஆட்டோமேட்டிக் கேட்'), action: 'intent:auto-gate' },
        qr.quote(l, svc.gates),
      ],
    }),
  },
  {
    id: 'main-gate',
    keywords: ['main gate', 'swing gate', 'sliding gate', 'entrance gate', 'front gate', 'மெயின் கேட்', 'முன் கேட்'],
    reply: serviceReply(
      svc.gates,
      'gates',
      'Our main gates are custom-made to your opening size – swing, sliding and collapsible designs in stainless steel, MS, wood-finish panels and laser-cut patterns. Would you like a quote?',
      'எங்கள் மெயின் கேட்கள் உங்கள் அளவுக்கு ஏற்ப தயாரிக்கப்படுகின்றன – ஸ்விங், ஸ்லைடிங், கொலாப்சிபிள் டிசைன்கள்; ஸ்டீல், MS, வுட்-ஃபினிஷ், லேசர் கட் பேட்டர்ன்களில். Quote வேண்டுமா?',
    ),
  },
  {
    id: 'auto-gate',
    keywords: ['automatic', 'automatic gate', 'auto gate', 'automation', 'motor', 'motorised', 'motorized', 'remote gate', 'தானியங்கி', 'ஆட்டோமேட்டிக்'],
    reply: serviceReply(
      svc.gates,
      'gates',
      'We fabricate automation-ready sliding and swing gates. Share your gate opening width and preferred style, and our team will suggest the right gate and automation setup. Would you like to submit your details?',
      'ஆட்டோமேஷனுக்கு ஏற்ற ஸ்லைடிங் மற்றும் ஸ்விங் கேட்களை தயாரிக்கிறோம். கேட் அகலம் மற்றும் விரும்பும் டிசைனைப் பகிர்ந்தால், எங்கள் குழு சரியான கேட் மற்றும் ஆட்டோமேஷனைப் பரிந்துரைக்கும். விவரங்களைச் சமர்ப்பிக்கலாமா?',
    ),
  },
  {
    id: 'ss-railing',
    keywords: ['railing', 'railings', 'handrail', 'staircase', 'stair', 'balcony', 'ss', 'stainless', 'stainless steel', 'steel railing', 'ms railing', 'brass', 'ரெயிலிங்', 'கைப்பிடி', 'படிக்கட்டு'],
    reply: serviceReply(
      svc.ss,
      'ss-railings',
      'We fabricate staircase, balcony and terrace railings in stainless steel, MS and brass/gold finishes – straight, curved or bent to suit your space. Would you like to submit your project details?',
      'படிக்கட்டு, பால்கனி, டெரஸ் ரெயிலிங்குகளை ஸ்டீல், MS மற்றும் பிராஸ்/கோல்ட் ஃபினிஷில் – நேராக, வளைவாக உங்கள் இடத்துக்கு ஏற்ப தயாரிக்கிறோம். உங்கள் project விவரங்களைச் சமர்ப்பிக்கலாமா?',
    ),
  },
  {
    id: 'glass-railing',
    keywords: ['glass', 'glass railing', 'frameless', 'toughened', 'கண்ணாடி', 'கிளாஸ்', 'கண்ணாடி ரெயிலிங்', 'கிளாஸ் ரெயிலிங்'],
    reply: serviceReply(
      svc.glass,
      'glass-railings',
      'Thank you for your interest in our glass railing service. Would you like to submit your project details?',
      'எங்கள் கண்ணாடி ரெயிலிங் சேவையில் ஆர்வம் காட்டியதற்கு நன்றி. உங்கள் project விவரங்களைச் சமர்ப்பிக்க விரும்புகிறீர்களா?',
    ),
  },
  {
    id: 'laser',
    keywords: ['laser', 'laser cutting', 'cnc', 'jali', 'cutting', 'pattern', 'name plate', 'letter box', 'லேசர்'],
    reply: serviceReply(
      svc.laser,
      'laser-cutting',
      'Our laser cutting turns any pattern into precise metal panels – gate and door inserts, jali screens, art grills, name plates and letter boxes. Would you like a quote?',
      'எங்கள் லேசர் கட்டிங் மூலம் எந்த டிசைனையும் துல்லியமான மெட்டல் பேனலாக மாற்றலாம் – கேட்/கதவு பேனல்கள், ஜாலி ஸ்கிரீன்கள், ஆர்ட் கிரில்கள், நேம் பிளேட்கள். Quote வேண்டுமா?',
    ),
  },
  {
    id: 'corten',
    keywords: ['corten', 'weathering', 'rust finish', 'cladding', 'facade', 'elevation', 'கார்டன்'],
    reply: serviceReply(
      svc.corten,
      'corten-steel',
      'We fabricate corten (weathering) steel facades, cladding, perforated screens and feature walls with a rich rust-coloured finish. Would you like a quote?',
      'கார்டன் (weathering) ஸ்டீல் முகப்பு, கிளாடிங், perforated ஸ்கிரீன்கள் மற்றும் ஃபீச்சர் சுவர்களை தயாரிக்கிறோம். Quote வேண்டுமா?',
    ),
  },
  {
    id: 'doors',
    keywords: ['door', 'doors', 'safety door', 'main door', 'கதவு', 'கதவுகள்'],
    reply: serviceReply(
      svc.doors,
      'metal-doors',
      'We build metal main doors, safety doors and decorative door frames – with wood-finish panels, decorative inserts or jali patterns. Would you like a quote?',
      'மெட்டல் மெயின் கதவுகள், சேஃப்டி கதவுகள், டெகரேட்டிவ் கதவு ஃபிரேம்களை தயாரிக்கிறோம். Quote வேண்டுமா?',
    ),
  },
  {
    id: 'furniture',
    keywords: ['furniture', 'table', 'dining', 'chair', 'sofa', 'console', 'swing', 'coffee table', 'பர்னிச்சர்', 'மேசை', 'நாற்காலி', 'சோபா'],
    reply: serviceReply(
      svc.furniture,
      'furniture',
      'We fabricate designer furniture frames – dining, coffee, side and console tables, chairs, sofa frames and swing chairs – in stainless steel with mirror, gold and rose-gold finishes. Would you like a quote?',
      'டைனிங், காஃபி, கன்சோல் டேபிள்கள், நாற்காலிகள், சோபா ஃபிரேம்கள், ஸ்விங் சேர்கள் போன்ற டிசைனர் பர்னிச்சர்களை ஸ்டீல், கோல்ட், ரோஸ்-கோல்ட் ஃபினிஷில் தயாரிக்கிறோம். Quote வேண்டுமா?',
    ),
  },
  {
    id: 'architectural',
    keywords: ['architectural', 'architecture', 'lift', 'elevator', 'skylight', 'canopy', 'pyramid', 'கட்டிடக்கலை', 'லிஃப்ட்'],
    reply: serviceReply(
      svc.arch,
      'architectural',
      'Our architectural metal works include glass lift enclosures, skylights, canopies, wall installations and other site-specific elements. Would you like to discuss your project?',
      'கண்ணாடி லிஃப்ட் என்க்ளோஷர்கள், ஸ்கைலைட்கள், கேனபிகள், சுவர் அலங்காரங்கள் போன்ற கட்டிடக்கலை மெட்டல் வேலைகளை செய்கிறோம். உங்கள் project பற்றி பேசலாமா?',
    ),
  },
  {
    id: 'sculpture',
    keywords: ['sculpture', 'sculptures', 'statue', 'art', 'artwork', 'installation', 'சிற்பம்', 'சிற்பங்கள்'],
    reply: serviceReply(
      svc.sculpt,
      'sculptures',
      'We create stainless steel and metal sculptures and art installations for campuses, lobbies, landscapes and homes. Would you like to share your concept?',
      'வளாகங்கள், லாபிகள், தோட்டங்கள், வீடுகளுக்கான ஸ்டீல் சிற்பங்கள் மற்றும் ஆர்ட் இன்ஸ்டலேஷன்களை உருவாக்குகிறோம். உங்கள் ஐடியாவைப் பகிரலாமா?',
    ),
  },
  {
    id: 'structures',
    keywords: ['structure', 'structures', 'shed', 'framework', 'platform', 'rack', 'industrial', 'warehouse', 'mezzanine', 'ஷெட்', 'ஸ்ட்ரக்சர்'],
    reply: serviceReply(
      svc.struct,
      'structures',
      'We fabricate custom steel frameworks, platforms, racks and heavy-duty stainless steel tables and benches for commercial and industrial use. Would you like a quote?',
      'வணிக மற்றும் தொழில்துறை பயன்பாட்டுக்கான ஸ்டீல் ஃபிரேம்வொர்க், பிளாட்ஃபார்ம், ரேக்குகள், ஸ்டீல் டேபிள்/பெஞ்சுகளை தயாரிக்கிறோம். Quote வேண்டுமா?',
    ),
  },
  {
    id: 'interior',
    keywords: ['interior', 'partition', 'mirror', 'mirror frame', 'pooja', 'puja', 'beading', 'இன்டீரியர்', 'பூஜை', 'பார்டிஷன்'],
    reply: serviceReply(
      svc.interior,
      'interior',
      'We fabricate decorative partitions, mirror frames, pooja room elements and metal beading in gold, rose-gold and stainless finishes. Would you like a quote?',
      'டெகரேட்டிவ் பார்டிஷன்கள், மிரர் ஃபிரேம்கள், பூஜை அறை வேலைகள், மெட்டல் பீடிங் ஆகியவற்றை கோல்ட், ரோஸ்-கோல்ட், ஸ்டீல் ஃபினிஷில் செய்கிறோம். Quote வேண்டுமா?',
    ),
  },
  {
    id: 'price',
    keywords: ['price', 'cost', 'rate', 'rates', 'how much', 'charges', 'budget', 'per sqft', 'sqft', 'விலை', 'கட்டணம்', 'எவ்வளவு', 'ரேட்'],
    reply: (l) => ({
      text: tr(
        l,
        'Pricing depends on the design, material, size and finish. Share a few details and our team will send you an accurate quotation – free of charge.',
        'விலை டிசைன், மெட்டீரியல், அளவு மற்றும் ஃபினிஷைப் பொறுத்தது. சில விவரங்களைப் பகிர்ந்தால், எங்கள் குழு சரியான quotation-ஐ இலவசமாக அனுப்பும்.',
      ),
      quickReplies: [qr.quote(l), qr.whatsapp(l), qr.menu(l)],
    }),
  },
  {
    id: 'quote',
    keywords: ['quote', 'quotation', 'estimate', 'enquiry', 'enquire', 'inquiry', 'new project', 'project enquiry', 'site visit', 'book', 'order', 'கொட்டேஷன்', 'விசாரணை', 'quotation வேண்டும்'],
    reply: () => ({ text: '' }), // handled by the engine (starts the enquiry flow)
  },
  {
    id: 'projects',
    keywords: ['projects', 'portfolio', 'previous work', 'your work', 'works', 'gallery', 'photos', 'photo', 'images', 'pictures', 'samples', 'புகைப்படம்', 'படங்கள்', 'வேலைகள்'],
    reply: (l) => ({
      text: tr(l, 'You can browse our completed works on the projects page, or see our furniture & products in the gallery.', 'எங்கள் முடிந்த வேலைகளை Projects பக்கத்திலும், பர்னிச்சர் & தயாரிப்புகளை Gallery-யிலும் பார்க்கலாம்.'),
      quickReplies: [
        qr.projects(l),
        { label: tr(l, 'Product Gallery', 'தயாரிப்பு Gallery'), action: 'nav:/gallery' },
        qr.quote(l),
      ],
    }),
  },
  {
    id: 'contact',
    keywords: ['contact', 'phone', 'call', 'number', 'mobile number', 'email', 'mail', 'address', 'location', 'where', 'office', 'visit', 'தொடர்பு', 'முகவரி', 'போன்', 'எங்கே', 'அழைக்க'],
    reply: (l, ctx) => {
      const { phone, email, address } = ctx.settings;
      const lines = [
        phone && `📞 ${phone}`,
        email && `✉️ ${email}`,
        address && `📍 ${address}`,
      ].filter(Boolean);
      return {
        text: lines.length
          ? `${tr(l, 'You can reach us here:', 'எங்களை இங்கே தொடர்பு கொள்ளலாம்:')}\n${lines.join('\n')}`
          : tr(l, 'Please use our contact page or send us your enquiry here and our team will get back to you.', 'எங்கள் தொடர்பு பக்கத்தைப் பயன்படுத்தவும் அல்லது இங்கே உங்கள் விசாரணையை அனுப்பவும்; எங்கள் குழு உங்களைத் தொடர்புகொள்ளும்.'),
        quickReplies: [
          ...(ctx.settings.whatsapp ? [qr.whatsapp(l)] : []),
          { label: tr(l, 'Contact Page', 'தொடர்பு பக்கம்'), action: 'nav:/contact' },
          qr.quote(l),
        ],
      };
    },
  },
  {
    id: 'whatsapp',
    keywords: ['whatsapp', 'whats app', 'watsapp', 'wa', 'வாட்ஸ்அப்'],
    reply: () => ({ text: '' }), // handled by the engine
  },
  {
    id: 'hours',
    keywords: ['timing', 'timings', 'hours', 'working hours', 'open', 'opening', 'holiday', 'sunday', 'நேரம்'],
    reply: (l, ctx) => ({
      text: ctx.settings.workingHours
        ? tr(l, `Our working hours: ${ctx.settings.workingHours}`, `எங்கள் வேலை நேரம்: ${ctx.settings.workingHours}`)
        : tr(l, 'Please contact us to confirm our working hours or schedule a site visit.', 'வேலை நேரத்தை உறுதிப்படுத்த அல்லது site visit திட்டமிட எங்களைத் தொடர்பு கொள்ளவும்.'),
      quickReplies: [qr.contact(l), qr.quote(l)],
    }),
  },
  {
    id: 'human',
    keywords: ['human', 'person', 'agent', 'talk to', 'speak to', 'call me', 'callback', 'call back', 'representative', 'பேச'],
    reply: (l, ctx) => ({
      text: tr(
        l,
        'Sure! Share your details and our team will call you back, or message us directly on WhatsApp.',
        'நிச்சயமாக! உங்கள் விவரங்களைப் பகிர்ந்தால் எங்கள் குழு உங்களை அழைக்கும், அல்லது WhatsApp-ல் நேரடியாக செய்தி அனுப்பலாம்.',
      ),
      quickReplies: [qr.quote(l), ...(ctx.settings.whatsapp ? [qr.whatsapp(l)] : []), qr.contact(l)],
    }),
  },
  {
    id: 'thanks',
    keywords: ['thanks', 'thank you', 'thank u', 'thx', 'ok thanks', 'நன்றி'],
    reply: (l) => ({
      text: tr(l, "You're welcome! Is there anything else I can help you with?", 'மகிழ்ச்சி! வேறு ஏதாவது உதவி வேண்டுமா?'),
      quickReplies: mainMenu(l),
    }),
  },
  {
    id: 'bye',
    keywords: ['bye', 'goodbye', 'see you', 'போய் வருகிறேன்'],
    reply: (l) => ({
      text: tr(l, 'Thank you for visiting APS Fabrication. Have a great day!', 'APS Fabrication-ஐப் பார்வையிட்டதற்கு நன்றி. இனிய நாளாக அமையட்டும்!'),
    }),
  },
];

/* ---------- matching ---------- */
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isAscii = (s: string) => /^[\x00-\x7F]*$/.test(s);

export function normalize(text: string) {
  return ` ${text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim()} `;
}

/** Score = total length of matched keywords; the longest/most specific match wins. */
export function matchIntent(text: string, intents: Intent[] = INTENTS): { id: string; score: number } | null {
  const t = normalize(text);
  let best: { id: string; score: number } | null = null;
  for (const intent of intents) {
    let score = 0;
    for (const k of intent.keywords) {
      if (k instanceof RegExp) {
        const m = t.match(k);
        if (m) score += m[0].length;
      } else if (isAscii(k)) {
        if (new RegExp(`\\s${escape(k)}(?:s|es)?\\s`).test(t)) score += k.length;
      } else if (t.includes(k)) score += k.length;
    }
    if (score > 0 && (!best || score > best.score)) best = { id: intent.id, score };
  }
  return best;
}

export const findIntent = (id: string) => INTENTS.find((i) => i.id === id);

/** service slug → intent id used for "intent:svc-<slug>" quick replies */
export const SERVICE_INTENT: Record<string, string> = {
  gates: 'gate',
  'ss-railings': 'ss-railing',
  'glass-railings': 'glass-railing',
  'laser-cutting': 'laser',
  'corten-steel': 'corten',
  'metal-doors': 'doors',
  architectural: 'architectural',
  furniture: 'furniture',
  sculptures: 'sculpture',
  structures: 'structures',
  interior: 'interior',
};
