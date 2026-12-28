'use client';

import {
  ChevronLeft,
  ChevronRight,
  Grid,
  Zap,
  CheckCircle,
  RotateCcw,
} from 'lucide-react';

interface ExamFooterProps {
  currentIndex: number;
  totalQuestions: number;
  hasSelectedOption: boolean;
  isChecked: boolean;
  isPracticeMode: boolean;
  showShortcut: boolean;
  onToggleShortcut: () => void;
  onCheckAnswer: () => void;
  onResetAnswer: () => void;
  onPrev: () => void;
  onNext: () => void;
  onOpenPalette: () => void;
}

export default function ExamFooter({
  currentIndex,
  totalQuestions,
  hasSelectedOption,
  isChecked,
  isPracticeMode,
  showShortcut,
  onToggleShortcut,
  onCheckAnswer,
  onResetAnswer,
  onPrev,
  onNext,
  onOpenPalette,
}: ExamFooterProps) {
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === totalQuestions - 1;

  return (
    <footer className="h-16 bg-[var(--card-bg)] border-t border-2 border-[var(--ink-border)] px-4 lg:px-8 flex items-center justify-between select-none shrink-0 z-30 shadow-xs">
      {/* Left Action: Question Grid Palette */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenPalette}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--card-bg)] hover:bg-[var(--panel-subtle)] text-[var(--text-primary)] border-2 border-[var(--ink-border)] text-xs font-semibold tracking-wide transition-colors"
        >
          <Grid className="w-4 h-4 text-[var(--text-muted)]" />
          <span>Question Grid</span>
        </button>

        <span className="hidden sm:inline-block text-xs text-[var(--text-muted)] font-medium">
          {currentIndex + 1} of {totalQuestions}
        </span>
      </div>

      {/* Middle: Practice Mode Controls (Check Answer, Speed Shortcut) */}
      <div className="flex items-center gap-2.5">
        {isPracticeMode && (
          <>
            {!isChecked ? (
              <button
                type="button"
                onClick={onCheckAnswer}
                disabled={!hasSelectedOption}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:bg-[var(--panel-subtle)] disabled:text-zinc-400 text-white font-semibold text-xs tracking-wide transition-all shadow-sm"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Verify Answer</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onResetAnswer}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--panel-subtle)] hover:bg-zinc-200 text-[var(--text-primary)] text-xs font-semibold transition-colors"
              >
                <RotateCcw className="w-4 h-4 text-[var(--text-muted)]" />
                <span>Reset</span>
              </button>
            )}

            {/* Speed Shortcut toggle in Practice Mode */}
            {isChecked && (
              <button
                type="button"
                onClick={onToggleShortcut}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                  showShortcut
                    ? 'bg-[var(--accent)] text-[#0D120F] border-2 border-[#0D120F] font-black border-zinc-900'
                    : 'bg-[var(--card-bg)] text-[var(--text-primary)] border-2 border-[var(--ink-border)] hover:bg-[var(--panel-subtle)]'
                }`}
              >
                <Zap className="w-4 h-4" />
                <span>Speed Shortcut</span>
              </button>
            )}
          </>
        )}
      </div>

      {/* Right Navigation: Previous & Next */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onPrev}
          disabled={isFirst}
          className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[var(--card-bg)] hover:bg-[var(--panel-subtle)] disabled:opacity-40 disabled:pointer-events-none text-[var(--text-primary)] border-2 border-[var(--ink-border)] text-xs font-semibold transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Previous</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          disabled={isLast}
          className="flex items-center gap-1 px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 disabled:pointer-events-none text-white text-xs font-bold tracking-wide transition-colors shadow-sm"
        >
          <span>{isLast ? 'Complete' : 'Next'}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </footer>
  );
}
