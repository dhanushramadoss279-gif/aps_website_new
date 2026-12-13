/**
 * APS AI Assistant – rule-based conversation engine.
 * Pure functions only: (state, event, context) → { state, replies, effects }.
 * The UI performs the effects (API submit, navigation, WhatsApp) and feeds results back in.
 */
import { normalizeIndianMobile, isEmail } from '../lib/validation';
import { findIntent, mainMenu, matchIntent, qr, SERVICE_INTENT, tr } from './intents';
import type { BotReply, ChatEvent, ChatState, EngineContext, EngineResult, Lang, LeadData, LeadStep } from './types';

export const initialState = (): ChatState => ({ lang: 'en', langChosen: false, mode: 'chat', lead: {}, misses: 0 });

const TAMIL_RX = /[஀-௿]/;
const EXIT_WORDS = /^(cancel|stop|exit|quit|menu|main menu|reset|restart|start over|ரத்து|நிறுத்து|மெனு)$/i;

export function welcome(): BotReply[] {
  return [
    {
      text: 'Welcome to APS Fabrication! How can we help you with your fabrication requirements today?',
    },
    {
      text: 'வணக்கம்! APS Fabrication-க்கு வரவேற்கிறோம். உங்களுக்கு என்ன fabrication service தேவை?',
      quickReplies: [
        { label: 'English', action: 'lang:en' },
        { label: 'தமிழ்', action: 'lang:ta' },
      ],
    },
  ];
}

/* ---------- enquiry flow prompts ---------- */
const prompts: Record<Exclude<LeadStep, 'confirm' | 'submitting'>, (l: Lang, s: ChatState, c: EngineContext) => BotReply> = {
  name: (l) => ({ text: tr(l, 'May I know your name?', 'உங்கள் பெயர் என்ன?'), quickReplies: [cancelQR(l)] }),
  mobile: (l, s) => ({
    text: tr(l, `Thanks, ${s.lead.name}! Please share your 10-digit mobile number.`, `நன்றி ${s.lead.name}! உங்கள் 10 இலக்க மொபைல் எண்ணைப் பகிரவும்.`),
    quickReplies: [cancelQR(l)],
  }),
  service: (l, _s, c) => ({
    text: tr(l, 'Which service do you need?', 'உங்களுக்கு எந்த சேவை தேவை?'),
    quickReplies: [
      ...c.services.map((sv) => ({ label: sv.shortTitle || sv.title, action: `lead:svc:${sv.title}` })),
      { label: tr(l, 'Other', 'மற்றவை'), action: 'lead:svc:Other' },
    ],
  }),
  description: (l) => ({
    text: tr(
      l,
      'Please describe your project briefly – size, design idea or material preference.',
      'உங்கள் project-ஐ சுருக்கமாக விவரிக்கவும் – அளவு, டிசைன் ஐடியா அல்லது மெட்டீரியல் விருப்பம்.',
    ),
    quickReplies: [cancelQR(l)],
  }),
  location: (l) => ({
    text: tr(l, 'Where is the project located? (Area / City)', 'Project எங்கு அமைந்துள்ளது? (பகுதி / நகரம்)'),
    quickReplies: [cancelQR(l)],
  }),
  email: (l) => ({
    text: tr(l, 'Your email address (optional) – or tap Skip.', 'உங்கள் மின்னஞ்சல் முகவரி (விருப்பத்தேர்வு) – அல்லது Skip அழுத்தவும்.'),
    quickReplies: [{ label: tr(l, 'Skip', 'தவிர்'), action: 'lead:skip' }, cancelQR(l)],
  }),
};

function cancelQR(l: Lang) {
  return { label: tr(l, 'Cancel', 'ரத்து'), action: 'lead:cancel' };
}

const ORDER: LeadStep[] = ['name', 'mobile', 'service', 'description', 'location', 'email', 'confirm'];

