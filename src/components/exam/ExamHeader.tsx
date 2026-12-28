'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Clock,
  Eye,
  EyeOff,
  Bookmark,
  FileText,
  SlidersHorizontal,
  ChevronLeft,
} from 'lucide-react';
import type { ExamMode } from '@/types/gat';

interface ExamHeaderProps {
  sectionTitle?: string;
  totalQuestions: number;
  currentQuestionIndex: number;
  timeRemainingSeconds: number;
  isFlagged: boolean;
  onToggleFlag: () => void;
  onOpenFormulaSheet: () => void;
  examMode: ExamMode;
  onToggleExamMode: () => void;
  onEndSection: () => void;
}

export default function ExamHeader({
  sectionTitle = 'Qiyas Quantitative Reasoning',
  totalQuestions,
  currentQuestionIndex,
  timeRemainingSeconds,
  isFlagged,
  onToggleFlag,
  onOpenFormulaSheet,
  examMode,
  onToggleExamMode,
  onEndSection,
}: ExamHeaderProps) {
  const [showTimer, setShowTimer] = useState(true);

  const minutes = Math.floor(timeRemainingSeconds / 60);
  const seconds = timeRemainingSeconds % 60;
  const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  const isLowTime = timeRemainingSeconds <= 120;
  const isCriticalTime = timeRemainingSeconds <= 60;

  return (
    <header className="h-16 bg-[var(--card-bg)] border-b border-2 border-[var(--ink-border)] px-4 lg:px-6 flex items-center justify-between select-none shrink-0 z-30 shadow-xs">
      {/* Left: Exit to Dashboard + Section & Question Index */}
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard"
          title="Exit to Dashboard"
          className="p-2 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] hover:bg-[var(--panel-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </Link>

        <div className="flex items-center gap-2">
          <span className="flex h-2.5 w-2.5 rounded-full bg-zinc-900" />
          <h1 className="text-sm font-bold text-[var(--text-primary)] tracking-tight hidden sm:inline-block">
            {sectionTitle}
          </h1>
        </div>
        <span className="hidden md:inline-block text-xs text-zinc-300">|</span>
        <div className="px-3 py-1 rounded-full bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] text-xs font-semibold text-[var(--text-primary)]">
          Question <span className="text-[var(--text-primary)] font-bold">{currentQuestionIndex + 1}</span> of{' '}
          <span className="text-[var(--text-muted)]">{totalQuestions}</span>
        </div>
      </div>

      {/* Middle: Timer & Flag for Review */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Live Countdown Timer */}
        <div className="flex items-center gap-2 bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] px-3.5 py-1.5 rounded-xl">
          <Clock
            className={`w-4 h-4 ${
              isCriticalTime
                ? 'text-rose-600 animate-pulse'
                : isLowTime
                  ? 'text-amber-600'
                  : 'text-[var(--text-primary)]'
            }`}
          />
          {showTimer ? (
            <span
              className={`font-mono text-sm font-bold tracking-wider ${
                isCriticalTime
                  ? 'text-rose-600'
                  : isLowTime
                    ? 'text-amber-600'
                    : 'text-[var(--text-primary)]'
              }`}
            >
              {formattedTime}
            </span>
          ) : (
            <span className="font-mono text-xs text-zinc-400 tracking-wider">
              --:--
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowTimer((prev) => !prev)}
            title={showTimer ? 'Hide timer' : 'Show timer'}
            className="ml-1 p-0.5 text-zinc-400 hover:text-[var(--text-primary)] transition-colors"
          >
            {showTimer ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Flag for Review Toggle Button */}
        <button
          type="button"
          onClick={onToggleFlag}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
            isFlagged
              ? 'bg-amber-50 text-amber-900 border-amber-300'
              : 'bg-[var(--card-bg)] text-[var(--text-primary)] border-2 border-[var(--ink-border)] hover:bg-[var(--panel-subtle)]'
          }`}
        >
          <Bookmark className={`w-3.5 h-3.5 ${isFlagged ? 'fill-amber-600 text-amber-600' : ''}`} />
          <span className="hidden sm:inline">{isFlagged ? 'Flagged' : 'Flag for Review'}</span>
        </button>
      </div>

      {/* Right: Formulas, Mode Toggle & Finish */}
      <div className="flex items-center gap-2">
        {/* Formulas Button */}
        <button
          type="button"
          onClick={onOpenFormulaSheet}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--card-bg)] hover:bg-[var(--panel-subtle)] text-[var(--text-primary)] border-2 border-[var(--ink-border)] text-xs font-semibold transition-colors"
          title="Open math reference sheet"
        >
          <FileText className="w-3.5 h-3.5 text-[var(--text-muted)]" />
          <span className="hidden sm:inline">Formulas</span>
        </button>

        {/* Mode Switcher */}
        <button
          type="button"
          onClick={onToggleExamMode}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
            examMode === 'practice'
              ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
              : 'bg-[var(--accent)] text-[#0D120F] border-2 border-[#0D120F] font-black border-zinc-900'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">
            {examMode === 'practice' ? 'Practice Mode' : 'Timed Exam Mode'}
          </span>
        </button>

        {/* End Section Button */}
        <button
          type="button"
          onClick={onEndSection}
          className="px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold transition-colors"
        >
          End Test
        </button>
      </div>
    </header>
  );
}
