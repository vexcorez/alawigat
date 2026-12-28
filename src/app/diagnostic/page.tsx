'use client';

import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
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
  History,
  Target,
  Zap,
  ChevronLeft,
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
import {
  COMPARISON_OPTIONS,
  type GATQuestion,
  type OptionId,
  type QuestionDifficulty,
} from '@/types/gat';

const QUANT_TOPICS = [
  'basics_and_founding',
  'ratio_and_proportions',
  'algebra',
  'geometry',
  'arithmetic',
  'statistics',
  'probability',
  'comparison',
] as const;

const VERBAL_TOPICS = [
  'analogy',
  'reading_comprehension',
  'sentence_completion',
  'contextual_error',
] as const;

const TOTAL_DIAGNOSTIC_QS = QUANT_TOPICS.length + VERBAL_TOPICS.length; // 12 (8 Quant + 4 Verbal)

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

interface TopicStatRow {
  topic: string;
  category: 'quantitative' | 'verbal';
  correct: number;
  total: number;
  avgSeconds: number;
}

interface DiagnosticPlan {
  source: 'ai' | 'rule_based';
  summary: string;
  priorities: string[];
  days: Array<{ day: string; focus: string; task: string }>;
}

interface DiagnosticSessionRow {
  id: string;
  overall_level: string;
  total_correct: number;
  total_questions: number;
  quant_correct: number;
  quant_total: number;
  verbal_correct: number;
  verbal_total: number;
  avg_seconds: number;
  weakest_topics: string[];
  topic_stats: TopicStatRow[];
  records: DiagnosticRecord[];
  plan: DiagnosticPlan | null;
  plan_source: string;
  created_at: string;
}

interface ReportStepLog {
  id: string;
  text: string;
  done: boolean;
}

function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildTopicSchedule(): string[] {
  const qShuffled = shuffleArray(QUANT_TOPICS);
  const vShuffled = shuffleArray(VERBAL_TOPICS);
  const schedule: string[] = [];
  let qi = 0;
  let vi = 0;
  // Interleave Q, Q, V across 12 slots so every single GAT topic appears exactly once
  for (let i = 0; i < TOTAL_DIAGNOSTIC_QS; i++) {
    if ((i + 1) % 3 === 0 && vi < vShuffled.length) {
      schedule.push(vShuffled[vi++]);
    } else if (qi < qShuffled.length) {
      schedule.push(qShuffled[qi++]);
    } else if (vi < vShuffled.length) {
      schedule.push(vShuffled[vi++]);
    }
  }
  return schedule;
}

function normalizeTier(diff: string | undefined): QuestionDifficulty {
  const d = (diff || '').toLowerCase();
  if (d === 'easy' || d === 'foundation') return 'foundation';
  if (d === 'hard' || d === 'advanced') return 'advanced';
  return 'target';
}

function getTierUp(tier: QuestionDifficulty): QuestionDifficulty {
  if (tier === 'foundation') return 'target';
  return 'advanced';
}

function getTierDown(tier: QuestionDifficulty): QuestionDifficulty {
  if (tier === 'advanced') return 'target';
  return 'foundation';
}

