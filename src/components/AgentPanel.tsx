import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Loader2, Send, Sparkles, X } from 'lucide-react';
import { usePathPilot } from '../context/PathPilotContext';

interface AgentPanelProps {
  mode: 'rail' | 'drawer';
  onClose?: () => void;
}

export const AgentPanel: React.FC<AgentPanelProps> = ({ mode, onClose }) => {
  const {
    state,
    selectedCareer,
    buildContextSummary,
    appendChatMessage,
    updateChatMessageContent,
    requestCareerSwitch,
    setActiveSection,
  } = usePathPilot();

  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.chatMessages.length, streaming]);

  const quickPrompts = selectedCareer
    ? [
        `How do I explain ${selectedCareer.streamAfter10th} to my parents?`,
        'What should I do in just 30 minutes today?',
        'What if I decide to switch my career path later?',
      ]
    : [
        'I am confused between MPC, BiPC, and Commerce after Class 10.',
        'How does PathPilot work for Indian students?',
      ];

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || streaming) return;

    setErrorMsg(null);
    setInput('');

    const userMsgId = `u-${Date.now()}`;
    const assistantMsgId = `a-${Date.now() + 1}`;

    appendChatMessage({
      id: userMsgId,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    });

    appendChatMessage({
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
    });

    setStreaming(true);

    try {
      const res = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: state.chatMessages.slice(-8).map((m) => ({
            role: m.role,
            content: m.content,
          })),
          contextSummary: buildContextSummary(),
          language: state.language,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Could not reach PathPilot mentor.');
      }

      const reader = res.body?.getReader();
      if (!reader) {
        throw new Error('Streaming is unavailable in this browser.');
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split('\n\n');
        buffer = lines.pop() ?? '';

        for (const block of lines) {
          const dataLine = block
            .split('\n')
            .find((line) => line.startsWith('data: '));
          if (!dataLine) continue;

          const payloadStr = dataLine.slice(6).trim();
          if (!payloadStr) continue;
          const payload = JSON.parse(payloadStr) as {
            delta?: string;
            done?: boolean;
            error?: string;
          };

          if (payload.error) {
            throw new Error(payload.error);
          }
          if (payload.delta) {
            accumulated += payload.delta;
            updateChatMessageContent(assistantMsgId, accumulated);
          }
        }
      }

      if (!accumulated) {
        updateChatMessageContent(
          assistantMsgId,
          'I heard you—could you rephrase that slightly so I can give you a specific step?'
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong.';
      setErrorMsg(msg);
      updateChatMessageContent(
        assistantMsgId,
        `Sorry, I hit a snag: ${msg}`
      );
    } finally {
      setStreaming(false);
    }
  };

  const alternativeCareer = state.recommendedCareers.find(
    (c) => c.id !== state.selectedCareerId
  );

  return (
    <aside
      aria-label="PathPilot Personal AI Career Agent"
      className={
        mode === 'rail'
          ? 'flex flex-col h-[calc(100vh-8.5rem)] sticky top-24 rounded-2xl border border-slate-200 bg-white overflow-hidden'
          : 'flex flex-col h-full bg-white'
      }
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-slate-50/70">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-indigo-600 shrink-0" />
            <h2 className="text-sm font-semibold text-slate-900 truncate">PathPilot Mentor</h2>
          </div>
          <p className="text-xs text-slate-500 truncate mt-0.5">
            {selectedCareer
              ? `Context: ${selectedCareer.title} · ${state.streak.count}d streak`
              : `Context: ${state.studentName} · Class 10 Discovery`}
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveSection('agent');
              onClose?.();
            }}
            className="min-h-[36px] px-2.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors whitespace-nowrap"
          >
            Weekly Plan
          </button>
          {mode === 'drawer' && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close PathPilot Mentor"
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {state.chatMessages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  isUser
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-800 border border-slate-200/70'
                }`}
              >
                {msg.content || (
                  <span className="inline-flex items-center gap-2 text-slate-500 text-xs">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Thinking with your profile…
                  </span>
                )}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Quick Prompts & Safe Control Action */}
      <div className="px-4 py-2.5 border-t border-slate-100 space-y-2 bg-slate-50/50">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {quickPrompts.map((q) => (
            <button
              key={q}
              type="button"
              disabled={streaming}
              onClick={() => sendMessage(q)}
              className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:text-indigo-700 transition-colors whitespace-nowrap shrink-0"
            >
              {q}
            </button>
          ))}
        </div>

        {alternativeCareer && (
          <button
            type="button"
            onClick={() => requestCareerSwitch(alternativeCareer.id)}
            className="w-full text-left text-xs text-slate-600 hover:text-indigo-700 flex items-center justify-between py-1"
          >
            <span>Compare switching to {alternativeCareer.title} (asks confirmation)</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" />
          </button>
        )}

        {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="p-3 border-t border-slate-200 bg-white flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask anything, ${state.studentName}…`}
          disabled={streaming}
          className="flex-1 min-h-[44px] rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
        />
        <button
          type="submit"
          disabled={streaming || !input.trim()}
          aria-label="Send message to PathPilot Mentor"
          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-40 transition-colors shrink-0"
        >
          {streaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </button>
      </form>
    </aside>
  );
};
