'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  XCircle,
  ChevronDown,
  RotateCcw,
  Target,
  Zap,
  AlertTriangle,
  Bookmark,
  Clock,
} from 'lucide-react';
import type { GATQuestion, OptionId } from '@/types/gat';
import { COMPARISON_OPTIONS } from '@/types/gat';
import { getQuestionExplanationSteps, getQuestionShortcut } from '@/lib/questionUtils';
import MathText from '@/components/math/MathText';
import SolutionWalkthrough from '@/components/exam/SolutionWalkthrough';
import { TurtleMascot } from '@/components/ui/OwlLogo';
import { BrutalButton } from '@/components/ui/BrutalPrimitives';
import { BOUNCY_SPRING, CelebrationBurst } from '@/components/ui/MotionPrimitives';
import { LearnBookIcon, PracticeBoltIcon } from '@/components/ui/BrandIcons';

export interface MockSectionSummary {
  sectionNumber: number;
  total: number;
  correct: number;
  quantCorrect: number;
  quantTotal: number;
  verbalCorrect: number;
  verbalTotal: number;
}

export interface MockTopicStat {
  topic: string;
  category: 'quantitative' | 'verbal';
  correct: number;
  total: number;
  accuracyPct: number;
}

export interface MockReviewItem {
  sectionNumber: number;
  questionIndexInSection: number;
  question: GATQuestion;
  selectedOption: OptionId | null;
  isCorrect: boolean;
  isFlagged: boolean;
  secondsSpent: number;
}

export interface MockExamReport {
  id: string;
  examTitle: string;
  examId: string;
  date: string;
  sectionsCount: number;
  totalQuestions: number;
  correctCount: number;
  quantCorrect: number;
  quantTotal: number;
  verbalCorrect: number;
  verbalTotal: number;
  projectedScore: number;
  totalTimeSeconds: number;
  avgSecondsPerQuestion: number;
  sectionSummaries: MockSectionSummary[];
  topicStats: MockTopicStat[];
  weaknessTopics: string[];
  items: MockReviewItem[];
}

function getTierInfo(score: number): { label: string; tone: string } {
  if (score >= 92) return { label: '95+ Elite', tone: 'bg-[var(--accent)] text-[#0D120F]' };
  if (score >= 82) return { label: '85+ Competitive', tone: 'bg-[var(--accent)] text-[#0D120F]' };
  if (score >= 70) return { label: '75+ Target', tone: 'bg-[var(--warm)] text-[#0D120F]' };
  return { label: 'Foundation Builder', tone: 'bg-rose-500 text-white' };
}

