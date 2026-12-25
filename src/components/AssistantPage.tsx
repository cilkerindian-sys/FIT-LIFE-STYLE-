import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUp, Check, Copy, RotateCcw } from 'lucide-react';
import type { ChatMessage } from '../types';

interface AssistantPageProps {
  initialPrompt?: string | null;
  onConsumePrompt?: () => void;
}

const STARTER_PROMPTS = [
  'Give me a calm 30-minute full-body workout for my very first gym visit.',
  'What are the key safety form cues for a dumbbell goblet squat?',
  'How should I warm up safely for 5 minutes before lifting weights?',
  'How do I pick a safe starting weight on gym machines?',
  'How many rest days should a complete beginner take each week?',
];

function formatTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function renderCleanMessageText(content: string) {
  const lines = content.split('\n');
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1.5" />;
        const cleanBold = trimmed.replace(/\*\*(.*?)\*\*/g, '$1');
        if (cleanBold.startsWith('- ') || cleanBold.startsWith('* ')) {
          return (
            <div key={i} className="flex items-start gap-2.5 pl-1">
              <span aria-hidden="true" className="text-[#39FF14] mt-0.5 select-none">
                –
              </span>
              <span>{cleanBold.slice(2)}</span>
            </div>
          );
        }
        return <p key={i}>{cleanBold}</p>;
      })}
    </div>
  );
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Welcome to the GymAI Hub Assistant. Ask me any general beginner question about gym equipment, warm-ups, breathing, sets and reps, or safe exercise form. Remember to start light and stop immediately if you feel sharp pain.',
  timestamp: 'Now',
};

export function AssistantPage({ initialPrompt, onConsumePrompt }: AssistantPageProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: formatTime(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const payloadMessages = nextHistory
        .filter((m) => m.id !== 'welcome')
        .slice(-16)
        .map(({ role, content }) => ({ role, content }));

      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: payloadMessages }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!res.ok || !data.reply) {
        setError(data.error ?? 'Could not get an answer right now. Please try again.');
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.reply!,
          timestamp: formatTime(),
        },
      ]);
    } catch {
      setError('Network error while contacting the AI Gym Assistant. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialPrompt && initialPrompt.trim()) {
      setInput(initialPrompt);
      onConsumePrompt?.();
    }
  }, [initialPrompt, onConsumePrompt]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleCopy = async (msg: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopiedId(msg.id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore clipboard denial.
    }
  };

  const handleReset = () => {
    setMessages([WELCOME_MESSAGE]);
    setError(null);
    setInput('');
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-medium text-[#9AA39D] mb-2">
            AI Gym Assistant · Beginner Form &amp; Safety Guide
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#F5F7F5]">
            Ask about form, warm-ups, or routines
          </h1>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#D6DDD8] border border-[#2A332D] rounded-md hover:border-[#39FF14] hover:text-[#39FF14] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          New Chat
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar: Quick Topics + Safety Note */}
        <aside className="lg:col-span-4 space-y-5 order-2 lg:order-1">
          <div className="rounded-xl border border-[#232A25] bg-[#101311] p-5 space-y-3">
            <h2 className="text-sm font-semibold text-[#F5F7F5]">Beginner Quick Questions</h2>
            <div className="flex flex-col gap-2">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={loading}
                  onClick={() => void sendMessage(prompt)}
                  className="text-left text-xs sm:text-sm text-[#C6CEC8] px-3.5 py-2.5 rounded-md border border-[#1E2520] bg-[#0B0E0C] hover:border-[#39FF14] hover:text-[#F5F7F5] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#232A25] bg-[#101311] p-5 space-y-2.5">
            <h2 className="text-sm font-semibold text-[#F5F7F5]">Exercise Safety Guidelines</h2>
            <ul className="space-y-2 text-xs text-[#9AA39D] leading-relaxed">
              <li>Start with bodyweight or light loads while learning movement control.</li>
              <li>Stop any exercise right away if you notice sharp, pinching, or radiating pain.</li>
              <li>
                This assistant provides general educational guidance, not medical diagnosis or
                injury rehabilitation. Check with a doctor if you have health concerns.
              </li>
            </ul>
          </div>
        </aside>

        {/* Main Chat Panel */}
        <section className="lg:col-span-8 rounded-xl border border-[#232A25] bg-[#101311] flex flex-col min-h-[540px] max-h-[720px] order-1 lg:order-2">
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-2 text-xs text-[#8A948D] mb-1.5 px-1">
                    <span>{isUser ? 'You' : 'GymAI Hub Assistant'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{msg.timestamp}</span>
                  </div>
                  <div
                    className={`max-w-[90%] sm:max-w-[82%] rounded-xl px-4 py-3.5 ${
                      isUser
                        ? 'bg-[#F5F7F5] text-[#080A09]'
                        : 'bg-[#161C18] text-[#EDF1EE] border border-[#252E28]'
                    }`}
                  >
                    {renderCleanMessageText(msg.content)}
                    {!isUser && msg.id !== 'welcome' && (
                      <div className="mt-3 pt-2.5 border-t border-[#252E28] flex justify-end">
                        <button
                          type="button"
                          onClick={() => void handleCopy(msg)}
                          className="inline-flex items-center gap-1.5 text-xs text-[#9AA39D] hover:text-[#39FF14] transition-colors cursor-pointer"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#39FF14]" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copy guidance
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex flex-col items-start">
                <span className="text-xs text-[#8A948D] mb-1.5 px-1">GymAI Hub Assistant</span>
                <div className="rounded-xl px-4 py-3.5 bg-[#161C18] border border-[#252E28] text-sm text-[#9AA39D]">
                  Preparing a safe beginner response…
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-[#DC2626]/60 bg-[#2A1111] px-4 py-3 text-sm text-[#FCA5A5]"
              >
                {error}
              </div>
            )}

            <div ref={endRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-4 border-t border-[#232A25] bg-[#0C0F0D] rounded-b-xl flex items-end gap-3"
          >
            <label htmlFor="assistant-input" className="sr-only">
              Ask a beginner gym question
            </label>
            <textarea
              id="assistant-input"
              rows={2}
              maxLength={1500}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void sendMessage(input);
                }
              }}
              placeholder="Ask about an exercise, warm-up, sets and reps, or gym equipment…"
              className="flex-1 px-3.5 py-2.5 text-sm bg-[#080A09] border border-[#2A332D] rounded-md text-[#F5F7F5] placeholder-[#6B756F] focus:border-[#39FF14] resize-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send question"
              className="inline-flex items-center justify-center w-11 h-11 bg-[#39FF14] text-[#080A09] rounded-md hover:bg-[#53FF33] disabled:opacity-40 transition-colors shrink-0 cursor-pointer"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
