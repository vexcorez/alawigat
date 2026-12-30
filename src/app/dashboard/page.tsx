'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Edit2, CheckCircle2 } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import {
  LearnBookIcon,
  MockTargetIcon,
  PracticeBoltIcon,
  StatsChartIcon,
  DiagnosticCompassIcon,
  TimerHourglassIcon,
} from '@/components/ui/BrandIcons';
import { BrutalCard, BrutalButton } from '@/components/ui/BrutalPrimitives';
import { useQuestionStore } from '@/context/QuestionStore';
import { useLessonStore } from '@/context/LessonStore';
import AlawiAIAnnouncement from '@/components/announcements/AlawiAIAnnouncement';
import { APPLE_EASE, ScrollCardDrift } from '@/components/ui/MotionPrimitives';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

interface DiagnosticSnapshot {
  date: string;
  overallLevel: string;
  quantCorrect: number;
  quantTotal: number;
  verbalCorrect: number;
  verbalTotal: number;
  avgSeconds: number;
  weakestTopic: string | null;
}

export default function DashboardPage() {
  const { questions, answeredCount, correctCount, attempts } = useQuestionStore();
  const { lessons, completedLessonIds } = useLessonStore();

  const [examDateStr, setExamDateStr] = useState<string>('');
  const [targetScoreGoal, setTargetScoreGoal] = useState<string>('95');
  const [isEditingDate, setIsEditingDate] = useState(false);
  const [diagnosticSnap, setDiagnosticSnap] = useState<DiagnosticSnapshot | null>(null);
  const [mockCount, setMockCount] = useState<number>(0);
  const [userId, setUserId] = useState<string | null>(null);

  // Sync profile + mock exam history straight from live Supabase ALAWIGAT
  useEffect(() => {
    try {
      const diag = localStorage.getItem('gat_diagnostic_latest_v1');
      if (diag) setDiagnosticSnap(JSON.parse(diag));
    } catch {}

    try {
      const stored = localStorage.getItem('alawigat_user_onboarding');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.examDate) setExamDateStr(parsed.examDate);
        if (parsed.targetScore) setTargetScoreGoal(String(parsed.targetScore));
      } else {
        const d = new Date();
        d.setDate(d.getDate() + 45);
        setExamDateStr(d.toISOString().split('T')[0]);
      }
    } catch {}

    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return;
      setUserId(user.id);

      const [{ data: profile }, { count }] = await Promise.all([
        supabase.from('profiles').select('target_score, exam_date').eq('id', user.id).maybeSingle(),
        supabase.from('mock_exam_results').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
      ]);

      if (profile?.target_score) setTargetScoreGoal(String(profile.target_score));
      if (profile?.exam_date) setExamDateStr(profile.exam_date);
      if (typeof count === 'number') setMockCount(count);
    });
  }, []);

  const [daysLeft, setDaysLeft] = useState<number | null>(null);
  useEffect(() => {
    if (!examDateStr) return;
    const diff = new Date(examDateStr).getTime() - Date.now();
    setDaysLeft(Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24))));
  }, [examDateStr]);

  const handleUpdateExamDate = async (newDate: string) => {
    setExamDateStr(newDate);
    setIsEditingDate(false);
    try {
      const stored = JSON.parse(localStorage.getItem('alawigat_user_onboarding') || '{}');
      stored.examDate = newDate;
      localStorage.setItem('alawigat_user_onboarding', JSON.stringify(stored));
    } catch {}

    if (userId) {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        await supabase
          .from('profiles')
          .update({ exam_date: newDate, updated_at: new Date().toISOString() })
          .eq('id', userId);
      }
    }
  };

  const attemptsList = useMemo(() => Object.values(attempts || {}), [attempts]);

  const metrics = useMemo(() => {
    const totalSolved = attemptsList.length > 0 ? attemptsList.length : answeredCount;
    let quantSolved = 0, quantCorrect = 0, verbalSolved = 0, verbalCorrect = 0;
    const topicStats: Record<string, { total: number; correct: number }> = {};

    for (const att of attemptsList) {
      const q = questions.find((item) => item.id === att.questionId);
      if (q?.category === 'verbal') { verbalSolved++; if (att.isCorrect) verbalCorrect++; }
      else if (q?.category === 'quantitative') { quantSolved++; if (att.isCorrect) quantCorrect++; }
      if (q?.topic) {
        if (!topicStats[q.topic]) topicStats[q.topic] = { total: 0, correct: 0 };
        topicStats[q.topic].total++;
        if (att.isCorrect) topicStats[q.topic].correct++;
      }
    }

    const totalCorrect =
      attemptsList.length > 0 ? attemptsList.filter((a) => a.isCorrect).length : correctCount;
    const overallAcc = totalSolved > 0 ? Math.round((totalCorrect / totalSolved) * 100) : null;
    const quantAcc = quantSolved > 0 ? Math.round((quantCorrect / quantSolved) * 100) : null;
    const verbalAcc = verbalSolved > 0 ? Math.round((verbalCorrect / verbalSolved) * 100) : null;
    const projectedScore =
      totalSolved >= 5
        ? Math.min(100, Math.max(50, Math.round(50 + (totalCorrect / totalSolved) * 50)))
        : null;
    const weakest = Object.entries(topicStats)
      .filter(([, s]) => s.total >= 1)
      .map(([topic, s]) => ({ topic, acc: s.correct / s.total, total: s.total }))
      .sort((a, b) => a.acc - b.acc)[0];

    return { totalSolved, overallAcc, quantSolved, quantAcc, verbalSolved, verbalAcc, projectedScore, weakestTopic: weakest || null };
  }, [attemptsList, answeredCount, correctCount, questions]);

  const targetNum = parseInt(targetScoreGoal, 10) || 95;
  const nextLesson = lessons.find((l) => !completedLessonIds.includes(l.id)) || lessons[0];

  return (
    <AppShell>
      <div className="p-4 sm:p-8 max-w-6xl w-full mx-auto space-y-6 font-sans">
        {/* Header Row */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: APPLE_EASE }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div className="space-y-3">
            <AlawiAIAnnouncement />
            <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight leading-none">
              Study Desk
            </h1>
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs font-bold text-[var(--text-muted)]">
              <span>[ GOAL: {targetNum}+ ]</span>
              <span className="inline-flex items-center gap-1.5">
                [ EXAM:
                {isEditingDate ? (
                  <input
                    type="date"
                    value={examDateStr}
                    onChange={(e) => void handleUpdateExamDate(e.target.value)}
                    onBlur={() => setIsEditingDate(false)}
                    autoFocus
                    className="px-1.5 py-0.5 border-2 border-[var(--ink-border)] bg-[var(--card-bg)] text-[var(--text-primary)] font-mono"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsEditingDate(true)}
                    className="inline-flex items-center gap-1 text-[var(--text-primary)] underline cursor-pointer"
                  >
                    {examDateStr || 'SET'} <Edit2 className="w-3 h-3" />
                  </button>
                )}
                ]
              </span>
            </div>
          </div>

          {daysLeft !== null && (
            <div className="nb-card rounded-xl px-4 py-3 inline-flex items-center gap-3 self-start sm:self-auto">
              <div className="w-10 h-10 rounded-lg bg-[var(--warm)] border-2 border-[#0D120F] flex items-center justify-center text-[#0D120F]">
                <TimerHourglassIcon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-black font-mono leading-none">{daysLeft}D</div>
                <div className="font-mono text-[10px] font-bold uppercase text-[var(--text-muted)]">
                  To Test Day
                </div>
              </div>
            </div>
          )}
        </motion.div>

        {/* Primary Action Banner */}
        <BrutalCard variant="slice" fullHeight={false} tabLabel={diagnosticSnap ? 'PLACEMENT // LIVE' : 'NEXT STEP'} sticker="PRIORITY">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              {diagnosticSnap ? (
                <>
                  <h2 className="text-xl sm:text-2xl font-black uppercase">
                    {diagnosticSnap.overallLevel}{' '}
                    <span className="font-mono text-base text-[var(--accent-strong)]">
                      [{diagnosticSnap.quantCorrect}/{diagnosticSnap.quantTotal}Q &middot; {diagnosticSnap.verbalCorrect}/{diagnosticSnap.verbalTotal}V]
                    </span>
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                    {diagnosticSnap.weakestTopic
                      ? `Weakest topic: ${diagnosticSnap.weakestTopic.replace(/_/g, ' ')}. Drill it now.`
                      : `Pace: ${diagnosticSnap.avgSeconds}s/Q.`}
                  </p>
                </>
              ) : metrics.weakestTopic ? (
                <>
                  <h2 className="text-xl sm:text-2xl font-black uppercase">
                    Drill {metrics.weakestTopic.topic.replace(/_/g, ' ')}
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--text-muted)] font-mono">
                    [ {Math.round(metrics.weakestTopic.acc * 100)}% over {metrics.weakestTopic.total} answered ]
                  </p>
                </>
              ) : (
                <>
                  <h2 className="text-xl sm:text-2xl font-black uppercase">
                    12-Question Adaptive Diagnostic
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                    Pinpoint your level &amp; unlock a 7-day study roadmap.
                  </p>
                </>
              )}
            </div>

            <BrutalButton
              href={
                diagnosticSnap?.weakestTopic
                  ? `/practice?topic=${encodeURIComponent(diagnosticSnap.weakestTopic)}`
                  : '/diagnostic'
              }
              variant="tagged"
              sticker="RECOMMENDED"
              className="shrink-0"
            >
              <span>{diagnosticSnap?.weakestTopic ? 'Drill Weak Spot' : 'Start Check'}</span>
              <ArrowRight className="w-4 h-4" />
            </BrutalButton>
          </div>
        </BrutalCard>

        {/* Live Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
          <div className="nb-card rounded-xl p-5 space-y-1.5 min-w-0">
            <div className="font-mono text-[11px] font-extrabold uppercase text-[var(--text-muted)]">
              [ EST. SCORE ]
            </div>
            <div className="text-3xl lg:text-4xl font-black font-mono">
              {metrics.projectedScore !== null ? `${metrics.projectedScore}` : '-'}
              {metrics.projectedScore !== null && <span className="text-lg text-[var(--text-muted)]">/100</span>}
            </div>
            <div className="text-xs text-[var(--text-muted)] font-mono">
              {metrics.projectedScore !== null ? `Target: ${targetNum}+` : `${Math.max(1, 5 - metrics.totalSolved)} Qs to unlock`}
            </div>
          </div>

          <div className="nb-card rounded-xl p-5 space-y-1.5 min-w-0">
            <div className="font-mono text-[11px] font-extrabold uppercase text-[var(--text-muted)]">
              [ DRILLS ]
            </div>
            <div className="text-3xl lg:text-4xl font-black font-mono">
              {metrics.totalSolved}
              {metrics.overallAcc !== null && (
                <span className="text-lg text-[var(--accent-strong)] ml-2">{metrics.overallAcc}%</span>
              )}
            </div>
            <div className="text-xs text-[var(--text-muted)] font-mono">
              Q:{metrics.quantAcc !== null ? `${metrics.quantAcc}%` : '-'} &middot; V:{metrics.verbalAcc !== null ? `${metrics.verbalAcc}%` : '-'} &middot; Mocks:{mockCount}
            </div>
          </div>

          <div className="nb-card rounded-xl p-5 space-y-1.5 min-w-0">
            <div className="font-mono text-[11px] font-extrabold uppercase text-[var(--text-muted)]">
              [ LESSONS ]
            </div>
            <div className="text-3xl lg:text-4xl font-black font-mono">
              {completedLessonIds.length}
              <span className="text-lg text-[var(--text-muted)]">/{lessons.length}</span>
            </div>
            <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5 truncate">
              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-strong)] shrink-0" />
              <span className="truncate">{nextLesson?.title || 'All mastered'}</span>
            </div>
          </div>
        </div>

        {/* 4 Unorthodox Module Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 items-stretch">
          {[
            { href: '/foundation', title: 'Learn', meta: `${lessons.length} LESSONS`, desc: 'Live concept labs & shortcuts.', icon: LearnBookIcon, variant: 'stepped' as const, btn: 'tabbed' as const, cta: 'Explore', tabCode: '[01]' },
            { href: '/practice', title: 'Practice', meta: `${questions.length} QS`, desc: 'Drills, keys & Alawi AI.', icon: PracticeBoltIcon, variant: 'slice' as const, btn: 'slanted' as const, cta: 'Drill >>>' },
            { href: '/arena', title: 'Mock Exam', meta: '11Q + 13V', desc: 'Stratified 50-min CBT.', icon: MockTargetIcon, variant: 'stacked' as const, btn: 'stacked' as const, cta: 'Launch Mock' },
            { href: '/analytics', title: 'Stats', meta: 'REAL DATA', desc: 'Pace, rush & topic map.', icon: StatsChartIcon, variant: 'notch' as const, btn: 'chamfered' as const, cta: 'View Stats' },
          ].map((mod, i) => (
            <ScrollCardDrift key={mod.href} index={i}>
              <BrutalCard variant={mod.variant} tabLabel={mod.meta} accentShadow={i % 2 === 0}>
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-[var(--accent)] border-2 border-[#0D120F] flex items-center justify-center p-1.5">
                    <mod.icon className="w-full h-full" />
                  </div>
                  <h3 className="text-lg font-black uppercase">{mod.title}</h3>
                  <p className="text-xs text-[var(--text-muted)]">{mod.desc}</p>
                </div>
                <div className="pt-5">
                  <BrutalButton
                    href={mod.href}
                    variant={mod.btn}
                    tabCode={mod.tabCode}
                    fullWidth
                    className="!py-2.5 !text-[11px]"
                  >
                    {mod.cta}
                  </BrutalButton>
                </div>
              </BrutalCard>
            </ScrollCardDrift>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
