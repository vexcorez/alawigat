'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUp, RotateCcw, Square, Sparkles, BookOpen } from 'lucide-react';
import type { TutorMessage } from '@/lib/alawi-ai';
import TutorResponse from '@/components/practice/TutorResponse';
import { TurtleMascot } from '@/components/ui/OwlLogo';
import { readTutorEvents } from '@/lib/tutor-stream';
import styles from '@/components/practice/AlawiAI.module.css';

const QUICK_PROMPTS = [
  'Explain this lesson from scratch',
  'Walk through all Qiyas formats',
  'Give me a harder variant to solve',
  'What traps make students fail this?',
  'Quiz me on 1 exam question',
];

export default function LearnAlawiAI({
  lessonId,
  chapterId,
  lessonTitle,
  externalPrompt,
}: {
  lessonId: string;
  chapterId?: string;
  lessonTitle: string;
  externalPrompt?: { text: string; nonce: number } | null;
}) {
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const controller = useRef<AbortController | null>(null);
  const pending = useRef(false);
  const lastHandledNonce = useRef<number | null>(null);
  const conversationRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => () => controller.current?.abort(), []);

  useEffect(() => {
    if (conversationRef.current) {
      conversationRef.current.scrollTop = conversationRef.current.scrollHeight;
    }
  }, [messages.length, busy]);

  const send = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text || pending.current) return;
      pending.current = true;
      const next: TutorMessage[] = [...messages, { role: 'user', content: text }];
      setMessages(next);
      setDraft('');
      setError('');
      setBusy(true);
      const abort = new AbortController();
      controller.current = abort;
      let answer = '';
      let lastPaint = 0;
      const paint = () => {
        setMessages([...next, { role: 'assistant', content: answer }]);
        lastPaint = Date.now();
      };

      try {
        const response = await fetch('/api/learn-ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/x-ndjson' },
          signal: abort.signal,
          body: JSON.stringify({
            lessonId,
            chapterId,
            messages: next.slice(-12).map((m) => ({ ...m, content: m.content.slice(0, 4000) })),
          }),
        });

        if (!response.ok) {
          const result = await response.json().catch(() => ({}));
          throw new Error(result.error || 'Unable to connect. Please try again.');
        }

        if (response.headers.get('content-type')?.includes('application/x-ndjson')) {
          let completed = false;
          for await (const event of readTutorEvents(response)) {
            if (event.type === 'error') throw new Error(event.error);
            if (event.type === 'reset') {
              answer = '';
              setMessages(next);
            }
            if (event.type === 'delta') {
              answer += event.text;
              if (Date.now() - lastPaint >= 40) paint();
            }
            if (event.type === 'done') completed = true;
          }
          if (!completed) throw new Error('Connection interrupted. Please try again.');
        } else {
          const result = await response.json();
          answer = typeof result.answer === 'string' ? result.answer : '';
        }

        if (!answer.trim()) throw new Error('No reply received. Please try again.');
        paint();
      } catch (cause) {
        if (abort.signal.aborted && answer.trim()) {
          paint();
        } else {
          setMessages(next.slice(0, -1));
          setError(cause instanceof Error ? cause.message : 'Unable to reply right now.');
        }
      } finally {
        pending.current = false;
        controller.current = null;
        setBusy(false);
      }
    },
    [messages, lessonId, chapterId]
  );

  useEffect(() => {
    if (externalPrompt && externalPrompt.nonce !== lastHandledNonce.current) {
      lastHandledNonce.current = externalPrompt.nonce;
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      void send(externalPrompt.text);
    }
  }, [externalPrompt, send]);

  return (
    <section
      id="section-learn-ai"
      ref={sectionRef}
      className="nb-card-accent rounded-2xl overflow-hidden"
    >
      <div className="px-5 py-4 bg-[var(--accent-soft)] border-b-2 border-[var(--ink-border)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-[var(--accent)] border-2 border-[#0D120F] shadow-[2px_2px_0px_#0D120F] flex items-center justify-center p-1 shrink-0">
            <TurtleMascot variant="tutor" className="w-full h-full" animateHover={false} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm sm:text-base font-black uppercase tracking-tight text-[var(--text-primary)]">
                Alawi AI (Learn Edition)
              </h3>
              <span className="px-2 py-0.5 rounded bg-[#0D120F] text-[var(--accent)] font-mono text-[9px] font-black uppercase">
                Curriculum RAG
              </span>
            </div>
            <p className="text-[11px] font-mono font-bold text-[var(--text-muted)] truncate inline-flex items-center gap-1 max-w-full">
              <BookOpen className="w-3 h-3 shrink-0" />
              <span className="truncate">Grounded in: {lessonTitle}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {busy && (
            <button
              type="button"
              onClick={() => controller.current?.abort()}
              className="px-2.5 py-1.5 rounded-lg border-2 border-[#0D120F] bg-[var(--warm)] text-[#0D120F] font-mono text-[10px] font-black uppercase inline-flex items-center gap-1 cursor-pointer"
            >
              <Square className="w-3 h-3 fill-current" />
              <span>Stop</span>
            </button>
          )}
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                controller.current?.abort();
                setMessages([]);
                setError('');
              }}
              className="px-2.5 py-1.5 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] text-[var(--text-primary)] font-mono text-[10px] font-black uppercase inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Conversation Area */}
      <div
        ref={conversationRef}
        className="max-h-[400px] overflow-y-auto p-4 sm:p-5 space-y-4 bg-[var(--card-bg)]"
      >
        {messages.length === 0 ? (
          <div className="space-y-3">
            <p className="text-xs sm:text-sm font-medium text-[var(--text-muted)] leading-relaxed">
              Ask anything about <strong className="text-[var(--text-primary)]">{lessonTitle}</strong>, request another Qiyas question variant, or drill the exact traps students miss. I pull directly from your lesson tables, formats, and real question bank.
            </p>
            <div className="flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void send(q)}
                  className="px-3 py-1.5 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] hover:bg-[var(--accent)] hover:text-[#0D120F] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors tactile-press"
                >
                  <Sparkles className="w-3 h-3 text-[var(--accent-strong)]" />
                  <span>{q}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((m, idx) =>
              m.role === 'user' ? (
                <div key={idx} className={styles.userMessage}>
                  <span className={styles.messageLabel}>You</span>
                  <div className={styles.messageText}>{m.content}</div>
                </div>
              ) : (
                <div key={idx} className={styles.aiMessage}>
                  <span className={styles.messageLabel}>Alawi AI // Learn Tutor</span>
                  <div className={styles.prose}>
                    <TutorResponse text={m.content} animate={busy && idx === messages.length - 1} />
                  </div>
                </div>
              )
            )}
            {busy && messages.at(-1)?.role === 'user' && (
              <div className="font-mono text-xs font-bold text-[var(--accent-strong)]">
                Searching lesson tables &amp; drafting explanation...
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl border-2 border-[#0D120F] bg-[var(--danger-soft)] text-[var(--danger)] text-xs font-bold">
            {error}
          </div>
        )}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send(draft);
        }}
        className="p-3 sm:p-4 border-t-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] flex items-end gap-2.5"
      >
        <textarea
          rows={1}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void send(draft);
            }
          }}
          placeholder="Ask about a rule, trap, or request a new practice version..."
          className="flex-1 min-h-[42px] max-h-28 resize-none rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] px-3.5 py-2.5 text-sm font-medium text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
        />
        <button
          type="submit"
          disabled={busy || !draft.trim()}
          className="nb-btn h-[42px] px-4 rounded-xl bg-[var(--accent)] text-[#0D120F] font-mono text-xs font-black uppercase inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer shrink-0"
          aria-label="Send message to Learn AI"
        >
          <ArrowUp className="w-4 h-4" />
          <span className="hidden sm:inline">Ask</span>
        </button>
      </form>
    </section>
  );
}
