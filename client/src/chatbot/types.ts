export type Lang = 'en' | 'ta';

/**
 * Actions are plain strings so they can be stored, logged and produced by any provider:
 *   lang:en | lang:ta              choose language
 *   menu | reset                   main menu / clear conversation
 *   intent:<id>                    trigger a predefined answer
 *   lead | lead:<service title>    start enquiry flow (optionally with service pre-filled)
 *   lead:svc:<service title>       answer to the "which service" step
 *   lead:skip | lead:submit | lead:edit | lead:cancel
 *   nav:<path>                     open a page on the website
 *   wa | wa:lead                   open WhatsApp (general / with collected enquiry)
 */
export type Action = string;

export interface QuickReply {
  label: string;
  action: Action;
}

export interface BotReply {
  text: string;
  quickReplies?: QuickReply[];
  tone?: 'default' | 'success' | 'error';
}

export interface ChatMessage extends BotReply {
  id: string;
  from: 'bot' | 'user';
  at: number;
}

export type LeadStep = 'name' | 'mobile' | 'service' | 'description' | 'location' | 'email' | 'confirm' | 'submitting';

export interface LeadData {
  name: string;
  mobile: string;
  service: string;
  description: string;
  location: string;
  email: string;
}

export interface ChatState {
  lang: Lang;
  langChosen: boolean;
  mode: 'chat' | 'lead';
  step?: LeadStep;
  lead: Partial<LeadData>;
  /** consecutive messages the rules could not understand */
  misses: number;
}

export type Effect =
  | { type: 'submit'; data: LeadData; lang: Lang }
  | { type: 'navigate'; to: string }
  | { type: 'whatsapp'; text: string };

export type ChatEvent =
  | { type: 'text'; text: string }
  | { type: 'action'; action: Action }
  | { type: 'submitted'; ok: true; reference?: string }
  | { type: 'submitted'; ok: false; error: string };

export interface EngineResult {
  state: ChatState;
  replies: BotReply[];
  effects: Effect[];
  /** false when the input matched no rule (lets a future AI provider take over) */
  matched: boolean;
}

export interface EngineContext {
  settings: { phone: string; email: string; address: string; whatsapp: string; workingHours?: string };
  services: { slug: string; title: string; shortTitle?: string }[];
}
