'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  XCircle,
  TrendingUp,
  TrendingDown,
  Minus,
  RotateCcw,
  Loader2,
} from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import MathText from '@/components/math/MathText';
import UniversalFigure from '@/components/geometry/UniversalFigure';
import { TurtleMascot } from '@/components/ui/OwlLogo';
import {
  DiagnosticCompassIcon,
  TimerHourglassIcon,
  PracticeBoltIcon,
  LearnBookIcon,
  TrophyShellIcon,
} from '@/components/ui/BrandIcons';
import { BOUNCY_SPRING, CelebrationBurst } from '@/components/ui/MotionPrimitives';
import { useQuestionStore } from '@/context/QuestionStore';
import { COMPARISON_OPTIONS, type GATQuestion, type OptionId, type QuestionDifficulty } from '@/types/gat';

const TOTAL_DIAGNOSTIC_QS = 12; // 6 Quant + 6 Verbal
const QUANT_COUNT = 6;
const STORAGE_KEY = 'gat_diagnostic_latest_v1';

const REPORT_GENERATION_STEPS = [
  'Scoring your 12 adaptive responses across Quant & Verbal...',
  'Detecting pacing bottlenecks & time-per-question patterns...',
  'Pinpointing your weakest topics to prioritize first...',
  'Mapping matching chapters in Learn Studio & drill sets...',
  'Drafting your personalized 7-Day AlawiGAT Focus Plan...',
];

const REPORT_STAGE_PERCENTS = [18, 36, 56, 76, 92];

interface DiagnosticRecord {
  questionId: string;
  category: 'quantitative' | 'verbal';
  topic: string;
  difficulty: QuestionDifficulty;
  selectedOption: OptionId;
  correctOption: OptionId;
  isCorrect: boolean;
  seconds: number;
}

interface DiagnosticPlan {
  source: 'ai' | 'rule_based';
  summary: string;
  priorities: string[];
  days: Array<{ day: string; focus: string; task: string }>;
}

interface SavedSnapshot {
  date: string;
  overallLevel: string;
  quantCorrect: number;
  quantTotal: number;
  verbalCorrect: number;
  verbalTotal: number;
  avgSeconds: number;
  weakestTopic: string | null;
}

function getTierUp(tier: QuestionDifficulty): QuestionDifficulty {
  if (tier === 'foundation') return 'target';
  if (tier === 'target') return 'advanced';
  return 'advanced';
}

function getTierDown(tier: QuestionDifficulty): QuestionDifficulty {
  if (tier === 'advanced') return 'target';
  if (tier === 'target') return 'foundation';
  return 'foundation';
}

function computeLevel(records: DiagnosticRecord[]): string {
  if (records.length === 0) return 'Foundation Builder';
  const weights: Record<QuestionDifficulty, number> = {
    foundation: 1,
    target: 1.35,
    advanced: 1.75,
  };
  let earned = 0;
  let possible = 0;
  for (const r of records) {
    const w = weights[r.difficulty] || 1;
    possible += w;
    if (r.isCorrect) earned += w;
  }
  const ratio = earned / Math.max(possible, 1);
  if (ratio >= 0.82) return '95+ Ready';
  if (ratio >= 0.65) return 'Competitive 85+';
  if (ratio >= 0.42) return 'Target Climber';
  return 'Foundation Builder';
}

function pickNextAdaptiveQuestion(
  pool: GATQuestion[],
  category: 'quantitative' | 'verbal',
  targetTier: QuestionDifficulty,
  usedIds: Set<string>,
  usedTopics: Set<string>
): GATQuestion | null {
  const catPool = pool.filter((q) => q.category === category && !usedIds.has(q.id));
  const fallbackPool = catPool.length > 0 ? catPool : pool.filter((q) => !usedIds.has(q.id));
  if (fallbackPool.length === 0) return null;

  // Prefer unseen topic + matching difficulty
  const freshTopicAndTier = fallbackPool.filter(
    (q) => !usedTopics.has(q.topic || '') && (q.difficulty || 'target') === targetTier
  );
  if (freshTopicAndTier.length > 0) return freshTopicAndTier[0];

  // Next: unseen topic regardless of difficulty
  const freshTopic = fallbackPool.filter((q) => !usedTopics.has(q.topic || ''));
  if (freshTopic.length > 0) return freshTopic[0];

  // Next: matching difficulty
  const matchTier = fallbackPool.filter((q) => (q.difficulty || 'target') === targetTier);
  if (matchTier.length > 0) return matchTier[0];

  return fallbackPool[0];
}

