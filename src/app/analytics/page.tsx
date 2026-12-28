'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { BarChart3, Zap, Clock, ArrowRight } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import { useQuestionStore } from '@/context/QuestionStore';

export default function AnalyticsPage() {
  const { answeredCount, correctCount, attempts, questions } = useQuestionStore();

  const attemptsList = useMemo(() => Object.values(attempts || {}), [attempts]);
  const hasData = attemptsList.length > 0;

  const stats = useMemo(() => {
    const total = attemptsList.length;
    const correct = attemptsList.filter((a) => a.isCorrect).length;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

    const totalSeconds = attemptsList.reduce(
      (sum, a) => sum + (Number(a.timeSpentSeconds) || 0),
      0
    );
    const avgPace = total > 0 ? Math.round((totalSeconds / total) * 10) / 10 : 0;

    const mistakes = attemptsList.filter((a) => !a.isCorrect);
    const rushMistakes = mistakes.filter(
      (a) => (a.timeSpentSeconds && a.timeSpentSeconds <= 18) || a.errorTag === 'speed_trap'
    ).length;
    const overTimeCount = attemptsList.filter(
      (a) => (a.timeSpentSeconds && a.timeSpentSeconds >= 75) || a.errorTag === 'formula_gap'
    ).length;

    let qTotal = 0;
    let qCorrect = 0;
    let vTotal = 0;
    let vCorrect = 0;
    const topicMap: Record<
      string,
      { total: number; correct: number; seconds: number; category: string }
    > = {};

    for (const att of attemptsList) {
      const q = questions.find((item) => item.id === att.questionId);
      const topic = q?.topic || 'general';
      const category = q?.category || 'quantitative';
      if (category === 'verbal') {
        vTotal++;
        if (att.isCorrect) vCorrect++;
      } else {
        qTotal++;
        if (att.isCorrect) qCorrect++;
      }
      if (!topicMap[topic]) topicMap[topic] = { total: 0, correct: 0, seconds: 0, category };
      topicMap[topic].total++;
      if (att.isCorrect) topicMap[topic].correct++;
      topicMap[topic].seconds += Number(att.timeSpentSeconds) || 0;
    }

    const topics = Object.entries(topicMap)
      .map(([name, data]) => {
        const acc = Math.round((data.correct / data.total) * 100);
        const avg = Math.round(data.seconds / data.total);
        return {
          rawName: name,
          label: name.replace(/_/g, ' '),
          category: data.category === 'verbal' ? 'Verbal' : 'Quant',
          total: data.total,
          accuracy: acc,
          avgTime: avg,
        };
      })
      .sort((a, b) => a.accuracy - b.accuracy);

    return {
      total,
      correct,
      accuracy,
      avgPace,
      rushMistakes,
      rushPct: mistakes.length > 0 ? Math.round((rushMistakes / mistakes.length) * 100) : 0,
      overTimeCount,
      overTimePct: total > 0 ? Math.round((overTimeCount / total) * 100) : 0,
      qTotal,
      qAcc: qTotal > 0 ? Math.round((qCorrect / qTotal) * 100) : null,
      vTotal,
      vAcc: vTotal > 0 ? Math.round((vCorrect / vTotal) * 100) : null,
      topics,
    };
  }, [attemptsList, questions]);

  return (
    <AppShell>
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6 text-[var(--text-primary)]">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Performance Analytics
            </h1>
            <p className="text-sm text-[var(--text-muted)]">
              Measured strictly from your answered practice questions and mock exams.
            </p>
          </div>
          {hasData && (
            <div className="flex items-center gap-2 text-xs font-mono font-bold">
              <span className="px-3 py-1.5 rounded-xl bg-[var(--card-bg)] border border-[var(--border-subtle)]">
                {stats.total} answered
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                {stats.accuracy}% accuracy
              </span>
            </div>
          )}
        </header>

        {!hasData ? (
          <div className="nb-card rounded-2xl p-10 sm:p-14 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[var(--panel-subtle)] text-[var(--accent)] flex items-center justify-center mx-auto">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-extrabold">No data yet</h2>
            <p className="text-sm text-[var(--text-muted)] max-w-md mx-auto">
              Every metric on this page is computed from real attempts. Answer a few practice questions or complete a 24-question mock exam to see your pace and topic breakdown.
              {answeredCount > 0 && correctCount >= 0 ? '' : ''}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                href="/practice"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold tactile-press"
              >
                <Zap className="w-4 h-4" />
                <span>Start Practice</span>
              </Link>
              <Link
                href="/arena"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--card-bg)] text-sm font-bold tactile-press"
              >
                <span>Take 11Q + 13V Mock</span>
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Top 4 Real KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="nb-card rounded-2xl p-5 space-y-1">
                <div className="text-xs font-semibold text-[var(--text-muted)]">Accuracy</div>
                <div className="text-3xl font-extrabold font-mono">{stats.accuracy}%</div>
                <div className="text-xs text-[var(--text-muted)]">
                  {stats.correct} of {stats.total} right
                </div>
              </div>

              <div className="nb-card rounded-2xl p-5 space-y-1">
                <div className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Avg Pace
                </div>
                <div className="text-3xl font-extrabold font-mono">{stats.avgPace}s</div>
                <div className="text-xs text-[var(--text-muted)]">
                  Target: &le; 60s / question
                </div>
              </div>

              <div className="nb-card rounded-2xl p-5 space-y-1">
                <div className="text-xs font-semibold text-[var(--text-muted)]">Rush Errors (&le;18s)</div>
                <div className="text-3xl font-extrabold font-mono text-[var(--warm)]">
                  {stats.rushPct}%
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  {stats.rushMistakes} of your misses
                </div>
              </div>

              <div className="nb-card rounded-2xl p-5 space-y-1">
                <div className="text-xs font-semibold text-[var(--text-muted)]">Over-time (&ge;75s)</div>
                <div className="text-3xl font-extrabold font-mono">{stats.overTimePct}%</div>
                <div className="text-xs text-[var(--text-muted)]">
                  {stats.overTimeCount} slow questions
                </div>
              </div>
            </div>

            {/* Quant vs Verbal Split */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: 'Quantitative', acc: stats.qAcc, total: stats.qTotal },
                { label: 'Verbal', acc: stats.vAcc, total: stats.vTotal },
              ].map((sec) => (
                <div
                  key={sec.label}
                  className="nb-card rounded-2xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm">{sec.label}</span>
                    <span className="font-mono font-extrabold text-sm">
                      {sec.acc !== null ? `${sec.acc}%` : '-'}{' '}
                      <span className="text-xs font-normal text-[var(--text-muted)]">
                        ({sec.total} Qs)
                      </span>
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[var(--panel-subtle)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                      style={{ width: `${sec.acc ?? 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Topic Breakdown Table */}
            <section className="nb-card rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
                <h2 className="font-extrabold text-base">Topic Mastery</h2>
                <span className="text-xs text-[var(--text-muted)]">Sorted weakest first</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead className="bg-[var(--panel-subtle)]/60 text-xs font-bold text-[var(--text-muted)] uppercase">
                    <tr>
                      <th className="px-6 py-3">Topic</th>
                      <th className="px-4 py-3">Section</th>
                      <th className="px-4 py-3 font-mono">Answered</th>
                      <th className="px-4 py-3 font-mono">Accuracy</th>
                      <th className="px-4 py-3 font-mono">Avg Pace</th>
                      <th className="px-6 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {stats.topics.map((t) => (
                      <tr key={t.rawName} className="hover:bg-[var(--panel-subtle)]/35 transition-colors">
                        <td className="px-6 py-3.5 font-bold capitalize">{t.label}</td>
                        <td className="px-4 py-3.5 text-xs text-[var(--text-muted)]">{t.category}</td>
                        <td className="px-4 py-3.5 font-mono text-xs">{t.total}</td>
                        <td className="px-4 py-3.5 font-mono font-bold">
                          <span
                            className={
                              t.accuracy >= 80
                                ? 'text-[var(--accent)]'
                                : t.accuracy >= 55
                                ? 'text-[var(--warm)]'
                                : 'text-rose-600 dark:text-rose-400'
                            }
                          >
                            {t.accuracy}%
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-[var(--text-muted)]">
                          {t.avgTime}s
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <Link
                            href={`/practice?topic=${encodeURIComponent(t.rawName)}`}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)] hover:underline whitespace-nowrap"
                          >
                            Drill <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
