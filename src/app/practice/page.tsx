'use client';

import React, { useState, useMemo, useEffect, Suspense, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Shuffle,
  PenTool,
  CheckCircle2,
  XCircle,
  RotateCcw,
  HelpCircle,
  LayoutGrid,
  Zap,
  Clock,
  Flag,
  Bookmark,
  Check,
  X,
  AlertTriangle,
  BookOpen,
} from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import { TurtleMascot } from '@/components/ui/OwlLogo';
import { useQuestionStore } from '@/context/QuestionStore';
import type { GATQuestion, OptionId, QuestionExamState } from '@/types/gat';
import QuestionView from '@/components/exam/QuestionView';
import ReportQuestionModal from '@/components/exam/ReportQuestionModal';
import AlawiAI from '@/components/practice/AlawiAI';
import { useQuestionTime } from '@/hooks/useQuestionTime';
import { BOUNCY_SPRING } from '@/components/ui/MotionPrimitives';

const NAV_PAGE_SIZE = 50;
const GAT_PACE_TARGET_SECONDS = 60;

function PracticeContent() {
  const searchParams = useSearchParams();
  const isVaultMode = searchParams.get('mode') === 'vault';
  const isWeaknessMode = searchParams.get('mode') === 'weakness';
  const topicsParam = searchParams.get('topics');
  const countParam = Number(searchParams.get('count') || 12);
  const topicParam = searchParams.get('topic');
  const qParam = searchParams.get('q');

  const weaknessTopics = useMemo(
    () =>
      (topicsParam || '')
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
    [topicsParam]
  );

  const {
    questions,
    attempts,
    getMistakes,
    answeredCount,
    correctCount,
    incorrectCount,
    recordAttempt,
    resetPracticeScore,
    pinnedQuestionIds,
  } = useQuestionStore();

  // Compute real detected weaknesses & common mistakes from user's recorded attempts
  const { detectedWeaknesses, weaknessByTopic } = useMemo(() => {
    const qMap = new Map<string, GATQuestion>();
    for (const q of questions) qMap.set(q.id, q);

    const agg = new Map<
      string,
      { topic: string; correct: number; total: number; misses: number }
    >();

    for (const att of Object.values(attempts || {})) {
      const q = qMap.get(att.questionId);
      if (!q) continue;
      const key = (q.topic || q.category || 'general').toLowerCase();
      const entry = agg.get(key) || { topic: key, correct: 0, total: 0, misses: 0 };
      entry.total += 1;
      if (att.isCorrect) entry.correct += 1;
      else entry.misses += 1;
      agg.set(key, entry);
    }

    const list = Array.from(agg.values())
      .map((item) => ({
        ...item,
        accuracyPct: Math.round((item.correct / Math.max(item.total, 1)) * 100),
      }))
      .filter((item) => item.misses >= 2 || (item.total >= 2 && item.accuracyPct < 70))
      .sort((a, b) => a.accuracyPct - b.accuracyPct || b.misses - a.misses);

    const byTopic = new Map<string, (typeof list)[number]>();
    for (const item of list) byTopic.set(item.topic, item);

    return { detectedWeaknesses: list.slice(0, 4), weaknessByTopic: byTopic };
  }, [questions, attempts]);

  const [activeFilter, setActiveFilter] = useState<'all' | 'quantitative' | 'verbal' | 'pinned'>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'all' | 'foundation' | 'target' | 'advanced'>('all');
  const [shuffledIndices, setShuffledIndices] = useState<number[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [navPage, setNavPage] = useState(0);
  const [jumpInput, setJumpInput] = useState('');
  const [elapsedDisplay, setElapsedDisplay] = useState(0);

  const [userStates, setUserStates] = useState<Record<string, QuestionExamState>>({});
  const [showShortcut, setShowShortcut] = useState(false);
  const [isWhiteboardOpen, setIsWhiteboardOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isMobilePaletteOpen, setIsMobilePaletteOpen] = useState(false);

  useEffect(() => {
    const onScratchpadState = (e: Event) => {
      const open = Boolean((e as CustomEvent<{ open?: boolean }>).detail?.open);
      setIsWhiteboardOpen(open);
    };
    window.addEventListener('gat-scratchpad-state', onScratchpadState);
    if (searchParams.get('tool') === 'whiteboard') {
      window.dispatchEvent(new Event('open-gat-scratchpad'));
    }
    return () => window.removeEventListener('gat-scratchpad-state', onScratchpadState);
  }, [searchParams]);

  const basePool = useMemo(() => {
    if (isVaultMode) {
      const mistakes = getMistakes();
      if (mistakes.length > 0) return mistakes.map((m) => m.question);
    }
    if (isWeaknessMode && weaknessTopics.length > 0) {
      const targetCount = Math.min(Math.max(Number.isFinite(countParam) ? countParam : 12, 6), 24);
      const buckets = weaknessTopics
        .map((topicKey) => {
          const matches = questions.filter((q) => (q.topic || '').toLowerCase() === topicKey);
          const copy = [...matches];
          for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
          }
          return copy;
        })
        .filter((b) => b.length > 0);

      if (buckets.length > 0) {
        const picked: typeof questions = [];
        let round = 0;
        while (picked.length < targetCount) {
          let addedThisRound = false;
          for (const bucket of buckets) {
            if (round < bucket.length && picked.length < targetCount) {
              picked.push(bucket[round]);
              addedThisRound = true;
            }
          }
          if (!addedThisRound) break;
          round += 1;
        }
        return picked;
      }
    }
    return questions;
  }, [isVaultMode, isWeaknessMode, weaknessTopics, countParam, getMistakes, questions]);

  const filteredQuestions = useMemo(() => {
    return basePool.filter((q) => {
      if (activeFilter === 'pinned') return pinnedQuestionIds.includes(q.id);
      const matchTopic =
        !topicParam ||
        q.topic?.toLowerCase().includes(topicParam.toLowerCase()) ||
        q.category?.toLowerCase() === topicParam.toLowerCase();
      const matchCat = activeFilter === 'all' || q.category === activeFilter;
      const matchDiff = selectedDifficulty === 'all' || q.difficulty === selectedDifficulty;
      return matchTopic && matchCat && matchDiff;
    });
  }, [basePool, topicParam, activeFilter, selectedDifficulty, pinnedQuestionIds]);

  useEffect(() => {
    const indices = Array.from({ length: filteredQuestions.length }, (_, i) => i);
    if (qParam) {
      const targetIdx = filteredQuestions.findIndex((q) => q.id === qParam);
      if (targetIdx !== -1) {
        setShuffledIndices([targetIdx, ...indices.filter((i) => i !== targetIdx)]);
        setCurrentIndex(0);
        setNavPage(0);
        return;
      }
    }
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    setShuffledIndices(indices);
    setCurrentIndex(0);
    setNavPage(0);
  }, [filteredQuestions, qParam]);

  // Keep navigator page synced when moving to a new question
  useEffect(() => {
    const targetPage = Math.floor(currentIndex / NAV_PAGE_SIZE);
    setNavPage(targetPage);
  }, [currentIndex]);

  const activeQuestion: GATQuestion | undefined = useMemo(() => {
    if (filteredQuestions.length === 0) return undefined;
    const mappedIdx = shuffledIndices[currentIndex] ?? 0;
    return filteredQuestions[mappedIdx] || filteredQuestions[0];
  }, [filteredQuestions, shuffledIndices, currentIndex]);

  const currentState: QuestionExamState = useMemo(() => {
    if (!activeQuestion) {
      return {
        selectedOption: null,
        eliminatedOptions: [],
        isFlagged: false,
        isChecked: false,
        isCorrect: null,
      };
    }
    return (
      userStates[activeQuestion.id] ?? {
        selectedOption: null,
        eliminatedOptions: [],
        isFlagged: false,
        isChecked: false,
        isCorrect: null,
      }
    );
  }, [activeQuestion, userStates]);

  const questionTime = useQuestionTime(activeQuestion?.id, !currentState.isChecked);

  // Live pacing indicator vs 60s GAT benchmark
  useEffect(() => {
    setElapsedDisplay(0);
    if (!activeQuestion || currentState.isChecked) return;
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      setElapsedDisplay(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeQuestion?.id, currentState.isChecked]);

  const handleSelectOption = useCallback(
    (optId: OptionId) => {
      if (!activeQuestion || currentState.isChecked) return;
      setUserStates((prev) => ({
        ...prev,
        [activeQuestion.id]: {
          ...currentState,
          selectedOption: optId,
          isChecked: false,
          isCorrect: null,
        },
      }));
    },
    [activeQuestion, currentState]
  );

  const handleConfirmAnswer = useCallback(() => {
    if (!activeQuestion || !currentState.selectedOption || currentState.isChecked) return;
    const isAnsCorrect = currentState.selectedOption === activeQuestion.correctOption;
    setUserStates((prev) => ({
      ...prev,
      [activeQuestion.id]: {
        ...currentState,
        isChecked: true,
        isCorrect: isAnsCorrect,
      },
    }));
    recordAttempt({
      questionId: activeQuestion.id,
      selectedOption: currentState.selectedOption,
      isCorrect: isAnsCorrect,
      timestamp: Date.now(),
      timeSpentSeconds: questionTime(activeQuestion.id),
      errorTag: 'unreviewed',
    });
  }, [activeQuestion, currentState, recordAttempt, questionTime]);

  const handleToggleEliminate = (optId: OptionId) => {
    if (!activeQuestion) return;
    setUserStates((prev) => {
      const curr = prev[activeQuestion.id] || currentState;
      const exists = curr.eliminatedOptions.includes(optId);
      return {
        ...prev,
        [activeQuestion.id]: {
          ...curr,
          eliminatedOptions: exists
            ? curr.eliminatedOptions.filter((id) => id !== optId)
            : [...curr.eliminatedOptions, optId],
        },
      };
    });
  };

  const handleNext = useCallback(() => {
    if (currentIndex < filteredQuestions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setShowShortcut(false);
    }
  }, [currentIndex, filteredQuestions.length]);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setShowShortcut(false);
    }
  }, [currentIndex]);

  const handleShuffle = () => {
    const indices = Array.from({ length: filteredQuestions.length }, (_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    setShuffledIndices(indices);
    setCurrentIndex(0);
    setShowShortcut(false);
  };

  // Keyboard shortcuts: 1-4 / A-D select, Enter confirm/next, arrows navigate
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toLowerCase();
      const map: Record<string, OptionId> = {
        a: 'A',
        '1': 'A',
        b: 'B',
        '2': 'B',
        c: 'C',
        '3': 'C',
        d: 'D',
        '4': 'D',
      };
      if (map[key]) {
        e.preventDefault();
        handleSelectOption(map[key]);
      } else if (e.key === 'Enter') {
        if (!currentState.isChecked && currentState.selectedOption) {
          e.preventDefault();
          handleConfirmAnswer();
        } else if (currentState.isChecked) {
          e.preventDefault();
          handleNext();
        }
      } else if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentState.isChecked, currentState.selectedOption, handleConfirmAnswer, handleNext, handlePrev, handleSelectOption]);

  const totalNavPages = Math.max(1, Math.ceil(filteredQuestions.length / NAV_PAGE_SIZE));
  const pageStart = navPage * NAV_PAGE_SIZE;
  const pageEnd = Math.min(filteredQuestions.length, pageStart + NAV_PAGE_SIZE);
  const pageIndices = useMemo(
    () => Array.from({ length: Math.max(0, pageEnd - pageStart) }, (_, i) => pageStart + i),
    [pageStart, pageEnd]
  );

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(jumpInput, 10);
    if (!Number.isNaN(num) && num >= 1 && num <= filteredQuestions.length) {
      setCurrentIndex(num - 1);
      setShowShortcut(false);
      setIsMobilePaletteOpen(false);
    }
    setJumpInput('');
  };

  const accuracyPct =
    answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  const paceTone =
    elapsedDisplay > GAT_PACE_TARGET_SECONDS
      ? 'text-rose-600 dark:text-rose-400 bg-rose-500/10'
      : elapsedDisplay > 42
      ? 'text-[var(--warm)] bg-[var(--warm-soft)]'
      : 'text-[var(--accent)] bg-[var(--accent-soft)]';

  const navigatorGrid = (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
        <div>
          <h3 className="font-bold text-sm text-[var(--text-primary)]">Navigator</h3>
          <p className="text-[11px] text-[var(--text-muted)]">
            Showing {filteredQuestions.length === 0 ? 0 : pageStart + 1}–{pageEnd} of {filteredQuestions.length}
          </p>
        </div>
        <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg bg-[var(--panel-subtle)] text-[var(--text-primary)]">
          {answeredCount} done
        </span>
      </div>

      {/* Quick Jump */}
      <form onSubmit={handleJumpSubmit} className="flex items-center gap-2">
        <input
          type="number"
          min={1}
          max={Math.max(1, filteredQuestions.length)}
          value={jumpInput}
          onChange={(e) => setJumpInput(e.target.value)}
          placeholder="Jump to #"
          className="flex-1 px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
        />
        <button
          type="submit"
          className="px-3 py-1.5 rounded-xl bg-[var(--panel-subtle)] hover:bg-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] tactile-press"
        >
          Go
        </button>
      </form>

      {/* Legend */}
      <div className="flex items-center justify-between text-[10px] font-semibold text-[var(--text-muted)] px-0.5">
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block" /> Right
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-xs bg-rose-500 inline-block" /> Missed
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-xs bg-[var(--panel-subtle)] border border-[var(--border-subtle)] inline-block" /> Open
        </span>
      </div>

      {/* Paginated 50-question grid */}
      <div className="grid grid-cols-5 sm:grid-cols-6 xl:grid-cols-5 gap-2 xl:gap-1.5 max-h-[55vh] xl:max-h-[340px] overflow-y-auto pr-0.5">
        {pageIndices.map((idx) => {
          const isCurrent = idx === currentIndex;
          const state = userStates[filteredQuestions[shuffledIndices[idx] ?? idx]?.id];
          const isAnswered = state?.isChecked;
          const isCorrect = state?.isCorrect;

          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setCurrentIndex(idx);
                setShowShortcut(false);
                setIsMobilePaletteOpen(false);
              }}
              className={`h-10 md:h-11 xl:h-9 rounded-xl text-xs font-mono font-bold transition-all tactile-press flex items-center justify-center ${
                isCurrent
                  ? 'bg-[var(--accent)] text-white shadow-sm scale-105 z-10'
                  : isAnswered
                  ? isCorrect
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                    : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30'
                  : 'bg-[var(--panel-subtle)] hover:bg-[var(--border-subtle)] text-[var(--text-primary)]'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Pagination Controls */}
      {totalNavPages > 1 && (
        <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-xs">
          <button
            type="button"
            onClick={() => setNavPage((p) => Math.max(0, p - 1))}
            disabled={navPage === 0}
            className="px-2.5 py-1.5 rounded-lg bg-[var(--panel-subtle)] disabled:opacity-35 font-semibold tactile-press"
          >
            Prev
          </button>
          <span className="font-mono font-semibold text-[var(--text-muted)]">
            {navPage + 1} / {totalNavPages}
          </span>
          <button
            type="button"
            onClick={() => setNavPage((p) => Math.min(totalNavPages - 1, p + 1))}
            disabled={navPage >= totalNavPages - 1}
            className="px-2.5 py-1.5 rounded-lg bg-[var(--panel-subtle)] disabled:opacity-35 font-semibold tactile-press"
          >
            Next
          </button>
        </div>
      )}

      <p className="text-[10px] text-[var(--text-muted)] text-center pt-1">
        Keys: <kbd className="font-mono font-bold">A-D</kbd> or <kbd className="font-mono font-bold">1-4</kbd> &middot; <kbd className="font-mono font-bold">Enter</kbd> &middot; <kbd className="font-mono font-bold">&larr;&rarr;</kbd>
      </p>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col bg-[var(--bg-primary)] min-h-screen text-[var(--text-primary)] font-sans pb-10">
      {isVaultMode && (
        <div className="bg-[var(--warm)] text-white px-4 py-2 text-xs font-bold flex items-center justify-between">
          <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
            <Zap className="w-4 h-4 fill-current" />
            <span>Mistake Review Drill ({filteredQuestions.length} questions)</span>
          </div>
          <Link href="/practice" className="underline text-xs shrink-0">
            Exit Review
          </Link>
        </div>
      )}

      {isWeaknessMode && weaknessTopics.length > 0 && (
        <div className="bg-[var(--accent)] border-b-2 border-[#0D120F] text-[#0D120F] px-4 py-2.5 text-xs font-bold">
          <div className="flex flex-wrap items-center justify-between gap-2 max-w-7xl mx-auto w-full">
            <div className="flex flex-wrap items-center gap-2">
              <Zap className="w-4 h-4 fill-current shrink-0" />
              <span className="font-black uppercase tracking-wide">
                Personalized Weakness Drill ({filteredQuestions.length} questions)
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {weaknessTopics.map((t) => (
                  <span
                    key={t}
                    className="px-2 py-0.5 rounded-md bg-[#0D120F] text-[#F5F4EC] font-mono text-[10px] font-bold uppercase"
                  >
                    {t.replace(/_/g, ' ')}
                  </span>
                ))}
              </div>
            </div>
            <Link href="/practice" className="underline font-black text-xs shrink-0">
              Exit Weakness Drill
            </Link>
          </div>
        </div>
      )}

      {/* Top Practice Toolbar */}
      <div className="surface-bar border-b border-[var(--border-subtle)] px-3 sm:px-6 py-3 sticky top-16 z-30">
        <div className="max-w-7xl mx-auto flex flex-col xl:flex-row xl:items-center justify-between gap-2.5">
          <div className="flex items-center justify-between xl:justify-start gap-3">
            <h1 className="text-base font-extrabold tracking-tight flex items-center gap-2">
              <span className="w-7 h-7 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
                <Zap className="w-4 h-4" />
              </span>
              <span>
                {isVaultMode
                  ? 'Mistake Review'
                  : isWeaknessMode
                  ? 'Weakness Drill'
                  : activeFilter === 'pinned'
                  ? 'Pinned Bank'
                  : topicParam
                  ? `Drill: ${topicParam.replace(/_/g, ' ')}`
                  : 'Practice Bank'}
              </span>
            </h1>

            <div className="flex items-center gap-2">
              {/* Live Scoreboard */}
              <div className="flex items-center gap-2 bg-[var(--panel-subtle)] px-2.5 py-1 rounded-xl text-xs font-mono font-bold">
                <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {correctCount}
                </span>
                <span className="text-rose-600 dark:text-rose-400 flex items-center gap-1">
                  <XCircle className="w-3.5 h-3.5" /> {incorrectCount}
                </span>
                <span className="text-[var(--text-primary)]">{accuracyPct}%</span>
              </div>

              {/* Pace vs 60s Target */}
              {!currentState.isChecked && activeQuestion && (
                <div className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-mono font-bold ${paceTone}`}>
                  <Clock className="w-3.5 h-3.5" />
                  <span>{elapsedDisplay}s</span>
                  <span className="opacity-60 font-sans font-semibold">/ 60s</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between xl:justify-end gap-2">
            {/* Filters */}
            <div className="flex items-center gap-0.5 bg-[var(--panel-subtle)] p-1 rounded-xl shrink-0">
              {(['all', 'quantitative', 'verbal', 'pinned'] as const).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap tactile-press ${
                    activeFilter === filter
                      ? 'bg-[var(--card-bg)] text-[var(--text-primary)] shadow-xs'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {filter === 'quantitative'
                    ? 'Quant'
                    : filter === 'pinned'
                    ? `Pinned${pinnedQuestionIds.length > 0 ? ` (${pinnedQuestionIds.length})` : ''}`
                    : filter.charAt(0).toUpperCase() + filter.slice(1)}
                </button>
              ))}
            </div>

            {/* Tool Buttons */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsReportModalOpen(true)}
                className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:text-[var(--text-primary)] tactile-press"
                title="Report Question Error"
                aria-label="Report Question Error"
              >
                <Flag className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event('toggle-gat-scratchpad'))}
                className={`w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-xl border tactile-press ${
                  isWhiteboardOpen
                    ? 'bg-[var(--accent)] text-[#0D120F] border-[#0D120F]'
                    : 'bg-[var(--card-bg)] text-[var(--text-muted)] border-[var(--border-subtle)]'
                }`}
                title="Whiteboard"
                aria-label="Toggle Whiteboard"
              >
                <PenTool className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleShuffle}
                className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:text-[var(--text-primary)] tactile-press"
                title="Shuffle Order"
                aria-label="Shuffle Order"
              >
                <Shuffle className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={resetPracticeScore}
                className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:text-[var(--text-primary)] tactile-press"
                title="Reset Score"
                aria-label="Reset Score"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsMobilePaletteOpen(true)}
                className="xl:hidden h-9 md:h-10 px-3 rounded-xl bg-[var(--accent)] border-2 border-[#0D120F] text-[#0D120F] font-mono font-black text-xs flex items-center gap-1.5 tactile-press shadow-[2px_2px_0px_#0D120F] cursor-pointer"
                aria-label="Open Question Navigator"
              >
                <LayoutGrid className="w-4 h-4" />
                <span>
                  {filteredQuestions.length === 0 ? 0 : currentIndex + 1}/{filteredQuestions.length}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Layout */}
      {detectedWeaknesses.length > 0 && !isWeaknessMode && !isVaultMode && (
        <div className="max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 pt-4">
          <div className="nb-card rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[var(--warm-soft)]/50">
            <div className="flex items-start gap-3 min-w-0">
              <TurtleMascot variant="tutor" className="w-11 h-11 shrink-0" animateHover={false} />
              <div className="space-y-2 min-w-0">
                <div className="font-mono text-[11px] font-black uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                  <span>Weakness Alert: Common spots to fix next</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {detectedWeaknesses.map((w) => (
                    <Link
                      key={w.topic}
                      href={`/practice?topic=${encodeURIComponent(w.topic)}`}
                      className="px-2.5 py-1 rounded-lg border-2 border-[#0D120F] bg-[var(--card-bg)] hover:bg-[var(--warm)] text-[10px] font-mono font-black uppercase transition-colors"
                    >
                      {w.topic.replace(/_/g, ' ')} &middot; {w.accuracyPct}% ({w.misses} missed)
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link
                href={`/foundation?topic=${encodeURIComponent(detectedWeaknesses[0].topic)}`}
                className="px-3.5 py-2 rounded-xl border-2 border-[#0D120F] bg-[var(--card-bg)] hover:bg-[var(--panel-subtle)] font-mono text-[11px] font-black uppercase inline-flex items-center gap-1.5"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Study Lesson</span>
              </Link>
              <Link
                href={`/practice?mode=weakness&topics=${encodeURIComponent(
                  detectedWeaknesses.map((w) => w.topic).join(',')
                )}&count=12`}
                className="px-4 py-2 rounded-xl border-2 border-[#0D120F] bg-[var(--accent)] shadow-[3px_3px_0px_#0D120F] text-[#0D120F] font-mono text-[11px] font-black uppercase inline-flex items-center gap-1.5"
              >
                <Zap className="w-3.5 h-3.5 fill-current" />
                <span>Drill My Weaknesses</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-5 lg:p-6 xl:p-8 flex flex-col xl:flex-row gap-6 items-start">
        <div className="flex-1 w-full min-w-0 space-y-4">
          {activeQuestion ? (
            <motion.div
              key={activeQuestion.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={BOUNCY_SPRING}
              className="nb-card rounded-2xl overflow-hidden flex flex-col"
            >
              {(() => {
                const prevAtt = attempts?.[activeQuestion.id];
                const topicKey = (activeQuestion.topic || activeQuestion.category || '').toLowerCase();
                const weakTopic = weaknessByTopic.get(topicKey);
                if (prevAtt && prevAtt.isCorrect === false) {
                  return (
                    <div className="px-4 sm:px-6 py-2.5 bg-rose-500 text-white border-b-2 border-[#0D120F] flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                      <span className="inline-flex items-center gap-1.5 font-mono uppercase font-black">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>Common Mistake // You missed this question before</span>
                      </span>
                      <Link
                        href={`/foundation?topic=${encodeURIComponent(topicKey)}`}
                        className="underline font-mono text-[11px] font-black uppercase"
                      >
                        Review Lesson &rarr;
                      </Link>
                    </div>
                  );
                }
                if (weakTopic) {
                  return (
                    <div className="px-4 sm:px-6 py-2.5 bg-[var(--warm)] text-[#0D120F] border-b-2 border-[#0D120F] flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                      <span className="inline-flex items-center gap-1.5 font-mono uppercase font-black">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>
                          Your Weakness // {topicKey.replace(/_/g, ' ')} ({weakTopic.accuracyPct}% accuracy)
                        </span>
                      </span>
                      <Link
                        href={`/foundation?topic=${encodeURIComponent(topicKey)}`}
                        className="underline font-mono text-[11px] font-black uppercase"
                      >
                        Open Lesson &rarr;
                      </Link>
                    </div>
                  );
                }
                return null;
              })()}
              <QuestionView
                key={activeQuestion.id}
                question={activeQuestion}
                mode="practice"
                selectedOption={currentState.selectedOption}
                eliminatedOptions={currentState.eliminatedOptions}
                isChecked={currentState.isChecked}
                isCorrect={currentState.isCorrect}
                showShortcut={showShortcut}
                onSelectOption={handleSelectOption}
                onToggleEliminate={handleToggleEliminate}
                onToggleShortcut={() => setShowShortcut((prev) => !prev)}
                onOpenReportModal={() => setIsReportModalOpen(true)}
              />

              <AlawiAI
                key={`ai-${activeQuestion.id}`}
                question={activeQuestion}
                selectedOption={currentState.selectedOption}
              />

              {/* Bottom Controls */}
              <div className="p-4 sm:p-5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3 bg-[var(--panel-subtle)]/40">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={currentIndex === 0}
                  className="px-4 py-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--card-bg)] disabled:opacity-35 font-bold text-xs text-[var(--text-primary)] flex items-center gap-1.5 tactile-press"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Prev</span>
                </button>

                <span className="text-xs font-mono font-semibold text-[var(--text-muted)] xl:hidden">
                  {currentIndex + 1}/{filteredQuestions.length}
                </span>

                {!currentState.isChecked ? (
                  <button
                    type="button"
                    onClick={handleConfirmAnswer}
                    disabled={!currentState.selectedOption}
                    className="nb-btn px-6 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-35 font-black uppercase text-xs text-[#0D120F] flex items-center gap-2 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Confirm Answer</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNext}
                    disabled={currentIndex === filteredQuestions.length - 1}
                    className="nb-btn px-6 py-2.5 rounded-xl bg-[var(--warm)] disabled:opacity-35 font-black uppercase text-xs text-[#0D120F] flex items-center gap-2 cursor-pointer"
                  >
                    <span>Next Question</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </motion.div>
          ) : (
            <div className="bg-[var(--card-bg)] rounded-2xl border border-[var(--border-subtle)] p-10 text-center space-y-4">
              <HelpCircle className="w-10 h-10 text-[var(--text-muted)] mx-auto" />
              <h2 className="text-lg font-extrabold">No questions match this filter</h2>
              <p className="text-sm text-[var(--text-muted)] max-w-sm mx-auto">
                {activeFilter === 'pinned'
                  ? 'Pin any question while practicing to save it here.'
                  : 'Try clearing your topic or difficulty filters.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveFilter('all');
                  setSelectedDifficulty('all');
                }}
                className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-white font-bold text-xs tactile-press"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>

        {/* Desktop Paginated Navigator Sidebar (1280px+) */}
        <aside className="hidden xl:block w-72 shrink-0 sticky top-36">
          <div className="nb-card rounded-2xl p-5">
            {navigatorGrid}
          </div>
        </aside>
      </main>

      {/* Mobile & Tablet Navigator Sheet */}
      <AnimatePresence>
        {isMobilePaletteOpen && (
          <div
            onClick={() => setIsMobilePaletteOpen(false)}
            className="xl:hidden fixed inset-0 z-50 flex justify-end bg-black/65"
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={BOUNCY_SPRING}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs sm:max-w-sm md:max-w-md bg-[var(--card-bg)] border-l-2 border-[var(--ink-border)] h-full shadow-2xl p-5 sm:p-6 flex flex-col justify-between overflow-y-auto"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-base">Questions</span>
                  <button
                    type="button"
                    onClick={() => setIsMobilePaletteOpen(false)}
                    className="w-8 h-8 rounded-full bg-[var(--panel-subtle)] flex items-center justify-center"
                    aria-label="Close navigator"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {navigatorGrid}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ReportQuestionModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        questionId={activeQuestion?.id || ''}
      />
    </div>
  );
}

export default function PracticePage() {
  return (
    <AppShell>
      <Suspense
        fallback={
          <div className="p-12 text-center text-sm text-[var(--text-muted)] font-semibold">
            Loading practice bank...
          </div>
        }
      >
        <PracticeContent />
      </Suspense>
    </AppShell>
  );
}