function randomItem<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function pickAdaptiveQuestionForTopic(
  pool: GATQuestion[],
  targetTopic: string,
  targetTier: QuestionDifficulty,
  usedIds: Set<string>,
  recentIds: Set<string>
): GATQuestion | null {
  const topicMatches = pool.filter(
    (q) => (q.topic || '').toLowerCase() === targetTopic.toLowerCase() && !usedIds.has(q.id)
  );
  const fallbackPool =
    topicMatches.length > 0 ? topicMatches : pool.filter((q) => !usedIds.has(q.id));
  if (fallbackPool.length === 0) return null;

  // Prefer unseen questions from previous diagnostics matching adaptive difficulty
  const freshAndTier = fallbackPool.filter(
    (q) => !recentIds.has(q.id) && normalizeTier(q.difficulty) === targetTier
  );
  if (freshAndTier.length > 0) return randomItem(freshAndTier);

  // Next: unseen question in the exact topic regardless of difficulty
  const freshAnyTier = fallbackPool.filter((q) => !recentIds.has(q.id));
  if (freshAnyTier.length > 0) return randomItem(freshAnyTier);

  // Next: matching difficulty even if seen before
  const anyTierMatch = fallbackPool.filter((q) => normalizeTier(q.difficulty) === targetTier);
  if (anyTierMatch.length > 0) return randomItem(anyTierMatch);

  return randomItem(fallbackPool);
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
    const w = weights[normalizeTier(r.difficulty)] || 1;
    possible += w;
    if (r.isCorrect) earned += w;
  }
  const ratio = earned / Math.max(possible, 1);
  if (ratio >= 0.82) return '95+ Ready';
  if (ratio >= 0.65) return 'Competitive 85+';
  if (ratio >= 0.42) return 'Target Climber';
  return 'Foundation Builder';
}

function computeTopicStats(records: DiagnosticRecord[]): TopicStatRow[] {
  const map = new Map<
    string,
    { topic: string; category: 'quantitative' | 'verbal'; correct: number; total: number; seconds: number }
  >();
  for (const r of records) {
    const existing = map.get(r.topic) || {
      topic: r.topic,
      category: r.category,
      correct: 0,
      total: 0,
      seconds: 0,
    };
    existing.total += 1;
    if (r.isCorrect) existing.correct += 1;
    existing.seconds += r.seconds;
    map.set(r.topic, existing);
  }
  return Array.from(map.values())
    .map((t) => ({
      topic: t.topic,
      category: t.category,
      correct: t.correct,
      total: t.total,
      avgSeconds: Math.round(t.seconds / Math.max(t.total, 1)),
    }))
    .sort((a, b) => a.correct / a.total - b.correct / b.total || b.avgSeconds - a.avgSeconds);
}

