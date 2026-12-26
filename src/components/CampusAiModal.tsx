import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCampus } from '../context/CampusContext';
import { campusApi } from '../services/api';
import { AiChatMessage } from '../types/campus';
import { SafeImage } from './SafeImage';

export const CampusAiModal: React.FC = () => {
  const { aiOpen, closeAi, events } = useCampus();
  const navigate = useNavigate();
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<AiChatMessage[]>([
    {
      id: 'seed-u1',
      sender: 'user',
      text: 'Are there any workshops I can join tomorrow?',
    },
    {
      id: 'seed-a1',
      sender: 'ai',
      text: 'The AI & Robotics Workshop starts at 10:00 AM tomorrow in CSE Lab 302.',
      featured_event_id: 2,
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, aiOpen]);

  if (!aiOpen) return null;

  const send = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const q = input.trim();
    if (!q || sending) return;
    setInput('');
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, sender: 'user', text: q }]);
    setSending(true);
    try {
      const reply = await campusApi.askCampusAi(q);
      setMessages((prev) => [...prev, reply]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#14182B]/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={closeAi}
    >
      <div
        className="w-full max-w-[460px] bg-white rounded-3xl border border-[#E6E8F0] shadow-2xl p-6 animate-modal-in flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-2">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </span>
            <h2 className="text-[22px] font-bold tracking-tight text-[#14182B]">Campus AI</h2>
          </div>
          <button
            type="button"
            onClick={closeAi}
            className="p-1.5 rounded-lg text-[#5F657A] hover:bg-[#F7F8FC]"
            aria-label="Close Campus AI"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-[#5F657A] mb-4">
          Ask about events, lost items or how to report a problem.
        </p>

        <div className="flex-1 overflow-y-auto bg-[#F8F9FD] border border-[#ECEEF6] rounded-2xl p-4 space-y-3 min-h-[270px] max-h-[380px]">
          {messages.map((msg) => {
            if (msg.sender === 'user') {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="bg-[#5B3CE6] text-white text-sm leading-relaxed px-4 py-2.5 rounded-2xl rounded-br-md max-w-[85%]">
                    {msg.text}
                  </div>
                </div>
              );
            }
            const featuredEvent = msg.featured_event_id
              ? events.find((ev) => ev.id === msg.featured_event_id)
              : undefined;
            return (
              <div key={msg.id} className="flex justify-start">
                <div className="bg-white border border-[#E6E8F0] rounded-2xl rounded-bl-md p-3.5 max-w-[95%] space-y-3">
                  <p className="text-sm text-[#14182B] leading-relaxed">{msg.text}</p>
                  {featuredEvent && (
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-3">
                        <SafeImage
                          src={featuredEvent.image_url}
                          alt={featuredEvent.title}
                          className="w-16 h-12 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[#14182B] truncate">
                            {featuredEvent.title}
                          </div>
                          <div className="text-xs text-[#5F657A] tabular-nums">
                            {featuredEvent.short_date} · {featuredEvent.time_start}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          closeAi();
                          navigate(`/events/${featuredEvent.id}`);
                        }}
                        className="w-full py-2.5 cf-btn-soft text-xs"
                      >
                        View event
                      </button>
                    </div>
                  )}
                  {msg.featured_link && (
                    <button
                      type="button"
                      onClick={() => {
                        closeAi();
                        navigate(msg.featured_link!.to);
                      }}
                      className="w-full py-2.5 cf-btn-soft text-xs"
                    >
                      {msg.featured_link.label}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {sending && (
            <div className="text-xs text-[#7B8299] px-1">Searching campus updates…</div>
          )}
          <div ref={endRef} />
        </div>

        <form onSubmit={send} className="mt-4 relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Campus AI..."
            className="cf-input py-3 pl-4 pr-14 text-sm"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="absolute right-2 w-9 h-9 rounded-xl bg-[#5B3CE6] hover:bg-[#4D31CF] disabled:opacity-50 text-white flex items-center justify-center transition-colors"
            aria-label="Send message"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-[11px] text-[#7B8299] text-center mt-3">
          AI answers may be inaccurate. For urgent help, use Emergency.
        </p>
      </div>
    </div>
  );
};
