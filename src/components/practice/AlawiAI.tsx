'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ArrowUp, X, RotateCcw, Square, ArrowUpRight } from 'lucide-react';
import type { GATQuestion, OptionId } from '@/types/gat';
import type { TutorMessage } from '@/lib/alawi-ai';
import TutorResponse from './TutorResponse';
import { TurtleMascot } from '@/components/ui/OwlLogo';
import { TutorBulbIcon } from '@/components/ui/BrandIcons';
import { readTutorEvents } from '@/lib/tutor-stream';
import styles from './AlawiAI.module.css';

const suggestions = [
  'Show the 15-sec shortcut',
  'Give me a hint',
  'Explain step by step',
  'Why is my pick wrong?',
];

export default function AlawiAI({
  question,
  selectedOption,
}: {
  question: GATQuestion;
  selectedOption: OptionId | null;
}) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const controller = useRef<AbortController | null>(null);
  const pending = useRef(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const conversation = useRef<HTMLDivElement>(null);
  const latestReply = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const lastMessageIsAssistant = messages.at(-1)?.role === 'assistant';

  function close() {
    setOpen(false);
    document.getElementById(`${panelId}-trigger`)?.focus();
  }

  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (lastMessageIsAssistant && latestReply.current && conversation.current) {
      conversation.current.scrollTo({
        top: latestReply.current.offsetTop - 20,
        behavior: reducedMotion ? 'instant' : 'smooth',
      });
    } else {
      end.current?.scrollIntoView({
        block: 'nearest',
        behavior: reducedMotion ? 'instant' : 'smooth',
      });
    }
  }, [messages.length, lastMessageIsAssistant]);

  async function send(text: string) {
    if (!text.trim() || pending.current) return;
    pending.current = true;
    const next: TutorMessage[] = [...messages, { role: 'user', content: text.trim() }];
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
      const response = await fetch('/api/alawi-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/x-ndjson' },
        signal: abort.signal,
        body: JSON.stringify({
          question,
          selectedOption,
          messages: next.slice(-12).map((m) => ({ ...m, content: m.content.slice(0, 4000) })),
        }),
      });
      if (!response.ok) {
        const result = await response.json();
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
        if (!completed) throw new Error('The connection was interrupted. Please try again.');
      } else {
        const result = await response.json();
        answer = typeof result.answer === 'string' ? result.answer : '';
      }
      if (!answer.trim()) throw new Error('No answer received. Please try again.');
      paint();
    } catch (cause) {
      if (abort.signal.aborted && answer.trim()) paint();
      else {
        setMessages(next.slice(0, -1));
        setDraft(text);
      }
      if (!abort.signal.aborted) {
        setError(
          cause instanceof Error ? cause.message : 'Connection interrupted. Please try again.'
        );
      }
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <div className={styles.root}>
      <div className={styles.invitation}>
        <div>
          <span className={styles.eyebrow}>Alawi AI // Tutor</span>
          <p>Hint, 15s shortcut, or trap breakdown.</p>
        </div>
        <button
          id={`${panelId}-trigger`}
          type="button"
          className="nb-pill-notch-wrap inline-flex cursor-pointer"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen(!open)}
        >
          <span className="nb-chamfer bg-[#0D120F] p-[3px] inline-flex">
            <span className="nb-chamfer-inner bg-[#10E882] p-[2px] inline-flex">
              <span className="nb-chamfer-inner bg-[#0D120F] hover:bg-[#162019] text-[#F4F7F4] font-extrabold uppercase tracking-wide text-xs px-5 py-2 inline-flex items-center gap-2.5 transition-colors">
                <TurtleMascot variant="tutor" className="w-7 h-7" animateHover={false} />
                <span>{open ? 'Hide Alawi AI' : 'Ask Alawi AI'}</span>
                <ArrowUpRight size={15} className={styles.arrow} />
              </span>
            </span>
          </span>
        </button>
      </div>

      {open && (
        <section
          id={panelId}
          className={styles.panel}
          aria-label="Study Tutor"
          onKeyDown={(event) => {
            if (event.key === 'Escape') close();
          }}
        >
          <header className={styles.header}>
            <div className={styles.identity}>
              <span className={styles.orb}>
                <TurtleMascot variant="tutor" className="w-full h-full" animateHover={false} />
              </span>
              <div>
                <strong>Alawi AI</strong>
                <small>Hints &middot; 15s Shortcuts &middot; Traps</small>
              </div>
            </div>
            <div className={styles.actions}>
              <button
                type="button"
                aria-label="Start a new conversation"
                disabled={busy || messages.length === 0}
                onClick={() => {
                  setMessages([]);
                  setError('');
                  setDraft('');
                  input.current?.focus();
                }}
              >
                <RotateCcw size={16} />
              </button>
              <button type="button" aria-label="Close Study Tutor" onClick={close}>
                <X size={18} />
              </button>
            </div>
          </header>

          <div className={styles.context}>
            <span /> Focused on this question
            <span className={styles.contextTopic}>{question.topic?.replace(/_/g, ' ')}</span>
          </div>

          <div
            ref={conversation}
            className={styles.conversation}
            role="log"
            aria-live="polite"
            aria-relevant="additions"
            aria-busy={busy}
          >
            {messages.length === 0 && (
              <div className={styles.welcome}>
                <span className={styles.eyebrow}>Ask anything about this question</span>
                <h3>One nudge or the full shortcut.</h3>
                <p>
                  Grab a quick hint without spoiling the answer, ask for the 15-second trick, or check why your choice missed.
                </p>
              </div>
            )}

            {messages.map((message, index) => (
              <div
                key={index}
                ref={
                  message.role === 'assistant' && index === messages.length - 1
                    ? latestReply
                    : undefined
                }
                className={message.role === 'user' ? styles.userMessage : styles.aiMessage}
              >
                <span className={styles.messageLabel}>
                  {message.role === 'user' ? 'You' : 'Alawi AI'}
                </span>
                <div dir="auto" className={styles.messageText}>
                  {message.role === 'assistant' ? (
                    <TutorResponse text={message.content} animate={index === messages.length - 1} />
                  ) : (
                    message.content
                  )}
                </div>
              </div>
            ))}

            {busy && (
              <div className={styles.thinking} role="status">
                <span className={styles.pulse} />
                {messages.at(-1)?.role === 'assistant'
                  ? 'Writing your explanation…'
                  : 'Working through the math…'}
              </div>
            )}
            <div ref={end} />
          </div>

          {messages.length === 0 && (
            <div className={styles.suggestions}>
              {suggestions
                .filter((_, i) => i !== 3 || selectedOption)
                .map((text) => (
                  <button type="button" key={text} disabled={busy} onClick={() => void send(text)}>
                    {text}
                    <ArrowUpRight size={13} />
                  </button>
                ))}
            </div>
          )}

          {error && (
            <p role="alert" className={styles.error}>
              {error} Your message is still below if you want to resend.
            </p>
          )}

          <form
            className={styles.composer}
            onSubmit={(event) => {
              event.preventDefault();
              void send(draft);
            }}
          >
            <textarea
              ref={input}
              aria-label="Ask about this question"
              placeholder="Ask in English or Arabic…"
              value={draft}
              maxLength={4000}
              rows={2}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  void send(draft);
                }
              }}
            />
            {busy ? (
              <button type="button" aria-label="Stop response" onClick={() => controller.current?.abort()}>
                <Square size={15} />
              </button>
            ) : (
              <button type="submit" aria-label="Send message" disabled={!draft.trim()}>
                <ArrowUp size={19} />
              </button>
            )}
          </form>

          <footer className={styles.footer}>
            Tutor answers are generated by language models-double-check math steps against the solution.
            <span>Enter to send &middot; Shift + Enter for a new line</span>
          </footer>
        </section>
      )}
    </div>
  );
}