function nextStep(s: ChatState): LeadStep {
  for (const step of ORDER) {
    if (step === 'confirm') return 'confirm';
    if (step === 'email') {
      if (s.lead.email === undefined) return 'email';
      continue;
    }
    if (!s.lead[step as keyof LeadData]) return step;
  }
  return 'confirm';
}

function summary(l: Lang, d: Partial<LeadData>): BotReply {
  const row = (en: string, ta: string, v?: string) => `${tr(l, en, ta)}: ${v || '—'}`;
  return {
    text: [
      tr(l, 'Please confirm your details:', 'உங்கள் விவரங்களை உறுதிப்படுத்தவும்:'),
      row('Name', 'பெயர்', d.name),
      row('Mobile', 'மொபைல்', d.mobile),
      row('Service', 'சேவை', d.service),
      row('Project', 'Project', d.description),
      row('Location', 'இடம்', d.location),
      row('Email', 'மின்னஞ்சல்', d.email),
    ].join('\n'),
    quickReplies: [
      { label: tr(l, 'Submit Enquiry', 'சமர்ப்பி'), action: 'lead:submit' },
      { label: tr(l, 'Edit Details', 'திருத்து'), action: 'lead:edit' },
      cancelQR(l),
    ],
  };
}

/** Move the flow forward and ask the next question. */
function advance(s: ChatState, ctx: EngineContext, pre: BotReply[] = []): EngineResult {
  const step = nextStep(s);
  const state: ChatState = { ...s, mode: 'lead', step };
  const ask = step === 'confirm' ? summary(s.lang, s.lead) : prompts[step as keyof typeof prompts](s.lang, state, ctx);
  return { state, replies: [...pre, ask], effects: [], matched: true };
}

function startLead(s: ChatState, ctx: EngineContext, service = ''): EngineResult {
  const l = s.lang;
  const state: ChatState = { ...s, mode: 'lead', lead: service ? { service } : {}, misses: 0 };
  return advance(state, ctx, [
    {
      text: tr(
        l,
        "Great! I'll collect a few details so our team can prepare your quotation. You can type \"cancel\" anytime.",
        'சரி! உங்கள் quotation-க்காக சில விவரங்களைப் பெறுகிறேன். எப்போது வேண்டுமானாலும் "cancel" என டைப் செய்யலாம்.',
      ),
    },
  ]);
}

function toMenu(s: ChatState, text?: string): EngineResult {
  const l = s.lang;
  return {
    state: { ...s, mode: 'chat', step: undefined, lead: {}, misses: 0 },
    replies: [{ text: text ?? tr(l, 'How else can I help you?', 'வேறு எப்படி உதவலாம்?'), quickReplies: mainMenu(l) }],
    effects: [],
    matched: true,
  };
}

