import { describe, it, expect } from 'vitest';
import { initialState, reduce, welcome } from './engine';
import { matchIntent } from './intents';
import type { ChatEvent, ChatState, EngineContext } from './types';
import services from '../data/services.json';

const ctx: EngineContext = {
  settings: { phone: '+91 90000 00000', email: 'info@example.com', address: 'Test Address', whatsapp: '919000000000' },
  services,
};
const noWa: EngineContext = { ...ctx, settings: { ...ctx.settings, whatsapp: '' } };

function run(events: ChatEvent[], c = ctx, start: ChatState = initialState()) {
  let s = start;
  let last = reduce(s, events[0], c);
  s = last.state;
  for (const e of events.slice(1)) {
    last = reduce(s, e, c);
    s = last.state;
  }
  return last;
}
const text = (t: string): ChatEvent => ({ type: 'text', text: t });
const act = (a: string): ChatEvent => ({ type: 'action', action: a });

describe('intent matching', () => {
  it.each([
    ['I need a gate.', 'gate'],
    ['I need a glass railing.', 'glass-railing'],
    ['automatic gate price', 'auto-gate'],
    ['stainless steel railing for staircase', 'ss-railing'],
    ['laser cutting designs', 'laser'],
    ['corten facade', 'corten'],
    ['dining table', 'furniture'],
    ['what is your phone number', 'contact'],
    ['how much does it cost', 'price'],
    ['can I get a quotation', 'quote'],
    ['show me your projects', 'projects'],
    ['whatsapp', 'whatsapp'],
    ['எனக்கு கேட் வேண்டும்', 'gate'],
    ['கண்ணாடி ரெயிலிங்', 'glass-railing'],
    ['விலை என்ன', 'price'],
  ])('"%s" → %s', (input, id) => expect(matchIntent(input)?.id).toBe(id));
  it('does not match "ss" inside "glass" or "art" inside "start"', () => {
    expect(matchIntent('glassy')?.id).toBeUndefined();
    expect(matchIntent('start')?.id).toBeUndefined();
  });
});

describe('conversation', () => {
  it('welcomes in both languages with a language choice', () => {
    const w = welcome();
    expect(w[0].text).toContain('Welcome to APS Fabrication!');
    expect(w[1].text).toContain('வணக்கம்');
    expect(w[1].quickReplies?.map((q) => q.action)).toEqual(['lang:en', 'lang:ta']);
  });

  it('answers the gate example with the required quick replies', () => {
    const r = run([text('I need a gate.')]);
    expect(r.replies[0].text).toBe('We provide custom gate fabrication solutions. Would you like to enquire about a main gate or an automatic gate?');
    expect(r.replies[0].quickReplies?.map((q) => q.label)).toEqual(['Main Gate', 'Automatic Gate', 'Get a Quote']);
  });

  it('answers the glass railing example', () => {
    const r = run([text('I need a glass railing.')]);
    expect(r.replies[0].text).toBe('Thank you for your interest in our glass railing service. Would you like to submit your project details?');
    expect(r.replies[0].quickReplies?.map((q) => q.label)).toEqual(['Yes, Get a Quote', 'View Projects', 'Contact Us']);
  });

  it('switches to Tamil and replies in Tamil', () => {
    const r = run([act('lang:ta'), text('gate')]);
    expect(r.state.lang).toBe('ta');
    expect(r.replies[0].text).toContain('கேட்');
  });

  it('auto-detects Tamil script', () => {
    const r = run([text('வணக்கம்')]);
    expect(r.state.lang).toBe('ta');
  });

  it('collects a full enquiry with validation and emits a submit effect', () => {
    let s = initialState();
    const step = (e: ChatEvent) => {
      const r = reduce(s, e, ctx);
      s = r.state;
      return r;
    };
    step(text('glass railing'));
    let r = step(act('lead:Glass Railings'));
    expect(s.step).toBe('name');
    r = step(text('1'));
    expect(r.replies[0].tone).toBe('error');
    step(text('Ravi Kumar'));
    expect(s.step).toBe('mobile');
    r = step(text('12345'));
    expect(r.replies[0].tone).toBe('error');
    expect(s.step).toBe('mobile');
    step(text('98765 43210'));
    expect(s.lead.mobile).toBe('+919876543210');
    // service was pre-filled, so we jump to description
    expect(s.step).toBe('description');
    step(text('Balcony railing, about 20 ft'));
    step(text('Anna Nagar, Chennai'));
    expect(s.step).toBe('email');
    r = step(text('not-an-email'));
    expect(r.replies[0].tone).toBe('error');
    step(act('lead:skip'));
    expect(s.step).toBe('confirm');
    r = step(act('lead:submit'));
    expect(r.effects[0]).toMatchObject({
      type: 'submit',
      data: { name: 'Ravi Kumar', mobile: '+919876543210', service: 'Glass Railings', location: 'Anna Nagar, Chennai', email: '' },
    });
    r = step({ type: 'submitted', ok: true, reference: 'ABC123' });
    expect(r.replies[0].text).toContain('Your enquiry has been submitted successfully');
    expect(r.replies[0].text).toContain('ABC123');
    expect(s.mode).toBe('chat');
  });

  it('asks for the service when not pre-filled and maps free text to a service', () => {
    const r = run([act('lead'), text('Meena'), text('9123456789'), text('glass')]);
    expect(r.state.lead.service).toBe('Glass Railings');
  });

  it('never claims success on failure and offers WhatsApp fallback', () => {
    let s: ChatState = { ...initialState(), mode: 'lead', step: 'submitting', lead: { name: 'A', mobile: '+919876543210', service: 'x', description: 'abc', location: 'y', email: '' } };
    const r = reduce(s, { type: 'submitted', ok: false, error: 'Server down' }, ctx);
    s = r.state;
    expect(r.replies[0].text).toContain('NOT been saved');
    expect(r.replies[0].text).not.toContain('successfully');
    expect(r.replies[0].quickReplies?.[0].action).toBe('wa:lead');
    const wa = reduce(s, act('wa:lead'), ctx);
    expect(wa.effects[0]).toMatchObject({ type: 'whatsapp' });
    expect((wa.effects[0] as { text: string }).text).toContain('+919876543210');
    // without WhatsApp configured, no WhatsApp button
    const r2 = reduce({ ...s, step: 'submitting' }, { type: 'submitted', ok: false, error: 'x' }, noWa);
    expect(r2.replies[0].quickReplies?.some((q) => q.action === 'wa:lead')).toBe(false);
  });

  it('can cancel an enquiry by typing cancel', () => {
    const r = run([act('lead'), text('Ravi'), text('cancel')]);
    expect(r.state.mode).toBe('chat');
    expect(r.state.lead).toEqual({});
  });

  it('ignores empty messages', () => {
    const r = run([text('   ')]);
    expect(r.replies).toHaveLength(0);
  });

  it('falls back and escalates after repeated misses', () => {
    const r1 = run([text('qwerty zxcv')]);
    expect(r1.matched).toBe(false);
    const r2 = reduce(r1.state, text('asdf ghjk'), ctx);
    expect(r2.replies[0].quickReplies?.map((q) => q.action)).toContain('wa');
  });

  it('shows configured contact details', () => {
    const r = run([text('contact')]);
    expect(r.replies[0].text).toContain('+91 90000 00000');
    expect(r.replies[0].text).toContain('info@example.com');
  });

  it('reset returns to the welcome message', () => {
    const r = run([text('gate'), act('reset')]);
    expect(r.replies[0].text).toContain('Welcome to APS Fabrication');
  });
});