function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}m ${secs.toString().padStart(2, '0')}s`;
}

export default function MockExamResultsView({
  report,
  onRetake,
  onBackToCatalog,
  isSavedView = false,
}: {
  report: MockExamReport;
  onRetake: () => void;
  onBackToCatalog: () => void;
  isSavedView?: boolean;
}) {
  const [reviewFilter, setReviewFilter] = useState<string>('missed');
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const accuracyPct = Math.round(
    (report.correctCount / Math.max(report.totalQuestions, 1)) * 100
  );
  const tier = getTierInfo(report.projectedScore);

  const filteredItems = useMemo(() => {
    const items = report.items || [];
    if (reviewFilter === 'all') return items;
    if (reviewFilter === 'missed') return items.filter((i) => !i.isCorrect);
    if (reviewFilter === 'flagged') return items.filter((i) => i.isFlagged);
    if (reviewFilter.startsWith('sec-')) {
      const secNum = Number(reviewFilter.replace('sec-', ''));
      return items.filter((i) => i.sectionNumber === secNum);
    }
    return items;
  }, [report.items, reviewFilter]);

  const weaknessDrillHref = `/practice?mode=weakness&topics=${encodeURIComponent(
    report.weaknessTopics.join(',')
  )}&count=12`;

  const missedCount = (report.items || []).filter((i) => !i.isCorrect).length;
  const flaggedCount = (report.items || []).filter((i) => i.isFlagged).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={BOUNCY_SPRING}
      className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6"
    >
      {!isSavedView && <CelebrationBurst active={accuracyPct >= 60} />}

      {/* HERO SCORE CARD */}
      <section className="nb-card-accent rounded-2xl p-6 sm:p-9 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <TurtleMascot variant="trophy" className="w-20 h-20 sm:w-24 sm:h-24 shrink-0" />
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg border-2 border-[#0D120F] shadow-[2px_2px_0px_#0D120F] font-mono text-[10px] font-black uppercase bg-[var(--card-bg)] text-[var(--text-primary)]">
                  {isSavedView ? 'Saved Mock Report' : 'Mock Exam Complete'}
                </span>
                <span
                  className={`px-2.5 py-1 rounded-lg border-2 border-[#0D120F] shadow-[2px_2px_0px_#0D120F] font-mono text-[10px] font-black uppercase ${tier.tone}`}
                >
                  {tier.label}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight leading-tight">
                {report.examTitle}
              </h1>
              <p className="font-mono text-[11px] font-bold text-[var(--text-muted)]">
                {report.sectionsCount} {report.sectionsCount === 1 ? 'Section' : 'Sections'} &middot; {report.totalQuestions} Questions &middot; {new Date(report.date).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>

          <div className="p-5 rounded-2xl border-2 border-[#0D120F] bg-[var(--accent)] shadow-[6px_6px_0px_#0D120F] text-[#0D120F] text-center min-w-[180px] shrink-0">
            <div className="font-mono text-[10px] font-black uppercase tracking-wider opacity-85">
              Projected GAT Score
            </div>
            <div className="text-5xl font-black font-mono leading-none mt-1">
              {report.projectedScore}
            </div>
            <div className="font-mono text-[11px] font-extrabold mt-1 opacity-80">
              out of 100
            </div>
          </div>
        </div>

        {/* Core Score Breakdown */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] space-y-0.5">
            <div className="font-mono text-[10px] font-extrabold uppercase text-[var(--text-muted)]">
              Overall Accuracy
            </div>
            <div className="text-2xl font-black font-mono text-[var(--text-primary)]">
              {report.correctCount}/{report.totalQuestions}
            </div>
            <div className="font-mono text-xs font-bold text-[var(--accent-strong)]">
              {accuracyPct}% correct
            </div>
          </div>

          <div className="p-4 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] space-y-0.5">
            <div className="font-mono text-[10px] font-extrabold uppercase text-[var(--text-muted)]">
              Quantitative
            </div>
            <div className="text-2xl font-black font-mono text-[var(--text-primary)]">
              {report.quantCorrect}/{report.quantTotal}
            </div>
            <div className="font-mono text-xs font-bold text-[var(--text-muted)]">
              {Math.round((report.quantCorrect / Math.max(report.quantTotal, 1)) * 100)}% math
            </div>
          </div>

          <div className="p-4 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] space-y-0.5">
            <div className="font-mono text-[10px] font-extrabold uppercase text-[var(--text-muted)]">
              Verbal
            </div>
            <div className="text-2xl font-black font-mono text-[var(--text-primary)]">
              {report.verbalCorrect}/{report.verbalTotal}
            </div>
            <div className="font-mono text-xs font-bold text-[var(--text-muted)]">
              {Math.round((report.verbalCorrect / Math.max(report.verbalTotal, 1)) * 100)}% English
            </div>
          </div>

          <div className="p-4 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] space-y-0.5">
            <div className="font-mono text-[10px] font-extrabold uppercase text-[var(--text-muted)] flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>Total Time</span>
            </div>
            <div className="text-xl sm:text-2xl font-black font-mono text-[var(--text-primary)]">
              {formatDuration(report.totalTimeSeconds)}
            </div>
            <div className="font-mono text-xs font-bold text-[var(--text-muted)]">
              {report.avgSecondsPerQuestion}s / question
            </div>
          </div>
        </div>
      </section>

      {/* SECTION-BY-SECTION SCORECARD */}
      <section className="nb-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-black uppercase tracking-tight">
            Section-by-Section Scorecard
          </h2>
          <span className="font-mono text-[11px] font-bold text-[var(--text-muted)]">
            11 Quant + 13 Verbal per section
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {report.sectionSummaries.map((sec) => {
            const pct = Math.round((sec.correct / Math.max(sec.total, 1)) * 100);
            return (
              <div
                key={sec.sectionNumber}
                className="p-4 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] space-y-2.5"
              >
                <div className="flex items-center justify-between font-mono text-[11px] font-black uppercase">
                  <span>Section {sec.sectionNumber}</span>
                  <span className="text-[var(--accent-strong)]">{pct}%</span>
                </div>
                <div className="text-2xl font-black font-mono">
                  {sec.correct}/{sec.total}
                </div>
                <div className="h-2.5 rounded-full border border-[#0D120F] bg-[var(--card-bg)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent)]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between font-mono text-[10px] font-bold text-[var(--text-muted)]">
                  <span>Math: {sec.quantCorrect}/{sec.quantTotal}</span>
                  <span>Eng: {sec.verbalCorrect}/{sec.verbalTotal}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* DETECTED WEAKNESSES & TOPIC BREAKDOWN */}
      <section className="nb-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-black uppercase tracking-tight flex items-center gap-2">
              <Target className="w-4 h-4 text-[var(--accent-strong)]" />
              <span>Weaknesses &amp; Topic Breakdown</span>
            </h2>
            <p className="text-xs text-[var(--text-muted)] font-medium">
              Topics under 70% in this mock exam are flagged automatically as weaknesses.
            </p>
          </div>

          {report.weaknessTopics.length > 0 && (
            <Link
              href={weaknessDrillHref}
              className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent)] border-2 border-[#0D120F] shadow-[4px_4px_0px_#0D120F] text-[#0D120F] text-xs font-black uppercase tactile-press"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>Drill My Weaknesses (12 Qs)</span>
            </Link>
          )}
        </div>

        <div className="divide-y-2 divide-[var(--ink-border)] border-2 border-[var(--ink-border)] rounded-xl overflow-hidden">
          {report.topicStats.map((t) => {
            const isWeak = t.accuracyPct < 70;
            return (
              <div
                key={t.topic}
                className={`p-3.5 sm:px-5 flex flex-wrap items-center justify-between gap-3 text-sm ${
                  isWeak ? 'bg-[var(--warm-soft)]/50' : 'bg-[var(--card-bg)]'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  {isWeak ? (
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-[var(--accent-strong)] shrink-0" />
                  )}
                  <span className="font-black capitalize">
                    {t.topic.replace(/_/g, ' ')}
                  </span>
                  <span className="font-mono text-xs font-bold text-[var(--text-muted)]">
                    {t.correct}/{t.total} ({t.accuracyPct}%)
                  </span>
                  {isWeak && (
                    <span className="px-2 py-0.5 rounded bg-rose-500 border border-[#0D120F] text-white font-mono text-[10px] font-black uppercase">
                      Weakness
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 font-mono text-[11px] font-black uppercase">
                  <Link
                    href={`/foundation?topic=${encodeURIComponent(t.topic)}`}
                    className="inline-flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    <LearnBookIcon className="w-3.5 h-3.5" /> Lesson
                  </Link>
                  <Link
                    href={`/practice?topic=${encodeURIComponent(t.topic)}`}
                    className="inline-flex items-center gap-1 text-[var(--accent-strong)] hover:underline"
                  >
                    <PracticeBoltIcon className="w-3.5 h-3.5" /> Drill &rarr;
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* QUESTION-BY-QUESTION REVIEW */}
      {report.items && report.items.length > 0 && (
        <section className="nb-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base sm:text-lg font-black uppercase tracking-tight">
              Question-by-Question Review
            </h2>

            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'missed', label: `Missed (${missedCount})` },
                { id: 'flagged', label: `Flagged (${flaggedCount})` },
                { id: 'all', label: `All (${report.items.length})` },
                ...Array.from({ length: report.sectionsCount }, (_, i) => ({
                  id: `sec-${i + 1}`,
                  label: `Sec ${i + 1}`,
                })),
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReviewFilter(tab.id)}
                  className={`px-2.5 py-1.5 rounded-lg border-2 font-mono text-[10px] font-black uppercase cursor-pointer transition-all ${
                    reviewFilter === tab.id
                      ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F] shadow-[2px_2px_0px_#0D120F]'
                      : 'bg-[var(--card-bg)] border-[var(--ink-border)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <p className="text-sm font-medium text-[var(--text-muted)] py-4 text-center">
              No questions match this filter.
            </p>
          ) : (
            <div className="space-y-2.5">
              {filteredItems.map((item) => {
                const key = `${item.sectionNumber}-${item.questionIndexInSection}-${item.question.id}`;
                const isOpen = expandedKey === key;
                const options =
                  item.question.type === 'comparison'
                    ? COMPARISON_OPTIONS
                    : item.question.options || [];
                const correctOptObj = options.find((o) => o.id === item.question.correctOption);
                const selectedOptObj = options.find((o) => o.id === item.selectedOption);
                const steps = getQuestionExplanationSteps(item.question);
                const shortcut = getQuestionShortcut(item.question);

                return (
                  <div
                    key={key}
                    className="rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedKey(isOpen ? null : key)}
                      className="w-full p-4 text-left flex items-start justify-between gap-3 hover:bg-[var(--panel-subtle)] transition-colors cursor-pointer"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        {item.isCorrect ? (
                          <CheckCircle2 className="w-5 h-5 text-[var(--accent-strong)] shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] font-black uppercase">
                            <span className="text-[var(--accent-strong)]">
                              S{item.sectionNumber} &middot; Q{item.questionIndexInSection + 1}
                            </span>
                            <span className="text-[var(--text-muted)]">
                              {(item.question.topic || item.question.category).replace(/_/g, ' ')}
                            </span>
                            <span className="text-[var(--text-muted)]">
                              &middot; {item.secondsSpent}s
                            </span>
                            {item.isFlagged && (
                              <span className="inline-flex items-center gap-0.5 text-amber-600">
                                <Bookmark className="w-3 h-3 fill-current" /> Flagged
                              </span>
                            )}
                          </div>
                          <div className="text-xs sm:text-sm font-bold line-clamp-2 text-[var(--text-primary)]">
                            <MathText text={item.question.prompt || ''} />
                          </div>
                        </div>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 mt-1 text-[var(--text-muted)] transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden border-t-2 border-[var(--ink-border)] bg-[var(--panel-subtle)]/50"
                        >
                          <div className="p-4 sm:p-5 space-y-4">
                            {item.question.readingPassage && (
                              <div className="p-3.5 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] text-xs leading-relaxed max-h-48 overflow-y-auto">
                                <MathText text={item.question.readingPassage} />
                              </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                              <div
                                className={`p-3 rounded-xl border-2 ${
                                  item.isCorrect
                                    ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                                    : 'bg-rose-500/10 border-rose-500'
                                }`}
                              >
                                <div className="font-mono text-[10px] font-black uppercase text-[var(--text-muted)] mb-1">
                                  Your Answer
                                </div>
                                <div className="font-bold">
                                  {item.selectedOption
                                    ? `${item.selectedOption}) ${selectedOptObj?.text || ''}`
                                    : 'Unanswered'}
                                </div>
                              </div>

                              <div className="p-3 rounded-xl border-2 border-[var(--accent)] bg-[var(--accent-soft)]">
                                <div className="font-mono text-[10px] font-black uppercase text-[var(--text-muted)] mb-1">
                                  Correct Answer
                                </div>
                                <div className="font-bold">
                                  <MathText
                                    text={`${item.question.correctOption}) ${correctOptObj?.text || ''}`}
                                  />
                                </div>
                              </div>
                            </div>

                            <SolutionWalkthrough
                              shortcutLabel={shortcut ? '15-SEC SHORTCUT' : 'WALKTHROUGH'}
                              shortcutText={shortcut || undefined}
                              steps={
                                steps.length > 0
                                  ? steps.map((body, idx) => ({
                                      title: `STEP ${idx + 1}`,
                                      body,
                                    }))
                                  : [
                                      {
                                        title: 'ANSWER',
                                        body: `Option ${item.question.correctOption} is correct.`,
                                      },
                                    ]
                              }
                              correctValue={`${item.question.correctOption}) ${correctOptObj?.text || ''}`}
                            />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Bottom Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <BrutalButton
          variant="chamfered"
          onClick={onRetake}
          className="!bg-[var(--card-bg)] !text-[var(--text-primary)] hover:!bg-[var(--panel-subtle)]"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Retake This Mock</span>
        </BrutalButton>

        <BrutalButton variant="split" onClick={onBackToCatalog}>
          <span>Back to Mock Center</span>
          <ArrowRight className="w-4 h-4" />
        </BrutalButton>
      </div>
    </motion.div>
  );
}