export default function DiagnosticPage() {
  const { questions, recordAttempt } = useQuestionStore();

  const [phase, setPhase] = useState<'intro' | 'active' | 'results'>('intro');
  const [tier, setTier] = useState<QuestionDifficulty>('target');
  const [lastShift, setLastShift] = useState<'up' | 'down' | 'hold' | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<GATQuestion | null>(null);
  const [selectedOption, setSelectedOption] = useState<OptionId | null>(null);
  const [questionStartedAt, setQuestionStartedAt] = useState<number>(Date.now());
  const [elapsedSec, setElapsedSec] = useState(0);
  const [records, setRecords] = useState<DiagnosticRecord[]>([]);
  const [plan, setPlan] = useState<DiagnosticPlan | null>(null);
  const [planLoading, setPlanLoading] = useState(false);
  const [reportStageIdx, setReportStageIdx] = useState(0);
  const [previousSnapshot, setPreviousSnapshot] = useState<SavedSnapshot | null>(null);

  useEffect(() => {
    if (!planLoading) {
      setReportStageIdx(0);
      return;
    }
    setReportStageIdx(0);
    const interval = window.setInterval(() => {
      setReportStageIdx((prev) =>
        prev < REPORT_GENERATION_STEPS.length - 1 ? prev + 1 : prev
      );
    }, 1100);
    return () => window.clearInterval(interval);
  }, [planLoading]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setPreviousSnapshot(JSON.parse(saved));
    } catch {}
  }, []);

  useEffect(() => {
    if (phase !== 'active') return;
    const t = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - questionStartedAt) / 1000));
    }, 1000);
    return () => window.clearInterval(t);
  }, [phase, questionStartedAt]);

  const startDiagnostic = useCallback(() => {
    const first = pickNextAdaptiveQuestion(questions, 'quantitative', 'target', new Set(), new Set());
    setRecords([]);
    setTier('target');
    setLastShift(null);
    setSelectedOption(null);
    setPlan(null);
    setCurrentQuestion(first);
    setQuestionStartedAt(Date.now());
    setElapsedSec(0);
    setPhase('active');
  }, [questions]);

  const finishAndGeneratePlan = useCallback(async (finalRecords: DiagnosticRecord[]) => {
    const quantRecs = finalRecords.filter((r) => r.category === 'quantitative');
    const verbalRecs = finalRecords.filter((r) => r.category === 'verbal');
    const quantCorrect = quantRecs.filter((r) => r.isCorrect).length;
    const verbalCorrect = verbalRecs.filter((r) => r.isCorrect).length;
    const avgSeconds =
      finalRecords.length > 0
        ? Math.round((finalRecords.reduce((s, r) => s + r.seconds, 0) / finalRecords.length) * 10) / 10
        : 0;
    const overallLevel = computeLevel(finalRecords);

    const topicMap = new Map<string, { topic: string; category: 'quantitative' | 'verbal'; correct: number; total: number; seconds: number }>();
    for (const r of finalRecords) {
      const existing = topicMap.get(r.topic) || {
        topic: r.topic,
        category: r.category,
        correct: 0,
        total: 0,
        seconds: 0,
      };
      existing.total += 1;
      if (r.isCorrect) existing.correct += 1;
      existing.seconds += r.seconds;
      topicMap.set(r.topic, existing);
    }

    const topicStats = Array.from(topicMap.values()).map((t) => ({
      topic: t.topic,
      category: t.category,
      correct: t.correct,
      total: t.total,
      avgSeconds: Math.round(t.seconds / Math.max(t.total, 1)),
    }));
    const missedTopics = topicStats
      .filter((t) => t.correct < t.total)
      .map((t) => t.topic);

    const weakest = [...topicStats].sort((a, b) => a.correct / a.total - b.correct / b.total)[0];
    const snapshot: SavedSnapshot = {
      date: new Date().toISOString(),
      overallLevel,
      quantCorrect,
      quantTotal: quantRecs.length,
      verbalCorrect,
      verbalTotal: verbalRecs.length,
      avgSeconds,
      weakestTopic: weakest ? weakest.topic : null,
    };
    setPreviousSnapshot(snapshot);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {}

    setPhase('results');
    setPlanLoading(true);
    try {
      const [res] = await Promise.all([
        fetch('/api/diagnostic-plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            overallLevel,
            quantCorrect,
            quantTotal: quantRecs.length,
            verbalCorrect,
            verbalTotal: verbalRecs.length,
            avgSeconds,
            topicStats,
            missedTopics,
          }),
        }),
        new Promise((resolve) => window.setTimeout(resolve, 2200)),
      ]);
      if (res.ok) {
        const json = await res.json();
        if (json.plan) setPlan(json.plan);
      }
    } catch {
      // leave plan null cleanly if offline
    } finally {
      setPlanLoading(false);
    }
  }, []);

  const handleSubmitStep = () => {
    if (!currentQuestion || !selectedOption) return;
    const isCorrect = selectedOption === currentQuestion.correctOption;
    const seconds = Math.max(1, Math.round((Date.now() - questionStartedAt) / 1000));

    const nextRecord: DiagnosticRecord = {
      questionId: currentQuestion.id,
      category: currentQuestion.category,
      topic: currentQuestion.topic || 'general',
      difficulty: currentQuestion.difficulty || tier,
      selectedOption,
      correctOption: currentQuestion.correctOption,
      isCorrect,
      seconds,
    };

    // Persist real attempt into QuestionStore
    recordAttempt({
      questionId: currentQuestion.id,
      selectedOption,
      isCorrect,
      timestamp: Date.now(),
      timeSpentSeconds: seconds,
      errorTag: 'unreviewed',
    });

    const updatedRecords = [...records, nextRecord];
    setRecords(updatedRecords);

    if (updatedRecords.length >= TOTAL_DIAGNOSTIC_QS) {
      void finishAndGeneratePlan(updatedRecords);
      return;
    }

    const nextTier = isCorrect ? getTierUp(tier) : getTierDown(tier);
    setLastShift(nextTier === tier ? 'hold' : isCorrect ? 'up' : 'down');
    setTier(nextTier);

    const nextCategory: 'quantitative' | 'verbal' =
      updatedRecords.length < QUANT_COUNT ? 'quantitative' : 'verbal';
    const usedIds = new Set(updatedRecords.map((r) => r.questionId));
    const usedTopics = new Set(
      updatedRecords.filter((r) => r.category === nextCategory).map((r) => r.topic)
    );

    const nextQ = pickNextAdaptiveQuestion(questions, nextCategory, nextTier, usedIds, usedTopics);
    if (!nextQ) {
      void finishAndGeneratePlan(updatedRecords);
      return;
    }

    setCurrentQuestion(nextQ);
    setSelectedOption(null);
    setQuestionStartedAt(Date.now());
    setElapsedSec(0);
  };

  const resultsSummary = useMemo(() => {
    const qRecs = records.filter((r) => r.category === 'quantitative');
    const vRecs = records.filter((r) => r.category === 'verbal');
    const qRight = qRecs.filter((r) => r.isCorrect).length;
    const vRight = vRecs.filter((r) => r.isCorrect).length;
    const avgSec =
      records.length > 0
        ? Math.round((records.reduce((s, r) => s + r.seconds, 0) / records.length) * 10) / 10
        : 0;
    const topicMap = new Map<string, { topic: string; category: string; correct: number; total: number; seconds: number }>();
    for (const r of records) {
      const entry = topicMap.get(r.topic) || {
        topic: r.topic,
        category: r.category,
        correct: 0,
        total: 0,
        seconds: 0,
      };
      entry.total += 1;
      if (r.isCorrect) entry.correct += 1;
      entry.seconds += r.seconds;
      topicMap.set(r.topic, entry);
    }
    const topics = Array.from(topicMap.values()).sort(
      (a, b) => a.correct / a.total - b.correct / b.total
    );
    return {
      level: computeLevel(records),
      qRight,
      qTotal: qRecs.length,
      vRight,
      vTotal: vRecs.length,
      avgSec,
      topics,
    };
  }, [records]);

  const currentOptions =
    currentQuestion?.type === 'comparison'
      ? COMPARISON_OPTIONS
      : currentQuestion?.options || [];

  return (
    <AppShell>
      <div className="max-w-4xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-10 space-y-6 text-[var(--text-primary)]">
        {/* INTRO */}
        {phase === 'intro' && (
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={BOUNCY_SPRING}
            className="nb-card rounded-2xl blueprint-surface p-7 sm:p-10 shadow-sm space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <TurtleMascot variant="study" className="w-24 h-24 shrink-0" />
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-extrabold">
                  <DiagnosticCompassIcon className="w-4 h-4" />
                  <span>Adaptive Placement Check</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Find your real GAT level in 12 questions.
                </h1>
                <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed max-w-2xl">
                  6 Quantitative + 6 Verbal questions that adapt to you live. Right answers raise the challenge; misses step it down so we pinpoint your exact starting point and build a 7-day plan.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--border-subtle)] space-y-1">
                <div className="font-extrabold text-[var(--text-primary)]">Live Adaptation</div>
                <div className="text-[var(--text-muted)]">Shifts between Foundation, Target &amp; Advanced after every question.</div>
              </div>
              <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--border-subtle)] space-y-1">
                <div className="font-extrabold text-[var(--text-primary)]">Zero Fake Data</div>
                <div className="text-[var(--text-muted)]">Every metric logs straight from your real answers and pace.</div>
              </div>
              <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--border-subtle)] space-y-1">
                <div className="font-extrabold text-[var(--text-primary)]">7-Day Roadmap</div>
                <div className="text-[var(--text-muted)]">Get a custom plan pointing directly to your weakest topics.</div>
              </div>
            </div>

            {previousSnapshot && (
              <div className="p-4 rounded-2xl bg-[var(--panel-subtle)] border border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <span className="text-[var(--text-muted)] font-semibold">Last result: </span>
                  <strong className="text-[var(--accent)] font-extrabold">{previousSnapshot.overallLevel}</strong>
                  <span className="text-[var(--text-muted)] ml-2 font-mono">
                    ({previousSnapshot.quantCorrect}/{previousSnapshot.quantTotal} Q &middot; {previousSnapshot.verbalCorrect}/{previousSnapshot.verbalTotal} V &middot; {previousSnapshot.avgSeconds}s avg)
                  </span>
                </div>
                {previousSnapshot.weakestTopic && (
                  <Link
                    href={`/practice?topic=${encodeURIComponent(previousSnapshot.weakestTopic)}`}
                    className="font-bold text-[var(--accent)] hover:underline"
                  >
                    Drill {previousSnapshot.weakestTopic.replace(/_/g, ' ')} &rarr;
                  </Link>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={startDiagnostic}
                disabled={questions.length === 0}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-extrabold shadow-sm tactile-press disabled:opacity-40"
              >
                <span>Start Adaptive Diagnostic</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono text-[var(--text-muted)] flex items-center gap-1.5">
                <TimerHourglassIcon className="w-4 h-4 text-[var(--warm)]" /> ~8–10 minutes
              </span>
            </div>
          </motion.section>
        )}

        {/* ACTIVE ADAPTIVE QUIZ */}
        {phase === 'active' && currentQuestion && (
          <div className="space-y-4">
            {/* Live Progress & Adaptive Tier Strip */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card-bg)] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono font-extrabold text-[var(--text-primary)]">
                  Q{records.length + 1} / {TOTAL_DIAGNOSTIC_QS}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[11px] font-bold capitalize">
                  {currentQuestion.category}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--warm-soft)] text-[var(--warm)] text-[11px] font-bold capitalize">
                  {lastShift === 'up' && <TrendingUp className="w-3 h-3" />}
                  {lastShift === 'down' && <TrendingDown className="w-3 h-3" />}
                  {lastShift === 'hold' && <Minus className="w-3 h-3" />}
                  <span>Level: {tier}</span>
                </span>
              </div>

              <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[var(--text-muted)]">
                <TimerHourglassIcon className="w-3.5 h-3.5 text-[var(--warm)]" />
                {elapsedSec}s
              </span>
            </div>

            <div className="h-2 rounded-full bg-[var(--panel-subtle)] overflow-hidden">
              <motion.div
                animate={{ width: `${((records.length + 1) / TOTAL_DIAGNOSTIC_QS) * 100}%` }}
                transition={BOUNCY_SPRING}
                className="h-full bg-[var(--accent)] rounded-full"
              />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentQuestion.id}
                initial={{ opacity: 0, x: 18, scale: 0.985 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -18, scale: 0.985 }}
                transition={BOUNCY_SPRING}
                className="nb-card rounded-2xl p-6 sm:p-8 shadow-xs space-y-5"
              >
                <div className="text-xs font-semibold text-[var(--text-muted)] capitalize">
                  Topic: <strong className="text-[var(--text-primary)]">{currentQuestion.topic?.replace(/_/g, ' ')}</strong>
                </div>

                {currentQuestion.readingPassage && (
                  <div className="p-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm leading-relaxed">
                    {currentQuestion.readingPassage}
                  </div>
                )}

                <div className="text-lg font-bold leading-relaxed text-[var(--text-primary)]">
                  <MathText text={currentQuestion.prompt || (currentQuestion as any).context || ''} />
                </div>

                {currentQuestion.type === 'comparison' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-center">
                    <div className="p-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-subtle)]">
                      <div className="text-[11px] font-bold uppercase text-[var(--accent)] mb-1">Column A</div>
                      <MathText text={(currentQuestion as any).columnA || ''} />
                    </div>
                    <div className="p-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-subtle)]">
                      <div className="text-[11px] font-bold uppercase text-[var(--warm)] mb-1">Column B</div>
                      <MathText text={(currentQuestion as any).columnB || ''} />
                    </div>
                  </div>
                )}

                {currentQuestion.figure && <UniversalFigure figure={currentQuestion.figure} />}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {currentOptions.map((opt) => {
                    const active = selectedOption === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedOption(opt.id)}
                        className={`p-4 rounded-2xl border-2 text-left text-sm font-semibold flex items-center gap-3 tactile-press ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-primary)] hover:border-[var(--accent)]/40'
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-mono font-extrabold shrink-0 ${
                            active
                              ? 'bg-[var(--accent)] text-white'
                              : 'bg-[var(--card-bg)] border border-[var(--border-subtle)]'
                          }`}
                        >
                          {opt.id}
                        </span>
                        <span className="flex-1 min-w-0">
                          <MathText text={opt.text} />
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setPhase('intro')}
                    className="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    Exit diagnostic
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitStep}
                    disabled={!selectedOption}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold disabled:opacity-35 shadow-sm tactile-press"
                  >
                    <span>
                      {records.length + 1 === TOTAL_DIAGNOSTIC_QS ? 'Finish & Build Plan' : 'Next Question'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        {/* RESULTS & AI ROADMAP */}
        {phase === 'results' && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={BOUNCY_SPRING}
            className="space-y-6"
          >
            <CelebrationBurst active />

            <section className="rounded-2xl border-2 border-[var(--ink-border)] bg-[var(--accent-soft)] shadow-[6px_6px_0px_var(--shadow-ink)] p-7 sm:p-9 space-y-5 text-center">
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-2xl bg-[var(--card-bg)] border-2 border-[var(--ink-border)] flex items-center justify-center shadow-[3px_3px_0px_var(--shadow-ink)]">
                  <TrophyShellIcon className="w-9 h-9 text-[var(--accent)]" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[var(--warm)] border-2 border-[#0D120F] text-[#0D120F] font-mono text-[11px] font-black uppercase tracking-wider shadow-[2px_2px_0px_#0D120F]">
                  Congratulations! Diagnostic Complete
                </div>
                <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
                  {resultsSummary.level}
                </h1>
                <p className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                  Your Score:{' '}
                  <span className="font-mono text-[var(--accent-strong)]">
                    {resultsSummary.qRight + resultsSummary.vRight}/
                    {resultsSummary.qTotal + resultsSummary.vTotal} Correct
                  </span>
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                <div className="p-3.5 rounded-2xl bg-[var(--card-bg)] border-2 border-[var(--ink-border)]">
                  <div className="text-[11px] font-bold uppercase text-[var(--text-muted)]">Quant</div>
                  <div className="text-xl font-black font-mono mt-0.5">
                    {resultsSummary.qRight}/{resultsSummary.qTotal}
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[var(--card-bg)] border-2 border-[var(--ink-border)]">
                  <div className="text-[11px] font-bold uppercase text-[var(--text-muted)]">Verbal</div>
                  <div className="text-xl font-black font-mono mt-0.5">
                    {resultsSummary.vRight}/{resultsSummary.vTotal}
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[var(--card-bg)] border-2 border-[var(--ink-border)]">
                  <div className="text-[11px] font-bold uppercase text-[var(--text-muted)]">Avg Pace</div>
                  <div className="text-xl font-black font-mono mt-0.5">
                    {resultsSummary.avgSec}s
                  </div>
                </div>
              </div>
            </section>

            {/* Personalized 7-Day Study Plan */}
            <section className="nb-card rounded-2xl p-6 sm:p-8 space-y-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-black uppercase tracking-tight flex items-center gap-2.5">
                  <TurtleMascot
                    variant={planLoading ? 'tutor' : 'trophy'}
                    className="w-11 h-11 shrink-0"
                    animateHover={false}
                  />
                  <span>{planLoading ? 'Creating Your AI Report' : 'Your 7-Day Focus Plan'}</span>
                </h2>
                {planLoading ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--warm)] border-2 border-[#0D120F] text-[#0D120F] font-mono text-[10px] font-black uppercase">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    <span>Working...</span>
                  </span>
                ) : (
                  plan && (
                    <span className="px-2.5 py-1 rounded-lg bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] font-mono text-[10px] font-extrabold uppercase text-[var(--text-muted)]">
                      {plan.source === 'ai' ? 'AI-tailored' : 'Built from your real scores'}
                    </span>
                  )
                )}
              </div>

              {planLoading ? (
                <div className="rounded-2xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] p-5 sm:p-6 space-y-5">
                  <div className="space-y-1.5">
                    <h3 className="text-base sm:text-lg font-black text-[var(--text-primary)]">
                      Hang tight! We&apos;re generating your personalized AI report...
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--text-muted)] font-medium">
                      Your score above is locked in. Alawi AI is analyzing your answers and pacing to build your custom 7-day plan.
                    </p>
                  </div>

                  {/* Animated Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between font-mono text-[11px] font-black uppercase">
                      <span className="text-[var(--accent-strong)]">Progress</span>
                      <span>{REPORT_STAGE_PERCENTS[reportStageIdx] ?? 92}%</span>
                    </div>
                    <div className="h-3 rounded-full border-2 border-[#0D120F] bg-[var(--card-bg)] overflow-hidden">
                      <motion.div
                        initial={{ width: '8%' }}
                        animate={{ width: `${REPORT_STAGE_PERCENTS[reportStageIdx] ?? 92}%` }}
                        transition={{ duration: 0.45, ease: 'easeOut' }}
                        className="h-full bg-[var(--accent)]"
                      />
                    </div>
                  </div>

                  {/* Live Step Checklist */}
                  <div className="space-y-2.5">
                    {REPORT_GENERATION_STEPS.map((stepText, idx) => {
                      const isDone = idx < reportStageIdx;
                      const isActive = idx === reportStageIdx;
                      return (
                        <motion.div
                          key={stepText}
                          initial={{ opacity: 0.45, x: -4 }}
                          animate={{ opacity: isDone || isActive ? 1 : 0.45, x: 0 }}
                          transition={{ duration: 0.25 }}
                          className={`flex items-center gap-3 p-3 rounded-xl border-2 text-xs sm:text-sm ${
                            isActive
                              ? 'bg-[var(--card-bg)] border-[#0D120F] shadow-[3px_3px_0px_#0D120F] font-bold text-[var(--text-primary)]'
                              : isDone
                              ? 'bg-[var(--accent-soft)] border-[var(--accent)]/40 font-semibold text-[var(--text-primary)]'
                              : 'bg-transparent border-transparent text-[var(--text-muted)] font-medium'
                          }`}
                        >
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4 text-[var(--accent-strong)] shrink-0" />
                          ) : isActive ? (
                            <Loader2 className="w-4 h-4 text-[var(--accent-strong)] animate-spin shrink-0" />
                          ) : (
                            <span className="w-4 h-4 rounded-full border-2 border-[var(--border-subtle)] shrink-0" />
                          )}
                          <span>{stepText}</span>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              ) : plan ? (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={BOUNCY_SPRING}
                  className="space-y-4"
                >
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">{plan.summary.replace(/\*\*/g, '')}</p>
                  <div className="space-y-2">
                    {plan.priorities.map((item, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-sm font-medium p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)]">
                        <span className="w-5 h-5 rounded-full bg-[var(--accent)] text-white text-[11px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span>{item.replace(/\*\*/g, '')}</span>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    {plan.days.map((d) => (
                      <div key={d.day} className="p-3.5 rounded-2xl bg-[var(--panel-subtle)] border border-[var(--border-subtle)] space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono font-extrabold text-[var(--accent)]">{d.day}</span>
                          <span className="font-bold text-[var(--text-primary)]">{d.focus}</span>
                        </div>
                        <p className="text-xs text-[var(--text-muted)] leading-relaxed">{d.task}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <p className="text-sm text-[var(--text-muted)]">
                  Focus on the lowest-scoring topics below first, then retake the diagnostic in a week.
                </p>
              )}
            </section>

            {/* Topic Breakdown */}
            <section className="nb-card rounded-2xl overflow-hidden shadow-xs">
              <div className="px-6 py-4 border-b border-[var(--border-subtle)] font-extrabold text-base">
                Topic Breakdown
              </div>
              <div className="divide-y divide-[var(--border-subtle)]">
                {resultsSummary.topics.map((t) => {
                  const pct = Math.round((t.correct / Math.max(t.total, 1)) * 100);
                  return (
                    <div key={t.topic} className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm">
                      <div className="flex items-center gap-3">
                        {pct >= 75 ? (
                          <CheckCircle2 className="w-4 h-4 text-[var(--accent)] shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-[var(--danger)] shrink-0" />
                        )}
                        <span className="font-bold capitalize">{t.topic.replace(/_/g, ' ')}</span>
                        <span className="text-xs text-[var(--text-muted)] font-mono">
                          {t.correct}/{t.total} ({Math.round(t.seconds / Math.max(t.total, 1))}s avg)
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs font-bold">
                        <Link
                          href={`/foundation?topic=${encodeURIComponent(t.topic)}`}
                          className="inline-flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        >
                          <LearnBookIcon className="w-3.5 h-3.5" /> Lesson
                        </Link>
                        <Link
                          href={`/practice?topic=${encodeURIComponent(t.topic)}`}
                          className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
                        >
                          <PracticeBoltIcon className="w-3.5 h-3.5" /> Drill &rarr;
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={startDiagnostic}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--card-bg)] text-xs font-bold tactile-press"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retake Diagnostic</span>
              </button>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold shadow-sm tactile-press"
              >
                <span>Back to Study Desk</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        )}
      </div>
    </AppShell>
  );
}
