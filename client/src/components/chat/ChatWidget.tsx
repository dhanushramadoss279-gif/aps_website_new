import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, Minus, RotateCcw, SendHorizontal, X } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { initialState, welcome } from '../../chatbot/engine';
import { rulesProvider, type ChatProvider } from '../../chatbot/provider';
import type { BotReply, ChatEvent, ChatMessage, ChatState, EngineContext } from '../../chatbot/types';
import { submitEnquiry } from '../../lib/api';
import { whatsappLink } from '../../lib/whatsapp';

const STORE_KEY = 'aps-chat-v1';
const provider: ChatProvider = rulesProvider;

let seq = 0;
const mk = (from: 'bot' | 'user', r: BotReply): ChatMessage => ({ ...r, from, id: `${Date.now()}-${seq++}`, at: Date.now() });

function load(): { messages: ChatMessage[]; state: ChatState } | null {
  try {
    const raw = sessionStorage.getItem(STORE_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw);
    if (!Array.isArray(v.messages) || !v.state) return null;
    // A submission can't survive a reload: fall back to the confirmation step
    if (v.state.step === 'submitting') v.state.step = 'confirm';
    return v;
  } catch {
    return null;
  }
}

export default function ChatWidget() {
  const { settings, services } = useSite();
  const navigate = useNavigate();
  const saved = useMemo(load, []);
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(saved?.messages ?? welcome().map((r) => mk('bot', r)));
  const [state, setState] = useState<ChatState>(saved?.state ?? initialState());
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState('');
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const ctx: EngineContext = useMemo(
    () => ({
      settings: { phone: settings.phone, email: settings.email, address: settings.address, whatsapp: settings.whatsapp, workingHours: settings.workingHours },
      services: services.map((s) => ({ slug: s.slug, title: s.title, shortTitle: s.shortTitle })),
    }),
    [settings, services],
  );

  useEffect(() => {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify({ messages: messages.slice(-80), state }));
    } catch {
      /* storage unavailable – conversation still works in memory */
    }
  }, [messages, state]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typing, open, minimized]);

  useEffect(() => {
    if (open && !minimized) setTimeout(() => inputRef.current?.focus(), 150);
  }, [open, minimized]);

  const dispatch = useCallback(
    async (ev: ChatEvent) => {
      setTyping(true);
      const result = await provider.respond(ev, stateRef.current, ctx);
      stateRef.current = result.state;
      setState(result.state);
      // short, natural delay before the bot "types" its answer
      await new Promise((r) => setTimeout(r, result.replies.length ? 450 : 0));
      setMessages((m) => [...m, ...result.replies.map((r) => mk('bot', r))]);
      setTyping(false);

      for (const fx of result.effects) {
        if (fx.type === 'navigate') {
          navigate(fx.to);
          if (window.innerWidth < 640) setMinimized(true);
        } else if (fx.type === 'whatsapp') {
          const href = whatsappLink(ctx.settings.whatsapp, fx.text);
          if (href) window.open(href, '_blank', 'noopener,noreferrer');
        } else if (fx.type === 'submit') {
          setTyping(true);
          try {
            const res = await submitEnquiry({
              name: fx.data.name,
              mobile: fx.data.mobile,
              email: fx.data.email || '',
              service: fx.data.service,
              location: fx.data.location,
              message: fx.data.description,
              source: 'chatbot',
              language: fx.lang,
            });
            await dispatch({ type: 'submitted', ok: true, reference: res.reference });
          } catch (e) {
            await dispatch({ type: 'submitted', ok: false, error: (e as Error).message });
          }
        }
      }
    },
    [ctx, navigate],
  );

  const sendText = (e?: FormEvent) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text || typing) return;
    setInput('');
    setMessages((m) => [...m, mk('user', { text })]);
    void dispatch({ type: 'text', text });
  };

  const tap = (label: string, action: string) => {
    if (typing) return;
    setMessages((m) => [...m, mk('user', { text: label })]);
    void dispatch({ type: 'action', action });
  };

  const reset = () => {
    const s = { ...initialState(), lang: state.lang, langChosen: state.langChosen };
    stateRef.current = s;
    setState(s);
    setMessages(welcome().map((r) => mk('bot', r)));
  };

  const switchLang = () => {
    const next = state.lang === 'en' ? 'lang:ta' : 'lang:en';
    tap(next === 'lang:ta' ? 'தமிழ்' : 'English', next);
  };

  const lastBotIdx = messages.map((m) => m.from).lastIndexOf('bot');
  const ta = state.lang === 'ta';

  return (
    <>
      {open && (
        <section
          role="dialog"
          aria-label="APS AI Assistant chat"
          lang={ta ? 'ta' : 'en'}
          className={`fixed z-50 flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-lift animate-fade-up
            right-2 left-2 sm:left-auto sm:right-6 sm:w-[370px]
            ${minimized ? 'bottom-[84px] sm:bottom-[92px]' : 'bottom-[84px] top-[76px] sm:top-auto sm:bottom-[92px] sm:h-[min(560px,calc(100vh-120px))]'}`}
        >
          <header className="flex items-center gap-2.5 bg-gradient-to-r from-sky-600 to-sky px-3.5 py-3 text-white">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/95 text-sky-700">
              <Bot className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="truncate font-display text-[15px] font-semibold text-white">APS AI Assistant</h2>
              <p className="flex items-center gap-1.5 text-[11px] text-white/90">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" aria-hidden="true" />
                {ta ? 'உடனடி பதில்' : 'Online · instant replies'}
              </p>
            </div>
            <button type="button" onClick={switchLang} className="rounded-full bg-white/20 px-2.5 py-1 text-xs font-semibold hover:bg-white/30" aria-label={ta ? 'Switch to English' : 'தமிழுக்கு மாற்று'}>
              {ta ? 'EN' : 'தமிழ்'}
            </button>
            <button type="button" onClick={reset} className="rounded-full p-1.5 hover:bg-white/20" aria-label="Reset conversation" title="Reset conversation">
              <RotateCcw className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => setMinimized((v) => !v)} className="rounded-full p-1.5 hover:bg-white/20" aria-label={minimized ? 'Expand chat' : 'Minimize chat'} aria-expanded={!minimized}>
              <Minus className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => setOpen(false)} className="rounded-full p-1.5 hover:bg-white/20" aria-label="Close chat">
              <X className="h-4 w-4" />
            </button>
          </header>

          {!minimized && (
            <>
              <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-sky-light/50 px-3 py-4" aria-live="polite">
                {messages.map((m, i) => (
                  <div key={m.id} className={`flex flex-col ${m.from === 'user' ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`max-w-[86%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed shadow-sm ${
                        m.from === 'user'
                          ? 'rounded-br-md bg-navy text-white'
                          : m.tone === 'error'
                            ? 'rounded-bl-md border border-red-200 bg-red-50 text-red-800'
                            : m.tone === 'success'
                              ? 'rounded-bl-md border border-emerald-200 bg-emerald-50 text-emerald-900'
                              : 'rounded-bl-md border border-line bg-white text-ink'
                      }`}
                    >
                      {m.text}
                    </div>
                    {m.from === 'bot' && i === lastBotIdx && m.quickReplies && m.quickReplies.length > 0 && !typing && (
                      <div className="mt-2 flex max-w-full flex-wrap gap-1.5">
                        {m.quickReplies.map((q) => (
                          <button
                            key={q.action + q.label}
                            type="button"
                            onClick={() => tap(q.label, q.action)}
                            className="rounded-full border border-sky/60 bg-white px-3 py-1.5 text-xs font-semibold text-sky-700 transition hover:bg-sky hover:text-white"
                          >
                            {q.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                {typing && (
                  <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-line bg-white px-3.5 py-3 shadow-sm w-fit" aria-label="Assistant is typing">
                    {[0, 1, 2].map((d) => (
                      <span key={d} className="typing-dot h-1.5 w-1.5 rounded-full bg-sky-700" style={{ animationDelay: `${d * 0.18}s` }} />
                    ))}
                  </div>
                )}
              </div>
              <form onSubmit={sendText} className="flex items-center gap-2 border-t border-line bg-white p-2.5">
                <label htmlFor="chat-input" className="sr-only">Type a message</label>
                <input
                  id="chat-input"
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={500}
                  autoComplete="off"
                  placeholder={ta ? 'செய்தியை டைப் செய்யவும்…' : 'Type a message…'}
                  className="field rounded-full py-2"
                />
                <button type="submit" disabled={!input.trim() || typing} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky text-white transition hover:bg-sky-600 disabled:opacity-40" aria-label="Send message">
                  <SendHorizontal className="h-4 w-4" />
                </button>
              </form>
            </>
          )}
        </section>
      )}

      <button
        type="button"
        onClick={() => {
          if (open && !minimized) setOpen(false);
          else {
            setOpen(true);
            setMinimized(false);
          }
        }}
        aria-label={open ? 'Close APS AI Assistant' : 'Open APS AI Assistant'}
        aria-expanded={open}
        className="fixed bottom-4 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-sky to-sky-700 text-white shadow-lift transition hover:scale-105 sm:bottom-6 sm:right-6 sm:h-16 sm:w-16"
      >
        {open && !minimized ? <X className="h-6 w-6" /> : <Bot className="h-7 w-7" />}
      </button>
    </>
  );
}