function getWeaknessTopicsFromStats(stats: TopicStatRow[]): string[] {
  const missed = stats
    .filter((t) => t.total > 0 && t.correct < t.total)
    .sort((a, b) => a.correct / a.total - b.correct / b.total || b.avgSeconds - a.avgSeconds)
    .map((t) => t.topic);
  if (missed.length > 0) return missed.slice(0, 5);
  return [...stats]
    .filter((t) => t.total > 0)
    .sort((a, b) => b.avgSeconds - a.avgSeconds)
    .slice(0, 3)
    .map((t) => t.topic);
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export default function DiagnosticPage() {
  const { questions, recordAttempt } = useQuestionStore();

  const [phase, setPhase] = useState<'intro' | 'active' | 'results'>('intro');
  const [tier, setTier] = useState<QuestionDifficulty>('target');
  const [lastShift, setLastShift] = useState<'up' | 'down' | 'hold' | null>(null);
  const [topicSchedule, setTopicSchedule] = useState<string[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<GATQuestion | null>(null);
  const [selectedOption, setSelectedOption] = useState<OptionId | null>(null);
  const [questionStartedAt, setQuestionStartedAt] = useState<number>(Date.now());
  const [elapsedSec, setElapsedSec] = useState(0);
  const [records, setRecords] = useState<DiagnosticRecord[]>([]);
  const [plan, setPlan] = useState<DiagnosticPlan | null>(null);
  const [planLoading, setPlanLoading] = useState(false);

  // Live SSE + gentle organic drift progress state
  const [reportPercent, setReportPercent] = useState(0);
  const [reportMessage, setReportMessage] = useState('Preparing your diagnostic analysis...');
  const [reportSteps, setReportSteps] = useState<ReportStepLog[]>([]);
  const serverFloorRef = useRef(0);

  // DB History viewer state
  const [history, setHistory] = useState<DiagnosticSessionRow[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [viewingHistoryRow, setViewingHistoryRow] = useState<DiagnosticSessionRow | null>(null);

  const recentQuestionIds = useMemo(() => {
    const ids = new Set<string>();
    for (const s of history.slice(0, 3)) {
      if (Array.isArray(s.records)) {
        for (const r of s.records) {
          if (r?.questionId) ids.add(r.questionId);
        }
      }
    }
    return ids;
  }, [history]);

  // Load saved diagnostic sessions from Supabase
  useEffect(() => {
    let active = true;
    const loadHistory = async () => {
      try {
        const res = await fetch('/api/diagnostic-plan', { cache: 'no-store' });
        if (!res.ok) return;
        const json = await res.json();
        if (active && Array.isArray(json.sessions)) {
          setHistory(json.sessions);
        }
      } catch {
        // leave empty cleanly
      } finally {
        if (active) setHistoryLoading(false);
      }
    };
    void loadHistory();
    return () => {
      active = false;
    };
  }, []);

  // Gentle organic micro-tick between real SSE server events (never sprints & stalls)
  useEffect(() => {
    if (!planLoading) return;
    let cancelled = false;
    let timeoutId: number | undefined;

    const tick = () => {
      const delay = 900 + Math.floor(Math.random() * 900);
      timeoutId = window.setTimeout(() => {
        if (cancelled) return;
        setReportPercent((prev) => {
          const cap = Math.min(serverFloorRef.current + 8, 91);
          if (prev >= cap) return prev;
          const bump = Math.random() > 0.45 ? 1 : 2;
          return Math.min(prev + bump, cap);
        });
        tick();
      }, delay);
    };

    tick();
    return () => {
      cancelled = true;
      if (timeoutId) window.clearTimeout(timeoutId);
    };
  }, [planLoading]);

  useEffect(() => {
    if (phase !== 'active') return;
    const t = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - questionStartedAt) / 1000));
    }, 1000);
    return () => window.clearInterval(t);
  }, [phase, questionStartedAt]);

  const pushProgressUpdate = useCallback((percent: number, message: string, stageKey?: string) => {
    serverFloorRef.current = Math.max(serverFloorRef.current, percent);
    setReportPercent((prev) => Math.max(prev, percent));
    setReportMessage(message);
    if (!message) return;

    setReportSteps((prev) => {
      const id = stageKey || message;
      const exists = prev.findIndex((s) => s.id === id);
      const marked = prev.map((s) => (s.id === id ? { ...s, text: message, done: false } : { ...s, done: true }));
      if (exists >= 0) return marked;
      return [...marked, { id, text: message, done: false }];
    });
  }, []);

  const startDiagnostic = useCallback(() => {
    if (questions.length === 0) return;
    const schedule = buildTopicSchedule();
    const firstTopic = schedule[0];
    const first = pickAdaptiveQuestionForTopic(
      questions,
      firstTopic,
      'target',
      new Set(),
      recentQuestionIds
    );
    setViewingHistoryRow(null);
    setTopicSchedule(schedule);
    setRecords([]);
    setTier('target');
    setLastShift(null);
    setSelectedOption(null);
    setPlan(null);
    setCurrentQuestion(first);
    setQuestionStartedAt(Date.now());
    setElapsedSec(0);
    setPhase('active');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [questions, recentQuestionIds]);

  const finishAndGeneratePlan = useCallback(
    async (finalRecords: DiagnosticRecord[]) => {
      const quantRecs = finalRecords.filter((r) => r.category === 'quantitative');
      const verbalRecs = finalRecords.filter((r) => r.category === 'verbal');
      const quantCorrect = quantRecs.filter((r) => r.isCorrect).length;
      const verbalCorrect = verbalRecs.filter((r) => r.isCorrect).length;
      const avgSeconds =
        finalRecords.length > 0
          ? Math.round((finalRecords.reduce((s, r) => s + r.seconds, 0) / finalRecords.length) * 10) / 10
          : 0;
      const overallLevel = computeLevel(finalRecords);
      const topicStats = computeTopicStats(finalRecords);
      const missedTopics = topicStats.filter((t) => t.correct < t.total).map((t) => t.topic);

      setViewingHistoryRow(null);
      setPhase('results');
      setPlan(null);
      setPlanLoading(true);
      serverFloorRef.current = 8;
      setReportPercent(8);
      setReportSteps([]);
      setReportMessage('Submitting your 12 adaptive answers...');

      try {
        const res = await fetch('/api/diagnostic-plan', {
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
            records: finalRecords,
          }),
        });

        if (!res.ok) {
          setPlanLoading(false);
          return;
        }

        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('text/event-stream') && res.body) {
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';

          while (true) {
            const { done, value } = await reader.read();
            buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
            buffer = buffer.replace(/\r\n/g, '\n');

            let boundary;
            while ((boundary = buffer.indexOf('\n\n')) !== -1) {
              const frame = buffer.slice(0, boundary);
              buffer = buffer.slice(boundary + 2);
              const line = frame
                .split('\n')
                .find((l) => l.startsWith('data:'))
                ?.slice(5)
                .trim();
              if (!line) continue;

              try {
                const evt = JSON.parse(line) as {
                  type: string;
                  stage?: string;
                  percent?: number;
                  message?: string;
                  plan?: DiagnosticPlan;
                  session?: DiagnosticSessionRow | null;
                };

                if (evt.type === 'progress') {
                  pushProgressUpdate(
                    typeof evt.percent === 'number' ? evt.percent : 50,
                    evt.message || 'Working on your report...',
                    evt.stage || evt.message
                  );
                } else if (evt.type === 'complete') {
                  setReportPercent(100);
                  setReportSteps((prev) => prev.map((s) => ({ ...s, done: true })));
                  if (evt.plan) setPlan(evt.plan);
                  if (evt.session) {
                    setHistory((prev) => [evt.session!, ...prev.filter((p) => p.id !== evt.session!.id)]);
                  }
                }
              } catch {
                // ignore malformed frame
              }
            }
            if (done) break;
          }
        } else {
          const json = await res.json();
          if (json.plan) setPlan(json.plan);
          if (json.session) {
            setHistory((prev) => [json.session, ...prev]);
          }
        }
      } catch {
        // leave plan null cleanly if offline
      } finally {
        setPlanLoading(false);
      }
    },
    [pushProgressUpdate]
  );

  const handleSubmitStep = () => {
    if (!currentQuestion || !selectedOption) return;
    const isCorrect = selectedOption === currentQuestion.correctOption;
    const seconds = Math.max(1, Math.round((Date.now() - questionStartedAt) / 1000));

    const nextRecord: DiagnosticRecord = {
      questionId: currentQuestion.id,
      category: currentQuestion.category,
      topic: currentQuestion.topic || 'general',
      difficulty: normalizeTier(currentQuestion.difficulty || tier),
      selectedOption,
      correctOption: currentQuestion.correctOption,
      isCorrect,
      seconds,
    };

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

    const nextTopic = topicSchedule[updatedRecords.length] || 'algebra';
    const usedIds = new Set(updatedRecords.map((r) => r.questionId));
    const nextQ = pickAdaptiveQuestionForTopic(
      questions,
      nextTopic,
      nextTier,
      usedIds,
      recentQuestionIds
    );
    if (!nextQ) {
      void finishAndGeneratePlan(updatedRecords);
      return;
    }

    setCurrentQuestion(nextQ);
    setSelectedOption(null);
    setQuestionStartedAt(Date.now());
    setElapsedSec(0);
  };

  const openSavedReport = (row: DiagnosticSessionRow) => {
    setViewingHistoryRow(row);
    setPlan(row.plan || null);
    setPlanLoading(false);
    setPhase('results');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resultsSummary = useMemo(() => {
    if (viewingHistoryRow) {
      const stats = Array.isArray(viewingHistoryRow.topic_stats)
        ? [...viewingHistoryRow.topic_stats].sort(
            (a, b) => a.correct / Math.max(a.total, 1) - b.correct / Math.max(b.total, 1) || b.avgSeconds - a.avgSeconds
          )
        : [];
      const weaknessTopics =
        viewingHistoryRow.weakest_topics && viewingHistoryRow.weakest_topics.length > 0
          ? viewingHistoryRow.weakest_topics
          : getWeaknessTopicsFromStats(stats);

      return {
        level: viewingHistoryRow.overall_level,
        qRight: viewingHistoryRow.quant_correct,
        qTotal: viewingHistoryRow.quant_total,
        vRight: viewingHistoryRow.verbal_correct,
        vTotal: viewingHistoryRow.verbal_total,
        avgSec: viewingHistoryRow.avg_seconds,
        topics: stats,
        weaknessTopics,
        savedAt: viewingHistoryRow.created_at,
      };
    }

    const qRecs = records.filter((r) => r.category === 'quantitative');
    const vRecs = records.filter((r) => r.category === 'verbal');
    const stats = computeTopicStats(records);
    return {
      level: computeLevel(records),
      qRight: qRecs.filter((r) => r.isCorrect).length,
      qTotal: qRecs.length,
      vRight: vRecs.filter((r) => r.isCorrect).length,
      vTotal: vRecs.length,
      avgSec:
        records.length > 0
          ? Math.round((records.reduce((s, r) => s + r.seconds, 0) / records.length) * 10) / 10
          : 0,
      topics: stats,
      weaknessTopics: getWeaknessTopicsFromStats(stats),
      savedAt: null as string | null,
    };
  }, [viewingHistoryRow, records]);

  const currentOptions =
    currentQuestion?.type === 'comparison'
      ? COMPARISON_OPTIONS
      : currentQuestion?.options || [];

  const weaknessDrillHref = `/practice?mode=weakness&topics=${encodeURIComponent(
    resultsSummary.weaknessTopics.join(',')
  )}&count=12`;

  return (
    <AppShell>
      <div className="max-w-4xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-10 space-y-6 text-[var(--text-primary)]">
        {/* INTRO */}
        {phase === 'intro' && (
          <div className="space-y-6">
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
                    <span>Adaptive All-Topic Check</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    Find your real GAT level across all 12 topics.
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed max-w-2xl">
                    12 randomized, adaptive questions covering every single GAT topic (8 Quant + 4 Verbal) pulled live from our {questions.length > 0 ? questions.length.toLocaleString() : '1,636'}-question bank. Every diagnostic is logged to your account with a personalized weakness drill set.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-4 rounded-2xl bg-[var(--card-bg)] border-2 border-[var(--ink-border)] space-y-1">
                  <div className="font-black uppercase text-[var(--text-primary)]">All 12 GAT Topics</div>
                  <div className="text-[var(--text-muted)]">Fresh random questions from every Quant &amp; Verbal topic each run.</div>
                </div>
                <div className="p-4 rounded-2xl bg-[var(--card-bg)] border-2 border-[var(--ink-border)] space-y-1">
                  <div className="font-black uppercase text-[var(--text-primary)]">Logged History</div>
                  <div className="text-[var(--text-muted)]">Every diagnostic score, topic breakdown, and AI plan is saved forever.</div>
                </div>
                <div className="p-4 rounded-2xl bg-[var(--card-bg)] border-2 border-[var(--ink-border)] space-y-1">
                  <div className="font-black uppercase text-[var(--text-primary)]">Weakness Drill Set</div>
                  <div className="text-[var(--text-muted)]">Instant personalized practice pack built directly around what you miss.</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={startDiagnostic}
                  disabled={questions.length === 0}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-[var(--accent)] border-2 border-[#0D120F] shadow-[4px_4px_0px_#0D120F] text-[#0D120F] text-sm font-black uppercase tactile-press disabled:opacity-45 cursor-pointer"
                >
                  <span>
                    {questions.length === 0
                      ? 'Loading Question Bank...'
                      : 'Start Adaptive Diagnostic'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono font-bold text-[var(--text-muted)] flex items-center gap-1.5">
                  <TimerHourglassIcon className="w-4 h-4 text-[var(--warm)]" /> ~8 to 10 minutes
                </span>
              </div>
            </motion.section>

            {/* Saved Diagnostic History */}
            <section className="nb-card rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm sm:text-base font-black uppercase tracking-tight flex items-center gap-2">
                  <History className="w-4 h-4 text-[var(--accent-strong)]" />
                  <span>Past Diagnostic Reports</span>
                </h2>
                <span className="font-mono text-[11px] font-bold text-[var(--text-muted)]">
                  {history.length} saved
                </span>
              </div>

              {historyLoading ? (
                <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-muted)] py-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Loading your saved diagnostics...</span>
                </div>
              ) : history.length === 0 ? (
                <p className="text-xs sm:text-sm text-[var(--text-muted)] font-medium">
                  No diagnostics logged yet. Complete your first 12-question run to unlock your saved report history.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {history.map((row) => (
                    <div
                      key={row.id}
                      className="p-4 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-[var(--accent)] border border-[#0D120F] text-[#0D120F] font-mono text-[10px] font-black uppercase">
                            {row.overall_level}
                          </span>
                          <span className="font-mono text-xs font-black text-[var(--text-primary)]">
                            {row.total_correct}/{row.total_questions}
                          </span>
                          <span className="text-[11px] font-mono text-[var(--text-muted)]">
                            ({row.quant_correct}/{row.quant_total} Q &middot; {row.verbal_correct}/{row.verbal_total} V &middot; {row.avg_seconds}s avg)
                          </span>
                        </div>
                        <div className="text-[11px] font-medium text-[var(--text-muted)]">
                          {formatDate(row.created_at)}
                          {row.weakest_topics?.length > 0 && (
                            <span className="ml-2">
                              Weakest:{' '}
                              <strong className="text-[var(--text-primary)] capitalize">
                                {row.weakest_topics.slice(0, 2).map((t) => t.replace(/_/g, ' ')).join(', ')}
                              </strong>
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => openSavedReport(row)}
                        className="px-3.5 py-2 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] hover:bg-[var(--accent-soft)] font-mono text-[11px] font-black uppercase cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <span>View Report</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ACTIVE ADAPTIVE QUIZ */}
        {phase === 'active' && currentQuestion && (
          <div className="space-y-4">
            <div className="rounded-2xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-mono font-extrabold text-[var(--text-primary)]">
                  Q{records.length + 1} / {TOTAL_DIAGNOSTIC_QS}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[11px] font-bold capitalize">
                  {(currentQuestion.topic || currentQuestion.category).replace(/_/g, ' ')}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--warm-soft)] text-[var(--warm)] text-[11px] font-bold capitalize">
                  {lastShift === 'up' && <TrendingUp className="w-3 h-3" />}
                  {lastShift === 'down' && <TrendingDown className="w-3 h-3" />}
                  {lastShift === 'hold' && <Minus className="w-3 h-3" />}
                  {tier}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[var(--text-muted)]">
                <TimerHourglassIcon className="w-4 h-4" />
                <span>{elapsedSec}s</span>
              </div>
            </div>

            <div className="h-2.5 rounded-full border border-[#0D120F] bg-[var(--panel-subtle)] overflow-hidden">
              <motion.div
                animate={{ width: `${(records.length / TOTAL_DIAGNOSTIC_QS) * 100}%` }}
                transition={BOUNCY_SPRING}
                className="h-full bg-[var(--accent)]"
              />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentQuestion.id}
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={BOUNCY_SPRING}
                className="nb-card rounded-2xl p-6 sm:p-8 shadow-xs space-y-6"
              >
                {currentQuestion.readingPassage && (
                  <div className="p-4 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] text-xs sm:text-sm leading-relaxed max-h-56 overflow-y-auto">
                    <MathText text={currentQuestion.readingPassage} />
                  </div>
                )}

                <div className="text-base sm:text-lg font-bold leading-relaxed">
                  <MathText text={currentQuestion.prompt || ''} />
                </div>

                {currentQuestion.type === 'comparison' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-4 rounded-2xl bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] text-center space-y-1">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                        Quantity A
                      </div>
                      <div className="font-bold">
                        <MathText text={(currentQuestion as any).columnA || ''} />
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] text-center space-y-1">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                        Quantity B
                      </div>
                      <div className="font-bold">
                        <MathText text={(currentQuestion as any).columnB || ''} />
                      </div>
                    </div>
                  </div>
                )}

                {currentQuestion.figure && <UniversalFigure figure={currentQuestion.figure} />}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentOptions.map((opt) => {
                    const active = selectedOption === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedOption(opt.id)}
                        className={`p-4 rounded-2xl border-2 text-left text-sm font-semibold flex items-center gap-3 tactile-press cursor-pointer ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-primary)] hover:border-[var(--accent)]/40'
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-mono font-extrabold shrink-0 ${
                            active
                              ? 'bg-[var(--accent)] text-[#0D120F]'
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
                    className="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    Exit diagnostic
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitStep}
                    disabled={!selectedOption}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[var(--accent)] border-2 border-[#0D120F] shadow-[3px_3px_0px_#0D120F] text-[#0D120F] text-sm font-black uppercase disabled:opacity-35 tactile-press cursor-pointer"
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
            {!viewingHistoryRow && <CelebrationBurst active />}

            {viewingHistoryRow && (
              <button
                type="button"
                onClick={() => {
                  setViewingHistoryRow(null);
                  setPhase('intro');
                }}
                className="inline-flex items-center gap-1.5 font-mono text-xs font-black uppercase text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back to Diagnostic History</span>
              </button>
            )}

            <section className="rounded-2xl border-2 border-[var(--ink-border)] bg-[var(--accent-soft)] shadow-[6px_6px_0px_var(--shadow-ink)] p-7 sm:p-9 space-y-5 text-center">
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-2xl bg-[var(--card-bg)] border-2 border-[var(--ink-border)] flex items-center justify-center shadow-[3px_3px_0px_var(--shadow-ink)]">
                  <TrophyShellIcon className="w-9 h-9 text-[var(--accent)]" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[var(--warm)] border-2 border-[#0D120F] text-[#0D120F] font-mono text-[11px] font-black uppercase tracking-wider shadow-[2px_2px_0px_#0D120F]">
                  {resultsSummary.savedAt
                    ? `Saved Report // ${formatDate(resultsSummary.savedAt)}`
                    : 'Congratulations! Diagnostic Complete'}
                </div>
                <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
                  {resultsSummary.level}
                </h1>
                <p className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                  Overall Score:{' '}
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

            {/* Personalized Weakness Drill CTA */}
            {resultsSummary.weaknessTopics.length > 0 && (
              <section className="nb-card rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-2 border-[var(--ink-border)]">
                <div className="space-y-2 min-w-0">
                  <div className="flex items-center gap-2 font-mono text-xs font-black uppercase text-[var(--accent-strong)]">
                    <Target className="w-4 h-4 shrink-0" />
                    <span>Personalized Weakness Set</span>
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-[var(--text-muted)]">
                    We built a fresh 12-question drill pulled randomly from the exact topics you need most:
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {resultsSummary.weaknessTopics.map((t) => (
                      <span
                        key={t}
                        className="px-2.5 py-0.5 rounded-md bg-[var(--warm)] border border-[#0D120F] text-[#0D120F] font-mono text-[10px] font-black uppercase"
                      >
                        {t.replace(/_/g, ' ')}
                      </span>
                    ))}
                  </div>
                </div>

                <Link
                  href={weaknessDrillHref}
                  className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[var(--accent)] border-2 border-[#0D120F] shadow-[4px_4px_0px_#0D120F] text-[#0D120F] text-xs font-black uppercase tactile-press"
                >
                  <Zap className="w-4 h-4 fill-current" />
                  <span>Start Weakness Drill</span>
                </Link>
              </section>
            )}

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
                    <span>Live</span>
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
                      {reportMessage}
                    </p>
                  </div>

                  {/* Real SSE Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between font-mono text-[11px] font-black uppercase">
                      <span className="text-[var(--accent-strong)]">Progress</span>
                      <span>{reportPercent}%</span>
                    </div>
                    <div className="h-3 rounded-full border-2 border-[#0D120F] bg-[var(--card-bg)] overflow-hidden">
                      <motion.div
                        initial={{ width: '6%' }}
                        animate={{ width: `${reportPercent}%` }}
                        transition={{ duration: 0.35, ease: 'easeOut' }}
                        className="h-full bg-[var(--accent)]"
                      />
                    </div>
                  </div>

                  {/* Live Stage Log */}
                  <div className="space-y-2">
                    {reportSteps.map((step) => (
                      <div
                        key={step.id}
                        className={`flex items-center gap-3 p-3 rounded-xl border-2 text-xs sm:text-sm transition-colors ${
                          step.done
                            ? 'bg-[var(--accent-soft)] border-[var(--accent)]/40 font-semibold text-[var(--text-primary)]'
                            : 'bg-[var(--card-bg)] border-[#0D120F] shadow-[3px_3px_0px_#0D120F] font-bold text-[var(--text-primary)]'
                        }`}
                      >
                        {step.done ? (
                          <CheckCircle2 className="w-4 h-4 text-[var(--accent-strong)] shrink-0" />
                        ) : (
                          <Loader2 className="w-4 h-4 text-[var(--accent-strong)] animate-spin shrink-0" />
                        )}
                        <span>{step.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : plan ? (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={BOUNCY_SPRING}
                  className="space-y-4"
                >
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                    {plan.summary.replace(/\*\*/g, '')}
                  </p>
                  <div className="space-y-2">
                    {plan.priorities.map((item, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-2.5 text-sm font-medium p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)]"
                      >
                        <span className="w-5 h-5 rounded-full bg-[var(--accent)] text-[#0D120F] text-[11px] font-mono font-black flex items-center justify-center shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span>{item.replace(/\*\*/g, '')}</span>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    {plan.days.map((d) => (
                      <div
                        key={d.day}
                        className="p-3.5 rounded-2xl bg-[var(--panel-subtle)] border border-[var(--border-subtle)] space-y-1"
                      >
                        <div className="flex items-center justify-between text-xs gap-2">
                          <span className="font-mono font-extrabold text-[var(--accent)] shrink-0">
                            {d.day}
                          </span>
                          <span className="font-bold text-[var(--text-primary)] truncate">
                            {d.focus}
                          </span>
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
              <div className="px-6 py-4 border-b border-[var(--border-subtle)] font-black uppercase text-sm">
                Topic Breakdown (All Tested Topics)
              </div>
              <div className="divide-y divide-[var(--border-subtle)]">
                {resultsSummary.topics.map((t) => {
                  const pct = Math.round((t.correct / Math.max(t.total, 1)) * 100);
                  return (
                    <div
                      key={t.topic}
                      className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm"
                    >
                      <div className="flex items-center gap-3">
                        {pct >= 75 ? (
                          <CheckCircle2 className="w-4 h-4 text-[var(--accent)] shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-[var(--danger)] shrink-0" />
                        )}
                        <span className="font-bold capitalize">{t.topic.replace(/_/g, ' ')}</span>
                        <span className="text-xs text-[var(--text-muted)] font-mono">
                          {t.correct}/{t.total} ({t.avgSeconds}s avg)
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
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] text-xs font-black uppercase tactile-press cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retake Diagnostic</span>
              </button>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[var(--accent)] border-2 border-[#0D120F] shadow-[3px_3px_0px_#0D120F] text-[#0D120F] text-sm font-black uppercase tactile-press"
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
