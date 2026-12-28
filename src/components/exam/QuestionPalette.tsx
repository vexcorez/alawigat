'use client';

import { X, Bookmark, Check } from 'lucide-react';
import type { GATQuestion, ExamStateMap } from '@/types/gat';

interface QuestionPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  questions: GATQuestion[];
  currentIndex: number;
  examStates: ExamStateMap;
  onSelectQuestion: (index: number) => void;
}

export default function QuestionPalette({
  isOpen,
  onClose,
  questions,
  currentIndex,
  examStates,
  onSelectQuestion,
}: QuestionPaletteProps) {
  if (!isOpen) return null;

  const total = questions.length;
  let answeredCount = 0;
  let flaggedCount = 0;

  questions.forEach((q) => {
    const s = examStates[q.id];
    if (s?.selectedOption) answeredCount++;
    if (s?.isFlagged) flaggedCount++;
  });

  const unansweredCount = total - answeredCount;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65  animate-in fade-in">
      <div className="relative w-full max-w-lg bg-[var(--card-bg)] border-2 border-[var(--ink-border)] rounded-2xl shadow-2xl overflow-hidden flex flex-col text-[var(--text-primary)]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-2 border-[var(--ink-border)] bg-[var(--card-bg)]">
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)] tracking-tight">
              Question Navigator
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              {total} Total Questions &bull; Section 1
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-[var(--text-primary)] hover:bg-[var(--panel-subtle)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Legend */}
        <div className="grid grid-cols-3 gap-2 px-6 py-3 border-b border-[var(--ink-border)] bg-[var(--panel-subtle)]/70 text-xs font-medium">
          <div className="flex items-center gap-2 text-[var(--text-primary)]">
            <span className="w-3.5 h-3.5 rounded bg-zinc-900" />
            <span>Answered ({answeredCount})</span>
          </div>
          <div className="flex items-center gap-2 text-[var(--text-muted)]">
            <span className="w-3.5 h-3.5 rounded bg-[var(--card-bg)] border border-zinc-300" />
            <span>Unanswered ({unansweredCount})</span>
          </div>
          <div className="flex items-center gap-2 text-amber-700">
            <span className="w-3.5 h-3.5 rounded bg-amber-100 border border-amber-300 flex items-center justify-center text-[10px] text-amber-700 font-bold">
              ★
            </span>
            <span>Flagged ({flaggedCount})</span>
          </div>
        </div>

        {/* Question Grid */}
        <div className="p-6 max-h-[60vh] overflow-y-auto">
          <div className="grid grid-cols-5 sm:grid-cols-6 gap-2.5">
            {questions.map((question, idx) => {
              const state = examStates[question.id];
              const isCurrent = idx === currentIndex;
              const isAnswered = Boolean(state?.selectedOption);
              const isFlagged = Boolean(state?.isFlagged);

              let pillBg = 'bg-[var(--card-bg)] text-[var(--text-primary)] border-2 border-[var(--ink-border)] hover:border-zinc-400 hover:bg-[var(--panel-subtle)]';

              if (isAnswered) {
                pillBg = 'bg-[var(--accent)] text-[#0D120F] border-2 border-[#0D120F] font-black border-zinc-900 font-semibold';
              }

              if (isCurrent) {
                pillBg += ' ring-2 ring-zinc-900 font-bold shadow-sm';
              }

              return (
                <button
                  key={question.id}
                  type="button"
                  onClick={() => {
                    onSelectQuestion(idx);
                    onClose();
                  }}
                  className={`relative flex flex-col items-center justify-center h-12 rounded-xl border text-xs transition-all ${pillBg}`}
                >
                  {isFlagged && (
                    <span
                      title="Flagged for review"
                      className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-[10px] text-black shadow-xs font-bold"
                    >
                      ★
                    </span>
                  )}
                  <span className="text-[10px] text-zinc-400">
                    Q
                  </span>
                  <span className="text-sm font-semibold">{idx + 1}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] flex justify-between items-center text-xs text-[var(--text-muted)]">
          <span>Click any question to jump directly</span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl nb-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] font-black font-semibold transition-colors"
          >
            Resume Section
          </button>
        </div>
      </div>
    </div>
  );
}
