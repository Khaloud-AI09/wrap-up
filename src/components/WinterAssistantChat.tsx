import React, { useEffect, useRef, useState } from 'react';
import {
  KeyRound,
  Loader2,
  MessageSquareText,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  ChatMessage,
  LayerPrediction,
  SurvivalAlert,
  WeatherData,
} from '../types/weather';
import {
  askWinterAssistant,
  isGeminiConfigured,
} from '../services/geminiService';

interface WinterAssistantChatProps {
  isOpen: boolean;
  onToggle: () => void;
  weather: WeatherData | null;
  prediction: LayerPrediction | null;
  alerts: SurvivalAlert[];
}

const QUICK_PROMPTS = [
  'Should I commute by bike at 7 PM?',
  'Will my water pipes freeze tonight?',
  'Is it safe to hike right now?',
];

export const WinterAssistantChat: React.FC<WinterAssistantChatProps> = ({
  isOpen,
  onToggle,
  weather,
  prediction,
  alerts,
}) => {
  const hasApiKey = isGeminiConfigured();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending, isOpen]);

  const sendMessage = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || sending || !hasApiKey) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setSending(true);

    try {
      const reply = await askWinterAssistant(
        trimmed,
        messages,
        weather,
        prediction,
        alerts
      );
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          text: reply,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      const message =
        err instanceof Error && err.message === 'MISSING_API_KEY'
          ? 'VITE_GEMINI_API_KEY is missing. Add it to your .env file to enable AI replies.'
          : err instanceof Error
            ? `Unable to reach Gemini right now: ${err.message}`
            : 'Unable to reach Gemini right now. Please try again.';

      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: message,
          timestamp: new Date().toISOString(),
          isError: true,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end sm:bottom-6 sm:right-6">
      {isOpen && (
        <aside
          aria-label="AI Winter Assistant"
          className="glass-card-strong mb-3 flex h-[480px] max-h-[75vh] w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-3xl"
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between border-b border-slate-200/75 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0F172A] text-white">
                <Sparkles className="h-4 w-4 text-sky-300" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-[#0F172A]">
                  AI Winter Assistant
                </h2>
                <p className="text-[11px] text-slate-500">
                  {weather
                    ? `Synced with ${weather.location.name} (${weather.current.temperature.toFixed(0)}°C)`
                    : 'Context-aware cold survival advisor'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMessages([])}
                  title="Clear chat"
                  aria-label="Clear chat"
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-900/5 hover:text-slate-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={onToggle}
                aria-label="Close AI Winter Assistant"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-900/5 hover:text-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto p-4 thin-scrollbar"
          >
            {!hasApiKey ? (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-4 text-xs text-amber-950">
                <div className="flex items-center gap-2 font-extrabold">
                  <KeyRound className="h-4 w-4 text-amber-700" />
                  <span>Gemini API Key Required</span>
                </div>
                <p className="mt-1.5 leading-relaxed text-amber-900">
                  To activate live context-aware winter advice, create a{' '}
                  <code className="rounded bg-amber-200/60 px-1 py-0.5 font-mono text-[11px]">
                    .env
                  </code>{' '}
                  file in your project root (or set an environment variable on Vercel)
                  with:
                </p>
                <pre className="mt-2 overflow-x-auto rounded-xl bg-slate-900 p-2.5 font-mono text-[11px] text-sky-200">
                  VITE_GEMINI_API_KEY=your_gemini_api_key
                </pre>
                <p className="mt-2 text-[11px] text-amber-800">
                  Restart the dev server after saving <code className="font-mono">.env</code>.
                </p>
              </div>
            ) : messages.length === 0 ? (
              <div className="space-y-3">
                <div className="rounded-2xl border border-white/90 bg-white/75 p-3.5 text-xs leading-relaxed text-slate-700">
                  Ask anything about commutes, frostbite protection, pipe freezing, or
                  mountain travel. Your live{' '}
                  <span className="font-semibold text-[#0F172A]">
                    {weather?.location.name ?? 'weather'}
                  </span>{' '}
                  telemetry and Layer-O-Meter prediction are already loaded.
                </div>
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Quick Questions
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_PROMPTS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void sendMessage(q)}
                        className="rounded-xl border border-white/90 bg-white/80 px-3 py-1.5 text-left text-xs font-semibold text-slate-700 transition hover:bg-white hover:text-[#0F172A]"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-[#0F172A] text-white'
                        : msg.isError
                          ? 'border border-rose-200 bg-rose-50 text-rose-800'
                          : 'border border-white/90 bg-white/85 text-slate-800 shadow-sm'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))
            )}

            {sending && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl border border-white/90 bg-white/85 px-3.5 py-2 text-xs font-semibold text-slate-600">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-600" />
                  <span>Analyzing winter telemetry...</span>
                </div>
              </div>
            )}
          </div>

          {/* Composer */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-slate-200/75 bg-white/50 p-3"
          >
            <div className="flex items-center gap-2 rounded-2xl border border-white/90 bg-white/85 px-3 py-1.5 focus-within:border-slate-400">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={!hasApiKey || sending}
                placeholder={
                  hasApiKey
                    ? 'Ask about commute, pipes, gear...'
                    : 'Configure VITE_GEMINI_API_KEY to chat'
                }
                className="w-full bg-transparent text-xs font-medium text-[#0F172A] placeholder:text-slate-400 focus:outline-none disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!hasApiKey || sending || !input.trim()}
                aria-label="Send message"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#0F172A] text-white transition hover:bg-slate-800 disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
        </aside>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={onToggle}
        aria-label={isOpen ? 'Minimize AI Winter Assistant' : 'Open AI Winter Assistant'}
        className="inline-flex items-center gap-2.5 rounded-2xl bg-[#0F172A] px-4 py-3 text-xs font-bold text-white shadow-lg transition hover:bg-slate-800 hover:scale-[1.02] active:scale-[0.99]"
      >
        <MessageSquareText className="h-4 w-4 text-sky-300" />
        <span>{isOpen ? 'Close Assistant' : 'AI Winter Assistant'}</span>
      </button>
    </div>
  );
};
