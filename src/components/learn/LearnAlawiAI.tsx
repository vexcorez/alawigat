'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp, RotateCcw, Square, Sparkles, X } from 'lucide-react';
import type { TutorMessage } from '@/lib/alawi-ai';
import TutorResponse from '@/components/practice/TutorResponse';
import { TurtleMascot } from '@/components/ui/OwlLogo';
import { BOUNCY_SPRING } from '@/components/ui/MotionPrimitives';
import { readTutorEvents } from '@/lib/tutor-stream';
import styles from '@/components/practice/AlawiAI.module.css';

const LESSON_QUICK_PROMPTS = [
  'Explain this simply',
  'Show all exam formats',
  'Common traps here?',
  'Quiz me on 1 question',
];

const LABS_QUICK_PROMPTS = [
  'Which lab should I try first?',
  'Explain the triangle lab',
  'Show a quick percent trick',
  'Quiz me on 1 concept',
];

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"]'));
}

export default function LearnAlawiAI({
  lessonId,
  chapterId,
  chapterNumber,
  chapterTitle,
  lessonTitle,
  viewingContext,
  externalPrompt,
  openSignal,
}: {
  lessonId: string;
  chapterId?: string;
  chapterNumber?: number;
  chapterTitle?: string;
  lessonTitle: string;
  viewingContext?: string;
  externalPrompt?: { text: string; nonce: number } | null;
  openSignal?: number;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [threads, setThreads] = useState<Record<string, TutorMessage[]>>({});
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const controller = useRef<AbortController | null>(null);
  const pending = useRef(false);
  const lastHandledNonce = useRef<number | null>(null);
  const lastOpenSignal = useRef<number | undefined>(openSignal);
  const conversationRef = useRef<HTMLDivElement>(null);

  const messages = threads[lessonId] || [];
  const quickPrompts = lessonId === '__labs__' ? LABS_QUICK_PROMPTS : LESSON_QUICK_PROMPTS;
  const contextLabel =
    lessonId === '__labs__'
      ? 'Interactive Labs'
      : chapterNumber !== undefined
      ? `Ch ${chapterNumber} · ${lessonTitle}`
      : lessonTitle;

  useEffect(() => () => controller.current?.abort(), []);

  useEffect(() => {
    if (conversationRef.current) {
      conversationRef.current.scrollTop = conversationRef.current.scrollHeight;
    }
  }, [messages.length, busy, isOpen, lessonId]);

  useEffect(() => {
    if (openSignal !== undefined && openSignal !== lastOpenSignal.current) {
      lastOpenSignal.current = openSignal;
      setIsOpen(true);
    }
  }, [openSignal]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isEditableElement(e.target)) {
        e.preventDefault();
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const setThreadMessages = useCallback((key: string, nextMessages: TutorMessage[]) => {
    setThreads((prev) => ({ ...prev, [key]: nextMessages }));
  }, []);

  const send = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text || pending.current) return;
      pending.current = true;
      const targetLessonId = lessonId;
      const current = threads[targetLessonId] || [];
      const next: TutorMessage[] = [...current, { role: 'user', content: text }];
      setThreadMessages(targetLessonId, next);
      setDraft('');
      setError('');
      setBusy(true);
      setIsOpen(true);

      const abort = new AbortController();
      controller.current = abort;
      let answer = '';
      let lastPaint = 0;
      const paint = () => {
        setThreadMessages(targetLessonId, [...next, { role: 'assistant', content: answer }]);
        lastPaint = Date.now();
      };

      const computedContext =
        viewingContext ||
        (chapterTitle ? `Chapter ${chapterNumber ?? ''}: ${chapterTitle} - ${lessonTitle}` : lessonTitle);

      try {
        const response = await fetch('/api/learn-ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/x-ndjson' },
          signal: abort.signal,
          body: JSON.stringify({
            lessonId: targetLessonId,
            chapterId,
            viewingContext: computedContext.slice(0, 300),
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
              setThreadMessages(targetLessonId, next);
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
          setThreadMessages(targetLessonId, next.slice(0, -1));
          setError(cause instanceof Error ? cause.message : 'Unable to reply right now.');
        }
      } finally {
        pending.current = false;
        controller.current = null;
        setBusy(false);
      }
    },
    [threads, lessonId, chapterId, chapterNumber, chapterTitle, lessonTitle, viewingContext, setThreadMessages]
  );

  useEffect(() => {
    if (externalPrompt && externalPrompt.nonce !== lastHandledNonce.current) {
      lastHandledNonce.current = externalPrompt.nonce;
      setIsOpen(true);
      void send(externalPrompt.text);
    }
  }, [externalPrompt, send]);

  return (
    <>
      <AnimatePresence mode="wait">
        {!isOpen ? (
          <motion.button
            key="alawi-ai-pill"
            type="button"
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            transition={BOUNCY_SPRING}
            onClick={() => setIsOpen(true)}
            aria-label="Open Alawi AI"
            className="fixed right-4 bottom-20 md:bottom-5 z-40 h-12 pl-2 pr-4 rounded-full bg-[var(--accent)] border-2 border-[#0D120F] text-[#0D120F] shadow-[4px_4px_0px_#0D120F] hover:translate-y-[-2px] active:translate-y-[1px] transition-transform inline-flex items-center gap-2 cursor-pointer"
          >
            <span className="w-8 h-8 rounded-full bg-[var(--card-bg)] border-2 border-[#0D120F] flex items-center justify-center p-0.5 shrink-0">
              <TurtleMascot variant="tutor" className="w-full h-full" animateHover={false} />
            </span>
            <span className="font-mono text-xs font-black uppercase tracking-tight">Alawi AI</span>
            <span className="w-2 h-2 rounded-full bg-[#0D120F] animate-pulse" aria-hidden="true" />
          </motion.button>
        ) : (
          <motion.aside
            key="alawi-ai-panel"
            role="dialog"
            aria-label="Alawi AI"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={BOUNCY_SPRING}
            className="fixed right-3 sm:right-5 bottom-20 md:bottom-5 z-40 w-[min(calc(100vw-1.5rem),400px)] h-[min(72dvh,540px)] flex flex-col rounded-2xl nb-card-accent overflow-hidden shadow-[6px_6px_0px_var(--shadow-ink)]"
          >
            {/* Compact Header */}
            <div className="px-3.5 py-2.5 bg-[var(--accent-soft)] border-b-2 border-[var(--ink-border)] flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[var(--accent)] border-2 border-[#0D120F] shadow-[2px_2px_0px_#0D120F] flex items-center justify-center p-0.5 shrink-0">
                  <TurtleMascot variant="tutor" className="w-full h-full" animateHover={false} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-black uppercase tracking-tight text-[var(--text-primary)] leading-tight">
                    Alawi AI
                  </h3>
                  <p className="text-[10px] font-mono font-bold text-[var(--text-muted)] truncate">
                    {contextLabel}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {busy && (
                  <button
                    type="button"
                    onClick={() => controller.current?.abort()}
                    title="Stop reply"
                    aria-label="Stop reply"
                    className="h-8 px-2 rounded-lg border-2 border-[#0D120F] bg-[var(--warm)] text-[#0D120F] font-mono text-[10px] font-black uppercase inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Square className="w-3 h-3 fill-current" />
                  </button>
                )}
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      controller.current?.abort();
                      setThreadMessages(lessonId, []);
                      setError('');
                    }}
                    title="Clear chat"
                    aria-label="Clear chat"
                    className="w-8 h-8 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] text-[var(--text-primary)] inline-flex items-center justify-center cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title="Close Alawi AI"
                  aria-label="Close Alawi AI"
                  className="w-8 h-8 rounded-lg border-2 border-[#0D120F] bg-[var(--card-bg)] text-[var(--text-primary)] hover:bg-[var(--warm)] hover:text-[#0D120F] inline-flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4 stroke-[2.5]" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div
              ref={conversationRef}
              className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-3.5 bg-[var(--card-bg)]"
            >
              {messages.length === 0 ? (
                <div className="space-y-3">
                  <p className="text-xs sm:text-[13px] font-medium text-[var(--text-muted)] leading-relaxed">
                    Ask anything about{' '}
                    <strong className="text-[var(--text-primary)]">{lessonTitle}</strong>. I can explain a rule, break down an exam format, or quiz you right here.
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {quickPrompts.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void send(q)}
                        className="px-2.5 py-1.5 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] hover:bg-[var(--accent)] hover:text-[#0D120F] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors tactile-press"
                      >
                        <Sparkles className="w-3 h-3 text-[var(--accent-strong)]" />
                        <span>{q}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {messages.map((m, idx) =>
                    m.role === 'user' ? (
                      <div key={idx} className={styles.userMessage}>
                        <span className={styles.messageLabel}>You</span>
                        <div className={styles.messageText}>{m.content}</div>
                      </div>
                    ) : (
                      <div key={idx} className={styles.aiMessage}>
                        <span className={styles.messageLabel}>Alawi AI</span>
                        <div className={styles.prose}>
                          <TutorResponse
                            text={m.content}
                            animate={busy && idx === messages.length - 1}
                          />
                        </div>
                      </div>
                    )
                  )}
                  {busy && messages.at(-1)?.role === 'user' && (
                    <div className="font-mono text-[11px] font-bold text-[var(--accent-strong)]">
                      Looking at your lesson...
                    </div>
                  )}
                </div>
              )}

              {error && (
                <div className="p-2.5 rounded-xl border-2 border-[#0D120F] bg-[var(--danger-soft)] text-[var(--danger)] text-xs font-bold">
                  {error}
                </div>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void send(draft);
              }}
              className="p-2.5 border-t-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] flex items-end gap-2 shrink-0"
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
                placeholder="Ask about this chapter..."
                className="flex-1 min-h-[40px] max-h-24 resize-none rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] px-3 py-2 text-xs sm:text-sm font-medium text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              />
              <button
                type="submit"
                disabled={busy || !draft.trim()}
                className="nb-btn h-[40px] w-[40px] rounded-xl bg-[var(--accent)] text-[#0D120F] inline-flex items-center justify-center disabled:opacity-40 cursor-pointer shrink-0"
                aria-label="Send message to Alawi AI"
              >
                <ArrowUp className="w-4 h-4 stroke-[2.5]" />
              </button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
