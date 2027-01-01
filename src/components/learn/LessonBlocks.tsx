'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Check,
  Zap,
  ArrowRight,
  RotateCcw,
  AlertTriangle,
  BookOpen,
  Table2,
  Layers,
  Sparkles,
} from 'lucide-react';
import MathText from '@/components/math/MathText';
import SolutionWalkthrough from '@/components/exam/SolutionWalkthrough';
import StepVisualCard from '@/components/learn/StepVisualCard';
import { APPLE_EASE, BOUNCY_SPRING } from '@/components/ui/MotionPrimitives';
import { useQuestionStore } from '@/context/QuestionStore';
import type {
  GuidedWalkthrough,
  LessonQuizQuestion,
  LessonTable,
  QuestionFormatCard,
  TeachingStep,
} from '@/data/curriculum/types';

export function LessonTableCard({ table }: { table: LessonTable }) {
  return (
    <section className="nb-card rounded-2xl overflow-hidden">
      <div className="px-5 py-3.5 bg-[var(--panel-subtle)] border-b-2 border-[var(--ink-border)] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Table2 className="w-4 h-4 text-[var(--accent-strong)] shrink-0" />
          <h3 className="text-sm sm:text-base font-black uppercase tracking-tight text-[var(--text-primary)]">
            {table.title}
          </h3>
        </div>
        {table.subtitle && (
          <span className="font-mono text-[10px] font-bold uppercase text-[var(--text-muted)]">
            {table.subtitle}
          </span>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="border-b-2 border-[var(--ink-border)] bg-[var(--accent)] text-[#0D120F] font-mono text-[11px] font-black uppercase">
              {table.headers.map((head, i) => (
                <th
                  key={i}
                  className={`px-4 py-3 whitespace-nowrap ${i > 0 ? 'border-l-2 border-[#0D120F]' : ''}`}
                >
                  <MathText text={head} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-[var(--ink-border)] bg-[var(--card-bg)]">
            {table.rows.map((row, rIdx) => (
              <tr key={rIdx} className={rIdx % 2 === 1 ? 'bg-[var(--panel-subtle)]/35' : ''}>
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={`px-4 py-3 align-top leading-relaxed ${
                      cIdx === 0 ? 'font-extrabold text-[var(--text-primary)]' : 'font-medium text-[var(--text-primary)]'
                    } ${cIdx > 0 ? 'border-l-2 border-[var(--ink-border)]' : ''}`}
                  >
                    <MathText text={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function QuestionFormatsExplorer({
  formats,
  onAskAI,
}: {
  formats: QuestionFormatCard[];
  onAskAI?: (prompt: string) => void;
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [showAll, setShowAll] = useState(false);

  if (!formats || formats.length === 0) return null;

  const visible = showAll ? formats : [formats[Math.min(selectedIdx, formats.length - 1)]];

  return (
    <section id="section-formats" className="nb-card rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="font-mono text-xs font-extrabold uppercase tracking-wider text-[var(--accent-strong)] inline-flex items-center gap-1.5">
            <Layers className="w-4 h-4" />
            <span>[ Qiyas Question Formats ({formats.length}) ]</span>
          </div>
          <p className="text-xs text-[var(--text-muted)] font-medium">
            Every angle Qiyas uses to test this lesson. Learn to recognize the format in 3 seconds.
          </p>
        </div>

        {formats.length > 1 && (
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="px-3 py-1.5 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] font-mono text-[10px] font-black uppercase cursor-pointer"
          >
            {showAll ? 'Tab View' : 'Show All Formats'}
          </button>
        )}
      </div>

      {!showAll && formats.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {formats.map((f, idx) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`px-3 py-1.5 rounded-lg border-2 font-mono text-[11px] font-black uppercase cursor-pointer transition-all ${
                selectedIdx === idx
                  ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F] shadow-[2px_2px_0px_#0D120F]'
                  : 'bg-[var(--card-bg)] border-[var(--ink-border)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {f.formatTag}
            </button>
          ))}
        </div>
      )}

      <div className="space-y-5">
        {visible.map((fmt) => (
          <div
            key={fmt.id}
            className="rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)]/55 overflow-hidden"
          >
            <div className="px-4 py-3 bg-[var(--card-bg)] border-b-2 border-[var(--ink-border)] flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <span className="font-mono text-[10px] font-black uppercase text-[var(--accent-strong)]">
                  {fmt.formatTag}
                </span>
                <h4 className="text-base sm:text-lg font-black uppercase tracking-tight text-[var(--text-primary)]">
                  {fmt.title}
                </h4>
              </div>

              {onAskAI && (
                <button
                  type="button"
                  onClick={() =>
                    onAskAI(
                      `Break down this Qiyas question format ("${fmt.title}") with another harder practice example and explain the fastest shortcut.`
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-[var(--warm)] border-2 border-[#0D120F] text-[#0D120F] font-mono text-[10px] font-black uppercase inline-flex items-center gap-1.5 shadow-[2px_2px_0px_#0D120F] cursor-pointer tactile-press"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Ask Alawi AI</span>
                </button>
              )}
            </div>

            <div className="p-4 sm:p-5 space-y-4 text-xs sm:text-sm">
              <div className="rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] px-3.5 py-2.5">
                <span className="font-mono text-[10px] font-black uppercase text-[var(--accent-strong)] mr-1.5">
                  How to Spot:
                </span>
                <span className="font-semibold text-[var(--text-primary)]">
                  <MathText text={fmt.howToSpot} />
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="font-mono text-[10px] font-black uppercase text-[var(--text-muted)]">
                  Exam-Style Example
                </div>
                <div className="font-bold text-[var(--text-primary)] text-sm sm:text-[15px] leading-relaxed">
                  <MathText text={fmt.exampleProblem} />
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--warm)] border-2 border-[#0D120F] text-[#0D120F] font-bold">
                <span className="font-mono text-[10px] font-black uppercase mr-1.5 inline-flex items-center gap-1">
                  <Zap className="w-3 h-3 fill-current" /> Fast Move:
                </span>
                <MathText text={fmt.shortcutMove} />
              </div>

              <div className="space-y-2">
                {fmt.workedSteps.map((st, sIdx) => (
                  <div key={sIdx} className="flex items-start gap-2.5 font-medium text-[var(--text-primary)]">
                    <span className="w-5 h-5 rounded-md bg-[var(--accent)] border border-[#0D120F] text-[#0D120F] font-mono text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
                      {sIdx + 1}
                    </span>
                    <span className="flex-1 min-w-0 leading-relaxed">
                      <MathText text={st} />
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t-2 border-[var(--ink-border)]">
                <div className="text-xs font-bold text-rose-700 dark:text-rose-400 flex items-start gap-1.5 max-w-xl">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>
                    <span className="font-mono uppercase text-[10px] font-black mr-1">Trap:</span>
                    <MathText text={fmt.commonTrap} />
                  </span>
                </div>
                <span className="px-3 py-1 rounded-lg bg-[var(--accent)] border-2 border-[#0D120F] text-[#0D120F] font-mono text-xs font-black">
                  Answer: <MathText text={fmt.answer} />
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function TeachingStepCard({
  step,
  index,
  total,
}: {
  step: TeachingStep;
  index: number;
  total: number;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.26, ease: APPLE_EASE }}
      className="nb-card rounded-2xl p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--accent)] border-2 border-[#0D120F] text-[#0D120F] font-mono text-[10px] font-black uppercase tracking-wider">
          Idea {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
      </div>

      <h3 className="text-lg sm:text-xl font-black uppercase tracking-tight text-[var(--text-primary)]">
        {step.title}
      </h3>

      <p className="text-sm sm:text-[15px] text-[var(--text-primary)] leading-relaxed font-medium">
        <MathText text={step.explanation} />
      </p>

      {step.formula && (
        <div className="rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] px-4 py-4 space-y-2 overflow-x-auto">
          <div className="font-mono text-[10px] font-extrabold uppercase tracking-wider text-[var(--accent-strong)]">
            [ Key Formula ]
          </div>
          <div className="text-center text-base sm:text-lg font-bold text-[var(--text-primary)]">
            <MathText text={`$$${step.formula.expression}$$`} displayMode />
          </div>
          {step.formula.note && (
            <p className="text-xs text-[var(--text-muted)] font-medium text-center">
              <MathText text={step.formula.note} />
            </p>
          )}
        </div>
      )}

      {step.visual && <StepVisualCard visual={step.visual} />}

      {/* Concrete Mini-Example */}
      <div className="rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] overflow-hidden">
        <div className="px-4 py-2 bg-[var(--panel-subtle)] border-b-2 border-[var(--ink-border)] font-mono text-[10px] font-black uppercase tracking-wider text-[var(--text-muted)]">
          Quick Example
        </div>
        <div className="p-4 space-y-2 text-sm">
          <div className="font-bold text-[var(--text-primary)]">
            <MathText text={step.miniExample.problem} />
          </div>
          <div className="pt-2 border-t border-dashed border-[var(--border-subtle)] text-[var(--text-muted)] font-medium leading-relaxed">
            <span className="font-mono text-[10px] font-black uppercase text-[var(--accent-strong)] mr-1.5">
              Solution:
            </span>
            <MathText text={step.miniExample.solution} />
          </div>
        </div>
      </div>

      {step.trapWarning && (
        <div className="rounded-xl bg-[var(--warm)] border-2 border-[#0D120F] shadow-[3px_3px_0px_#0D120F] p-3.5 text-[#0D120F] text-xs sm:text-sm font-bold flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            <span className="font-mono uppercase text-[11px] font-black mr-1">Qiyas Trap:</span>
            <MathText text={step.trapWarning} />
          </span>
        </div>
      )}
    </motion.section>
  );
}

export function GuidedWalkthroughCard({ walkthrough }: { walkthrough: GuidedWalkthrough }) {
  return (
    <div className="space-y-3">
      <div className="nb-card rounded-2xl p-5 sm:p-6 space-y-2">
        <div className="font-mono text-[10px] font-black uppercase tracking-wider text-[var(--accent-strong)]">
          [ Full Worked Example ]
        </div>
        <div className="text-sm sm:text-base font-bold leading-relaxed text-[var(--text-primary)] whitespace-pre-line">
          <MathText text={walkthrough.problem} />
        </div>
      </div>

      <SolutionWalkthrough
        shortcutLabel={walkthrough.shortcutLabel}
        shortcutText={walkthrough.shortcutText}
        steps={walkthrough.steps}
        correctValue={walkthrough.correctValue}
      />
    </div>
  );
}

export function LessonQuizCard({
  lessonId,
  questions,
  onPass,
}: {
  lessonId: string;
  questions: LessonQuizQuestion[];
  onPass?: () => void;
}) {
  return <LessonQuizInner key={lessonId} questions={questions} onPass={onPass} />;
}

function LessonQuizInner({
  questions,
  onPass,
}: {
  questions: LessonQuizQuestion[];
  onPass?: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const q = questions[idx];
  const answered = selected !== null;

  const badgeTone =
    q?.difficulty === 'easy'
      ? 'bg-[var(--accent)] text-[#0D120F]'
      : q?.difficulty === 'medium'
      ? 'bg-[var(--warm)] text-[#0D120F]'
      : 'bg-rose-500 text-white';

  const handlePick = (optIdx: number) => {
    if (answered || !q) return;
    setSelected(optIdx);
    if (optIdx === q.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (idx + 1 < questions.length) {
      setIdx((i) => i + 1);
      setSelected(null);
    } else {
      setFinished(true);
      if (score >= Math.min(2, questions.length) && onPass) {
        onPass();
      }
    }
  };

  const handleReset = () => {
    setIdx(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <section className="nb-card rounded-2xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-mono text-xs font-extrabold uppercase tracking-wider text-[var(--text-primary)]">
          [ Lesson Check: Easy to Hard ]
        </div>
        {!finished && q && (
          <span
            className={`px-2.5 py-0.5 rounded-md border-2 border-[#0D120F] font-mono text-[10px] font-black uppercase ${badgeTone}`}
          >
            {q.difficulty} &middot; {idx + 1}/{questions.length}
          </span>
        )}
      </div>

      {finished ? (
        <div className="p-5 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] text-center space-y-3">
          <div className="text-2xl font-black text-[var(--text-primary)]">
            {score}/{questions.length} Correct
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] font-medium">
            {score >= Math.min(2, questions.length)
              ? 'Solid work. Lesson marked complete. Try real bank questions below or move to the next lesson.'
              : 'Review the Idea cards above and retry to lock this lesson in.'}
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="nb-btn px-4 py-2 rounded-xl bg-[var(--card-bg)] text-xs font-black uppercase inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retry Check</span>
          </button>
        </div>
      ) : (
        q && (
          <div className="space-y-4">
            {q.passage && (
              <div className="p-4 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] text-xs sm:text-sm leading-relaxed text-[var(--text-primary)] font-medium space-y-1.5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-black uppercase tracking-wider text-[var(--accent-strong)]">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Passage</span>
                </div>
                <p>
                  <MathText text={q.passage} />
                </p>
              </div>
            )}

            <div className="text-sm sm:text-base font-bold leading-relaxed text-[var(--text-primary)]">
              <MathText text={q.prompt} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {q.options.map((opt, optIdx) => {
                const isRight = optIdx === q.correctIndex;
                const isPicked = optIdx === selected;
                let style =
                  'bg-[var(--card-bg)] hover:bg-[var(--panel-subtle)] border-[var(--ink-border)] text-[var(--text-primary)]';
                if (answered && isRight) {
                  style = 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F] font-black';
                } else if (answered && isPicked && !isRight) {
                  style = 'bg-rose-500 border-[#0D120F] text-white';
                }

                return (
                  <motion.button
                    key={optIdx}
                    type="button"
                    whileTap={answered ? undefined : { scale: 0.98 }}
                    transition={BOUNCY_SPRING}
                    onClick={() => handlePick(optIdx)}
                    className={`p-3 rounded-xl border-2 text-left text-sm font-bold flex items-center justify-between gap-2 cursor-pointer transition-colors ${style}`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="font-mono text-xs opacity-75">
                        {String.fromCharCode(65 + optIdx)})
                      </span>
                      <MathText text={opt} />
                    </span>
                    {answered && isRight && <Check className="w-4 h-4 shrink-0" />}
                  </motion.button>
                );
              })}
            </div>

            {answered && (
              <div className="p-4 rounded-xl border-2 border-[#0D120F] bg-[var(--warm)] text-[#0D120F] text-xs sm:text-sm font-bold space-y-2">
                {q.shortcutHint && (
                  <div className="font-mono text-[11px] uppercase flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    <span>
                      Shortcut: <MathText text={q.shortcutHint} />
                    </span>
                  </div>
                )}
                <div>
                  <MathText text={q.explanation} />
                </div>
                <button
                  type="button"
                  onClick={handleNext}
                  className="nb-btn mt-2 px-4 py-2 rounded-lg bg-[#0D120F] text-[#F5F4EC] text-xs font-black uppercase inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{idx + 1 < questions.length ? 'Next Question' : 'See Result'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )
      )}
    </section>
  );
}

export function LessonBankPractice({
  topic,
  chapterTitle,
}: {
  topic: string;
  chapterTitle: string;
}) {
  const { questions } = useQuestionStore();

  const { sample, total } = useMemo(() => {
    const exact = questions.filter((q) => (q.topic || '').toLowerCase() === topic.toLowerCase());
    return { sample: exact.slice(0, 6), total: exact.length };
  }, [questions, topic]);

  const readableTopic = topic.replace(/_/g, ' ');

  return (
    <section className="nb-card rounded-2xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-mono text-xs font-extrabold uppercase tracking-wider text-[var(--text-primary)]">
            [ Practice Bank: {chapterTitle} ]
          </div>
          <p className="text-xs text-[var(--text-muted)] font-medium mt-0.5">
            {total} live {readableTopic} questions in the question bank ready to drill.
          </p>
        </div>

        <Link
          href={`/practice?topic=${encodeURIComponent(topic)}`}
          className="nb-btn px-3.5 py-2 rounded-xl bg-[var(--accent)] border-2 border-[#0D120F] text-[#0D120F] text-[11px] font-black uppercase inline-flex items-center gap-1.5 shadow-[3px_3px_0px_#0D120F]"
        >
          <Zap className="w-3.5 h-3.5 fill-current" />
          <span>Drill All ({total})</span>
        </Link>
      </div>

      {sample.length === 0 ? (
        <p className="text-xs sm:text-sm text-[var(--text-muted)] font-medium">
          Loading topic questions from the question bank...
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {sample.map((q, i) => (
            <Link
              key={q.id}
              href={`/practice?q=${encodeURIComponent(q.id)}`}
              className="block p-3.5 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] hover:bg-[var(--accent-soft)] transition-colors"
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="space-y-1 min-w-0">
                  <div className="font-mono text-[10px] font-black uppercase text-[var(--accent-strong)]">
                    Q{String(i + 1).padStart(2, '0')} &middot; {q.difficulty || 'medium'}
                  </div>
                  <div className="text-xs sm:text-sm font-semibold line-clamp-2 text-[var(--text-primary)]">
                    <MathText text={q.prompt || ''} />
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 shrink-0 mt-1 text-[var(--text-muted)]" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
