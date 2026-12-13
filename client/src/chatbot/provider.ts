import { reduce } from './engine';
import type { ChatEvent, ChatState, EngineContext, EngineResult } from './types';

/**
 * A ChatProvider turns an event into replies. The widget only talks to this interface.
 *
 * Today: `rulesProvider` – 100% manually programmed, no external calls, no cost.
 *
 * Future AI integration (not implemented): wrap the rules provider so that only
 * unmatched free-text questions go to an AI backend, e.g.
 *
 *   export const hybridProvider = (callAi: (q: string, lang: Lang) => Promise<string>): ChatProvider => ({
 *     async respond(ev, state, ctx) {
 *       const r = await rulesProvider.respond(ev, state, ctx);
 *       if (r.matched || ev.type !== 'text' || state.mode === 'lead') return r;
 *       const answer = await callAi(ev.text, state.lang);     // call YOUR server, never expose API keys
 *       return { ...r, matched: true, replies: [{ text: answer, quickReplies: r.replies[0]?.quickReplies }] };
 *     },
 *   });
 *
 * Keep the enquiry flow rule-based so lead capture and validation stay deterministic.
 */
export interface ChatProvider {
  respond(event: ChatEvent, state: ChatState, ctx: EngineContext): Promise<EngineResult>;
}

export const rulesProvider: ChatProvider = {
  async respond(event, state, ctx) {
    return reduce(state, event, ctx);
  },
};