function leadWhatsAppText(d: Partial<LeadData>) {
  return [
    'Hello APS Fabrication, I would like a quotation.',
    `Name: ${d.name ?? ''}`,
    `Mobile: ${d.mobile ?? ''}`,
    `Service: ${d.service ?? ''}`,
    `Project: ${d.description ?? ''}`,
    `Location: ${d.location ?? ''}`,
    d.email ? `Email: ${d.email}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

/* ---------- lead-mode text handling ---------- */
function handleLeadText(s: ChatState, raw: string, ctx: EngineContext): EngineResult {
  const l = s.lang;
  const text = raw.trim();
  const invalid = (en: string, ta: string): EngineResult => ({
    state: s,
    replies: [{ text: tr(l, en, ta), tone: 'error', quickReplies: [cancelQR(l)] }],
    effects: [],
    matched: true,
  });

  switch (s.step) {
    case 'name':
      if (text.length < 2 || text.length > 60 || !/\p{L}/u.test(text) || /\d{3,}/.test(text))
        return invalid('Please enter a valid name (letters only).', 'சரியான பெயரை உள்ளிடவும் (எழுத்துகள் மட்டும்).');
      return advance({ ...s, lead: { ...s.lead, name: text } }, ctx);
    case 'mobile': {
      const m = normalizeIndianMobile(text);
      if (!m)
        return invalid(
          "That doesn't look like a valid mobile number. Please enter a 10-digit number (e.g. 98xxxxxxxx).",
          'இது சரியான மொபைல் எண் போல் தெரியவில்லை. 10 இலக்க எண்ணை உள்ளிடவும் (உ.தா. 98xxxxxxxx).',
        );
      return advance({ ...s, lead: { ...s.lead, mobile: m } }, ctx);
    }
    case 'service': {
      if (text.length < 2) return invalid('Please choose or type a service.', 'ஒரு சேவையைத் தேர்ந்தெடுக்கவும் அல்லது டைப் செய்யவும்.');
      // Map free text like "glass" to the proper service title where possible
      const hit = matchIntent(text);
      const slug = hit && Object.entries(SERVICE_INTENT).find(([, id]) => id === hit.id)?.[0];
      const title = (slug && ctx.services.find((x) => x.slug === slug)?.title) || text.slice(0, 120);
      return advance({ ...s, lead: { ...s.lead, service: title } }, ctx);
    }
    case 'description':
      if (text.length < 3)
        return invalid('Please add a few words about your project.', 'உங்கள் project பற்றி சில வார்த்தைகள் சேர்க்கவும்.');
      return advance({ ...s, lead: { ...s.lead, description: text.slice(0, 1500) } }, ctx);
    case 'location':
      if (text.length < 2) return invalid('Please enter the project location.', 'Project இடத்தை உள்ளிடவும்.');
      return advance({ ...s, lead: { ...s.lead, location: text.slice(0, 200) } }, ctx);
    case 'email':
      if (/^(skip|no|none|na|n\/a|தவிர்)$/i.test(text)) return advance({ ...s, lead: { ...s.lead, email: '' } }, ctx);
      if (!isEmail(text))
        return {
          ...invalid('Please enter a valid email address, or tap Skip.', 'சரியான மின்னஞ்சலை உள்ளிடவும், அல்லது Skip அழுத்தவும்.'),
          replies: [
            {
              text: tr(l, 'Please enter a valid email address, or tap Skip.', 'சரியான மின்னஞ்சலை உள்ளிடவும், அல்லது Skip அழுத்தவும்.'),
              tone: 'error',
              quickReplies: [{ label: tr(l, 'Skip', 'தவிர்'), action: 'lead:skip' }, cancelQR(l)],
            },
          ],
        };
      return advance({ ...s, lead: { ...s.lead, email: text.toLowerCase() } }, ctx);
    case 'confirm':
      if (/^(yes|y|ok|submit|confirm|ஆம்|சரி)$/i.test(text)) return handleAction(s, 'lead:submit', ctx);
      return { state: s, replies: [summary(l, s.lead)], effects: [], matched: true };
    case 'submitting':
      return {
        state: s,
        replies: [{ text: tr(l, 'Submitting your enquiry, please wait…', 'உங்கள் விசாரணை சமர்ப்பிக்கப்படுகிறது, காத்திருக்கவும்…') }],
        effects: [],
        matched: true,
      };
    default:
      return advance(s, ctx);
  }
}

/* ---------- actions (quick replies) ---------- */
export function handleAction(s: ChatState, action: string, ctx: EngineContext): EngineResult {
  const l = s.lang;
  const done = (state: ChatState, replies: BotReply[], effects: EngineResult['effects'] = []): EngineResult => ({
    state,
    replies,
    effects,
    matched: true,
  });

  if (action === 'lang:en' || action === 'lang:ta') {
    const lang = action.slice(5) as Lang;
    const st = { ...s, lang, langChosen: true };
    // If we were mid-enquiry, re-ask the current question in the new language
    if (s.mode === 'lead') return advance(st, ctx);
    return done(st, [
      {
        text: tr(lang, 'Great! What are you looking for today?', 'சரி! இன்று உங்களுக்கு என்ன தேவை?'),
        quickReplies: mainMenu(lang),
      },
    ]);
  }
  if (action === 'menu') return toMenu(s);
  if (action === 'reset') return { state: { ...initialState(), lang: s.lang, langChosen: s.langChosen }, replies: welcome(), effects: [], matched: true };

  if (action.startsWith('intent:')) {
    const id = action.slice(7);
    if (id.startsWith('svc-')) {
      const intentId = SERVICE_INTENT[id.slice(4)];
      const svc = ctx.services.find((x) => x.slug === id.slice(4));
      if (intentId) return replyForIntent({ ...s, mode: 'chat', step: undefined }, intentId, ctx);
      if (svc)
        return done(s, [
          {
            text: tr(l, `${svc.title}: would you like a quotation?`, `${svc.title}: quotation வேண்டுமா?`),
            quickReplies: [qr.yesQuote(l, svc.title), qr.contact(l)],
          },
        ]);
    }
    return replyForIntent({ ...s, mode: 'chat', step: undefined }, id, ctx);
  }

  if (action === 'lead') return startLead(s, ctx);
  if (action.startsWith('lead:svc:')) {
    if (s.mode !== 'lead') return startLead(s, ctx, action.slice(9));
    return advance({ ...s, lead: { ...s.lead, service: action.slice(9) } }, ctx);
  }
  if (action === 'lead:skip') {
    if (s.mode !== 'lead' || s.step !== 'email') return done(s, []);
    return advance({ ...s, lead: { ...s.lead, email: '' } }, ctx);
  }
  if (action === 'lead:edit') return startLead({ ...s, lead: {} }, ctx, '');
  if (action === 'lead:cancel')
    return toMenu(s, tr(l, 'No problem – your enquiry was cancelled. How else can I help?', 'சரி – உங்கள் விசாரணை ரத்து செய்யப்பட்டது. வேறு எப்படி உதவலாம்?'));
  if (action === 'lead:submit') {
    if (s.mode !== 'lead' || nextStep(s) !== 'confirm') return advance(s, ctx);
    return done({ ...s, step: 'submitting' }, [], [{ type: 'submit', data: s.lead as LeadData, lang: l }]);
  }
  if (action.startsWith('lead:')) return startLead(s, ctx, action.slice(5));

  if (action.startsWith('nav:')) {
    const to = action.slice(4);
    return done(s, [{ text: tr(l, 'Opening that page for you…', 'அந்தப் பக்கத்தைத் திறக்கிறேன்…'), quickReplies: mainMenu(l) }], [
      { type: 'navigate', to },
    ]);
  }

  if (action === 'wa' || action === 'wa:lead') {
    if (!ctx.settings.whatsapp)
      return done(s, [
        {
          text: tr(
            l,
            'Our WhatsApp number is not available right now. Please use the enquiry form or contact page.',
            'எங்கள் WhatsApp எண் தற்போது கிடைக்கவில்லை. விசாரணை படிவம் அல்லது தொடர்பு பக்கத்தைப் பயன்படுத்தவும்.',
          ),
          quickReplies: [qr.quote(l), { label: tr(l, 'Contact Page', 'தொடர்பு பக்கம்'), action: 'nav:/contact' }],
        },
      ]);
    const text = action === 'wa:lead' ? leadWhatsAppText(s.lead) : 'Hello APS Fabrication, I would like to enquire about a fabrication project.';
    return done(s, [{ text: tr(l, 'Opening WhatsApp…', 'WhatsApp திறக்கப்படுகிறது…') }], [{ type: 'whatsapp', text }]);
  }

  return done(s, []);
}

function replyForIntent(s: ChatState, id: string, ctx: EngineContext): EngineResult {
  if (id === 'quote') return startLead(s, ctx);
  if (id === 'whatsapp') return handleAction(s, 'wa', ctx);
  const intent = findIntent(id);
  if (!intent) return fallback(s);
  return { state: { ...s, misses: 0 }, replies: [intent.reply(s.lang, ctx)], effects: [], matched: true };
}

function fallback(s: ChatState): EngineResult {
  const l = s.lang;
  const misses = s.misses + 1;
  return {
    state: { ...s, misses },
    replies: [
      {
        text:
          misses >= 2
            ? tr(
                l,
                "I'm a simple assistant and couldn't understand that. Our team can help you directly – share your details for a callback or message us on WhatsApp.",
                'மன்னிக்கவும், புரியவில்லை. எங்கள் குழு நேரடியாக உதவும் – உங்கள் விவரங்களைப் பகிரவும் அல்லது WhatsApp-ல் செய்தி அனுப்பவும்.',
              )
            : tr(
                l,
                "Sorry, I didn't quite get that. You can ask about gates, railings, glass railings, laser cutting, furniture, prices or contact details – or choose an option below.",
                'மன்னிக்கவும், புரியவில்லை. கேட், ரெயிலிங், கண்ணாடி ரெயிலிங், லேசர் கட்டிங், பர்னிச்சர், விலை அல்லது தொடர்பு விவரங்கள் பற்றி கேட்கலாம் – அல்லது கீழே ஒன்றைத் தேர்ந்தெடுக்கவும்.',
              ),
        quickReplies: misses >= 2 ? [qr.quote(l), qr.whatsapp(l), qr.menu(l)] : mainMenu(l),
      },
    ],
    effects: [],
    matched: false,
  };
}

/* ---------- main entry ---------- */
export function reduce(s: ChatState, ev: ChatEvent, ctx: EngineContext): EngineResult {
  if (ev.type === 'action') return handleAction(s, ev.action, ctx);

  if (ev.type === 'submitted') {
    const l = s.lang;
    if (ev.ok) {
      const ref = ev.reference ? tr(l, `\nReference: ${ev.reference}`, `\nகுறிப்பு எண்: ${ev.reference}`) : '';
      return {
        state: { ...s, mode: 'chat', step: undefined, lead: {}, misses: 0 },
        replies: [
          {
            text:
              tr(
                l,
                'Thank you! Your enquiry has been submitted successfully. Our team will contact you.',
                'நன்றி! உங்கள் விசாரணை வெற்றிகரமாக பதிவு செய்யப்பட்டுள்ளது. எங்கள் குழு உங்களைத் தொடர்புகொள்ளும்.',
              ) + ref,
            tone: 'success',
            quickReplies: [qr.projects(l), qr.menu(l)],
          },
        ],
        effects: [],
        matched: true,
      };
    }
    // Never pretend it was saved
    return {
      state: { ...s, step: 'confirm' },
      replies: [
        {
          text: tr(
            l,
            `Sorry, we couldn't submit your enquiry right now. Your details have NOT been saved.\n(${ev.error})`,
            `மன்னிக்கவும், உங்கள் விசாரணையை இப்போது சமர்ப்பிக்க முடியவில்லை. உங்கள் விவரங்கள் சேமிக்கப்படவில்லை.\n(${ev.error})`,
          ),
          tone: 'error',
          quickReplies: [
            ...(ctx.settings.whatsapp ? [{ label: tr(l, 'Send via WhatsApp', 'WhatsApp-ல் அனுப்பு'), action: 'wa:lead' }] : []),
            { label: tr(l, 'Try Again', 'மீண்டும் முயற்சி'), action: 'lead:submit' },
            cancelQR(l),
          ],
        },
      ],
      effects: [],
      matched: true,
    };
  }

  // Free text
  const text = ev.text.trim();
  if (!text) return { state: s, replies: [], effects: [], matched: true };
  let st = s;
  if (!s.langChosen && TAMIL_RX.test(text)) st = { ...s, lang: 'ta', langChosen: true };

  if (EXIT_WORDS.test(text)) {
    if (/^(reset|restart|start over)$/i.test(text)) return handleAction(st, 'reset', ctx);
    return st.mode === 'lead' ? handleAction(st, 'lead:cancel', ctx) : toMenu(st);
  }
  if (st.mode === 'lead') return handleLeadText(st, text, ctx);

  const hit = matchIntent(text);
  if (!hit) return fallback(st);
  return replyForIntent(st, hit.id, ctx);
}
