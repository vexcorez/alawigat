'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Menu,
  Target,
  X,
  SlidersHorizontal,
} from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import InteractiveConceptLab, {
  INTERACTIVE_LAB_CATALOG,
} from '@/components/foundation/InteractiveConceptLab';
import {
  GuidedWalkthroughCard,
  LessonBankPractice,
  LessonQuizCard,
  LessonTableCard,
  QuestionFormatsExplorer,
  TeachingStepCard,
} from '@/components/learn/LessonBlocks';
import LearnAlawiAI from '@/components/learn/LearnAlawiAI';
import { BrutalButton, BrutalSegmentedControl } from '@/components/ui/BrutalPrimitives';
import { TurtleMascot } from '@/components/ui/OwlLogo';
import { BOUNCY_SPRING } from '@/components/ui/MotionPrimitives';
import { useLessonStore } from '@/context/LessonStore';
import {
  QUANT_CHAPTERS,
  VERBAL_CHAPTERS,
  getChaptersByTrack,
  type CurriculumChapter,
  type CurriculumLesson,
  type CurriculumTrack,
} from '@/data/curriculum';

interface FlatLessonEntry {
  chapter: CurriculumChapter;
  lesson: CurriculumLesson;
}

export default function FoundationPage() {
  const { completedLessonIds, markLessonComplete, toggleLessonComplete } = useLessonStore();

  const [track, setTrack] = useState<CurriculumTrack>('quantitative');
  const [viewMode, setViewMode] = useState<'lessons' | 'labs'>('lessons');
  const [expandedChapterIds, setExpandedChapterIds] = useState<string[]>([
    QUANT_CHAPTERS[0]?.id || '',
  ]);
  const [activeLessonId, setActiveLessonId] = useState<string>(
    QUANT_CHAPTERS[0]?.lessons[0]?.id || ''
  );
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [aiPromptTrigger, setAiPromptTrigger] = useState<{ text: string; nonce: number } | null>(null);
  const [aiOpenSignal, setAiOpenSignal] = useState(0);

  const trackChapters = useMemo(() => getChaptersByTrack(track), [track]);

  const flatLessons = useMemo<FlatLessonEntry[]>(
    () =>
      trackChapters.flatMap((chapter) =>
        chapter.lessons.map((lesson) => ({ chapter, lesson }))
      ),
    [trackChapters]
  );

  const activeIdx = useMemo(() => {
    const found = flatLessons.findIndex((e) => e.lesson.id === activeLessonId);
    return found >= 0 ? found : 0;
  }, [flatLessons, activeLessonId]);

  const activeEntry = flatLessons[activeIdx];
  const activeChapter = activeEntry?.chapter;
  const activeLesson = activeEntry?.lesson;
  const prevEntry = activeIdx > 0 ? flatLessons[activeIdx - 1] : null;
  const nextEntry = activeIdx < flatLessons.length - 1 ? flatLessons[activeIdx + 1] : null;

  const masteredInTrack = useMemo(
    () => flatLessons.filter((e) => completedLessonIds.includes(e.lesson.id)).length,
    [flatLessons, completedLessonIds]
  );
  const progressPct =
    flatLessons.length > 0 ? Math.round((masteredInTrack / flatLessons.length) * 100) : 0;

  // Support deep links (?lesson=..., ?topic=...)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const lessonParam = params.get('lesson') || params.get('id');
    const topicParam = params.get('topic');
    if (!lessonParam && !topicParam) return;

    const allChapters = [...QUANT_CHAPTERS, ...VERBAL_CHAPTERS];
    for (const ch of allChapters) {
      const match = ch.lessons.find(
        (l) =>
          (lessonParam && l.id === lessonParam) ||
          (topicParam && l.relatedTopic.toLowerCase() === topicParam.toLowerCase())
      );
      if (match) {
        setTrack(ch.section);
        setExpandedChapterIds([ch.id]);
        setActiveLessonId(match.id);
        break;
      }
    }
  }, []);

  const handleTrackChange = (nextTrack: CurriculumTrack) => {
    setTrack(nextTrack);
    const chapters = getChaptersByTrack(nextTrack);
    const firstCh = chapters[0];
    if (firstCh) {
      setExpandedChapterIds([firstCh.id]);
      setActiveLessonId(firstCh.lessons[0]?.id || '');
    }
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleChapterExpanded = (chapterId: string) => {
    setExpandedChapterIds((prev) =>
      prev.includes(chapterId) ? prev.filter((id) => id !== chapterId) : [...prev, chapterId]
    );
  };

  const handleSelectLesson = (chapterId: string, lessonId: string) => {
    setActiveLessonId(lessonId);
    setExpandedChapterIds((prev) => (prev.includes(chapterId) ? prev : [...prev, chapterId]));
    setMobileDrawerOpen(false);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isLessonDone = activeLesson ? completedLessonIds.includes(activeLesson.id) : false;

  const sidebarContent = (
    <div className="space-y-4">
      {/* Track Progress */}
      <div className="p-3.5 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] space-y-2">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="font-extrabold uppercase text-[var(--text-muted)]">
            {track === 'quantitative' ? 'Quant Progress' : 'Verbal Progress'}
          </span>
          <span className="font-black text-[var(--accent-strong)]">
            {masteredInTrack}/{flatLessons.length}
          </span>
        </div>
        <div className="h-2.5 rounded-full border border-[#0D120F] bg-[var(--card-bg)] overflow-hidden">
          <motion.div
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={BOUNCY_SPRING}
            className="h-full bg-[var(--accent)]"
          />
        </div>
      </div>

      {/* Chapter -> Lesson Accordion */}
      <div className="space-y-2.5">
        {trackChapters.map((ch) => {
          const isOpen = expandedChapterIds.includes(ch.id);
          const isCurrentChapter = ch.id === activeChapter?.id;
          const doneCount = ch.lessons.filter((l) => completedLessonIds.includes(l.id)).length;

          return (
            <div
              key={ch.id}
              className={`rounded-xl border-2 overflow-hidden transition-colors ${
                isCurrentChapter
                  ? 'border-[var(--accent)] bg-[var(--card-bg)]'
                  : 'border-[var(--ink-border)] bg-[var(--card-bg)]'
              }`}
            >
              <button
                type="button"
                onClick={() => toggleChapterExpanded(ch.id)}
                className="w-full p-3.5 text-left flex items-start justify-between gap-2.5 hover:bg-[var(--panel-subtle)] transition-colors cursor-pointer"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 font-mono text-[10px] font-black uppercase text-[var(--accent-strong)]">
                    <span>Chapter {ch.chapterNumber}</span>
                    <span className="text-[var(--text-muted)]">
                      {doneCount}/{ch.lessons.length} done
                    </span>
                  </div>
                  <div className="text-xs sm:text-[13px] font-black uppercase leading-snug text-[var(--text-primary)]">
                    {ch.title}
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
                    transition={{ duration: 0.18 }}
                    className="overflow-hidden border-t-2 border-[var(--ink-border)] bg-[var(--panel-subtle)]/60"
                  >
                    <div className="p-2 space-y-1.5">
                      {ch.lessons.map((lesson) => {
                        const isActive = lesson.id === activeLesson?.id;
                        const isDone = completedLessonIds.includes(lesson.id);

                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => handleSelectLesson(ch.id, lesson.id)}
                            className={`w-full text-left px-3 py-2.5 rounded-lg border-2 flex items-start gap-2.5 transition-all cursor-pointer ${
                              isActive
                                ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F] shadow-[3px_3px_0px_#0D120F]'
                                : 'bg-[var(--card-bg)] border-transparent hover:border-[var(--ink-border)] text-[var(--text-primary)]'
                            }`}
                          >
                            <span className="mt-0.5 shrink-0">
                              {isDone ? (
                                <CheckCircle2
                                  className={`w-4 h-4 ${
                                    isActive ? 'text-[#0D120F]' : 'text-[var(--accent-strong)]'
                                  }`}
                                />
                              ) : (
                                <span
                                  className={`block w-4 h-4 rounded-full border-2 ${
                                    isActive
                                      ? 'border-[#0D120F]'
                                      : 'border-[var(--border-subtle)]'
                                  }`}
                                />
                              )}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-[12px] font-bold leading-snug">
                                <span className="font-mono opacity-80 mr-1">{lesson.number}</span>
                                {lesson.title}
                              </span>
                              <span
                                className={`flex items-center gap-1 text-[10px] font-mono font-bold mt-0.5 ${
                                  isActive ? 'text-[#0D120F]/75' : 'text-[var(--text-muted)]'
                                }`}
                              >
                                <Clock className="w-3 h-3" />
                                <span>{lesson.estMinutes} min</span>
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <AppShell>
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6">
        {/* Top Track Switcher: Quantitative vs Verbal only */}
        <div className="nb-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <TurtleMascot variant="study" className="w-12 h-12 shrink-0" animateHover={false} />
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-black uppercase tracking-tight">
                Learn Studio
              </h1>
              <p className="font-mono text-[11px] font-bold text-[var(--text-muted)]">
                {trackChapters.length} chapters &middot; {flatLessons.length} structured lessons
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setViewMode((m) => (m === 'labs' ? 'lessons' : 'labs'))}
              className={`px-3.5 py-2 rounded-xl border-2 font-mono text-xs font-black uppercase inline-flex items-center gap-1.5 cursor-pointer transition-all tactile-press ${
                viewMode === 'labs'
                  ? 'bg-[var(--warm)] border-[#0D120F] text-[#0D120F] shadow-[3px_3px_0px_#0D120F]'
                  : 'bg-[var(--card-bg)] border-[var(--ink-border)] text-[var(--text-primary)] hover:bg-[var(--panel-subtle)]'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>{viewMode === 'labs' ? 'Back to Lessons' : `Labs (${INTERACTIVE_LAB_CATALOG.length})`}</span>
            </button>

            <BrutalSegmentedControl
              layoutId="learn-track-switch"
              value={track}
              onChange={(nextTrack) => {
                setViewMode('lessons');
                handleTrackChange(nextTrack);
              }}
              options={[
                { id: 'quantitative', label: 'Quantitative' },
                { id: 'verbal', label: 'Verbal' },
              ]}
            />
          </div>
        </div>

        {viewMode === 'labs' ? (
          <div className="space-y-6">
            <div className="nb-card-accent rounded-2xl p-5 sm:p-6 space-y-2">
              <span className="nb-sticker">HANDS-ON LABS // {INTERACTIVE_LAB_CATALOG.length} SIMULATORS</span>
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                Interactive GAT Concept Labs
              </h2>
              <p className="text-sm text-[var(--text-muted)] font-medium max-w-2xl">
                Drag sliders to test divisibility, fractions, giant powers, roots, algebra identities, percent traps, triangles, circle angles, clock hands, outliers, analogies, and verbal polarity pivots live.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-6">
              {INTERACTIVE_LAB_CATALOG.map((lab) => (
                <div key={lab.id} className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 px-1">
                    <span className="px-2 py-0.5 rounded bg-[var(--accent)] border border-[#0D120F] text-[#0D120F] font-mono text-[10px] font-black uppercase">
                      {lab.tag}
                    </span>
                    <span className="text-xs text-[var(--text-muted)] font-medium">{lab.description}</span>
                  </div>
                  <InteractiveConceptLab type={lab.id} />
                </div>
              ))}
            </div>
          </div>
        ) : (
        <>
        {/* Mobile & Tablet Chapter Bar */}
        <div className="lg:hidden flex flex-wrap items-center justify-between gap-2.5 p-3 sm:p-3.5 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] shadow-[3px_3px_0px_var(--shadow-ink)]">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-[#0D120F] bg-[var(--accent)] text-[#0D120F] font-mono text-xs font-black uppercase cursor-pointer shadow-[2px_2px_0px_#0D120F] shrink-0 tactile-press"
            >
              <Menu className="w-4 h-4" />
              <span>Chapters</span>
            </button>
            <div className="min-w-0">
              <div className="font-mono text-[11px] font-black uppercase text-[var(--text-primary)] truncate">
                {activeChapter ? `Ch ${activeChapter.chapterNumber} // ${activeLesson?.number}` : 'Curriculum'}
              </div>
              <div className="font-mono text-[10px] font-bold text-[var(--text-muted)]">
                {masteredInTrack}/{flatLessons.length} done ({progressPct}%)
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={!prevEntry}
              onClick={() => prevEntry && handleSelectLesson(prevEntry.chapter.id, prevEntry.lesson.id)}
              className="w-9 h-9 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] flex items-center justify-center disabled:opacity-35 cursor-pointer tactile-press"
              aria-label="Previous lesson"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={!nextEntry}
              onClick={() => nextEntry && handleSelectLesson(nextEntry.chapter.id, nextEntry.lesson.id)}
              className="w-9 h-9 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] flex items-center justify-center disabled:opacity-35 cursor-pointer tactile-press"
              aria-label="Next lesson"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Drawer */}
        <AnimatePresence>
          {mobileDrawerOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileDrawerOpen(false)}
              className="fixed inset-0 z-50 bg-black/65 lg:hidden"
            >
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={BOUNCY_SPRING}
                onClick={(e) => e.stopPropagation()}
                className="w-80 sm:w-96 max-w-[88vw] h-full bg-[var(--card-bg)] border-r-2 border-[var(--ink-border)] p-5 overflow-y-auto space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-black text-sm uppercase flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[var(--accent-strong)]" />
                    <span>{track === 'quantitative' ? 'Quant Chapters' : 'Verbal Chapters'}</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="w-8 h-8 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] flex items-center justify-center cursor-pointer"
                    aria-label="Close chapters drawer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {sidebarContent}
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[248px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)] gap-6 items-start">
          <aside className="hidden lg:block sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-1">
            {sidebarContent}
          </aside>

          <main className="space-y-6 min-w-0">
            {activeChapter && activeLesson && (
              <>
                {/* Lesson Header + Goal */}
                <header className="nb-card-accent rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-black uppercase">
                      <span className="nb-sticker">
                        {track === 'quantitative' ? 'QUANT' : 'VERBAL'} // CH{' '}
                        {String(activeChapter.chapterNumber).padStart(2, '0')}
                      </span>
                      <span className="px-2 py-1 rounded-md border-2 border-[var(--ink-border)] bg-[var(--card-bg)] text-[var(--text-primary)]">
                        Lesson {activeLesson.number}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                        <Clock className="w-3 h-3" />
                        <span>{activeLesson.estMinutes} min</span>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleLessonComplete(activeLesson.id)}
                      className={`px-3 py-1.5 rounded-lg border-2 font-mono text-[11px] font-extrabold uppercase inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                        isLessonDone
                          ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F] shadow-[2px_2px_0px_#0D120F]'
                          : 'bg-[var(--card-bg)] border-[var(--ink-border)] text-[var(--text-primary)] hover:bg-[var(--panel-subtle)]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isLessonDone ? 'Completed' : 'Mark Done'}</span>
                    </button>
                  </div>

                  <div className="space-y-1">
                    <p className="font-mono text-[11px] font-bold uppercase text-[var(--text-muted)]">
                      Chapter {activeChapter.chapterNumber}: {activeChapter.title}
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-[var(--text-primary)]">
                      {activeLesson.title}
                    </h2>
                  </div>

                  <div className="rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] p-3.5 flex items-start gap-2.5 text-sm">
                    <Target className="w-4 h-4 text-[var(--accent-strong)] shrink-0 mt-0.5" />
                    <p className="font-semibold text-[var(--text-primary)] leading-snug">
                      <span className="font-mono text-[10px] font-black uppercase text-[var(--accent-strong)] mr-1.5">
                        Goal:
                      </span>
                      {activeLesson.goal}
                    </p>
                  </div>

                  {/* Quick Jump Anchor Pills */}
                  <div className="flex flex-wrap gap-1.5 font-mono text-[10px] font-black uppercase">
                    {activeLesson.referenceTables && activeLesson.referenceTables.length > 0 && (
                      <a href="#section-tables" className="px-2.5 py-1 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] hover:bg-[var(--accent)] hover:text-[#0D120F]">
                        Tables ({activeLesson.referenceTables.length})
                      </a>
                    )}
                    {activeLesson.interactiveLab && (
                      <a href="#section-lab" className="px-2.5 py-1 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] hover:bg-[var(--accent)] hover:text-[#0D120F]">
                        Interactive Lab
                      </a>
                    )}
                    <a href="#section-ideas" className="px-2.5 py-1 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] hover:bg-[var(--accent)] hover:text-[#0D120F]">
                      Ideas ({activeLesson.steps.length})
                    </a>
                    {activeLesson.questionFormats && activeLesson.questionFormats.length > 0 && (
                      <a href="#section-formats" className="px-2.5 py-1 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] hover:bg-[var(--accent)] hover:text-[#0D120F]">
                        Formats ({activeLesson.questionFormats.length})
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setAiOpenSignal((n) => n + 1)}
                      className="px-2.5 py-1 rounded-lg border-2 border-[#0D120F] bg-[var(--warm)] text-[#0D120F] cursor-pointer"
                    >
                      Alawi AI
                    </button>
                  </div>
                </header>

                {/* Reference Cheat Tables */}
                {activeLesson.referenceTables && activeLesson.referenceTables.length > 0 && (
                  <div id="section-tables" className="space-y-4">
                    {activeLesson.referenceTables.map((tbl) => (
                      <LessonTableCard key={tbl.id} table={tbl} />
                    ))}
                  </div>
                )}

                {/* Optional Interactive Lab */}
                {activeLesson.interactiveLab && (
                  <InteractiveConceptLab type={activeLesson.interactiveLab} />
                )}

                {/* Ordered Teaching Steps */}
                <div id="section-ideas" className="space-y-5">
                  {activeLesson.steps.map((step, i) => (
                    <TeachingStepCard
                      key={step.id}
                      step={step}
                      index={i}
                      total={activeLesson.steps.length}
                    />
                  ))}
                </div>

                {/* Qiyas Question Formats Explorer */}
                {activeLesson.questionFormats && activeLesson.questionFormats.length > 0 && (
                  <QuestionFormatsExplorer
                    formats={activeLesson.questionFormats}
                    onAskAI={(prompt) => setAiPromptTrigger({ text: prompt, nonce: Date.now() })}
                  />
                )}

                {/* Full Exam Problem + Solution Walkthrough */}
                <GuidedWalkthroughCard walkthrough={activeLesson.walkthrough} />
                {activeLesson.extraWalkthroughs?.map((w, idx) => (
                  <GuidedWalkthroughCard key={idx} walkthrough={w} />
                ))}

                {/* Progressive Real Exam Questions */}
                <LessonQuizCard
                  lessonId={activeLesson.id}
                  questions={activeLesson.quiz}
                  onPass={() => markLessonComplete(activeLesson.id)}
                />

                {/* Live Question Bank Practice for this Lesson's Topic */}
                <LessonBankPractice
                  topic={activeLesson.relatedTopic}
                  chapterTitle={activeChapter.title}
                />

                {/* Prev / Next Lesson Footer */}
                <nav className="nb-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    {prevEntry ? (
                      <button
                        type="button"
                        onClick={() =>
                          handleSelectLesson(prevEntry.chapter.id, prevEntry.lesson.id)
                        }
                        className="inline-flex items-center gap-1.5 font-mono text-xs font-extrabold uppercase text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>
                          {prevEntry.lesson.number} {prevEntry.lesson.title}
                        </span>
                      </button>
                    ) : (
                      <span className="font-mono text-xs font-bold uppercase text-[var(--text-muted)]">
                        Start of {track === 'quantitative' ? 'Quantitative' : 'Verbal'} track
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 sm:justify-end">
                    {nextEntry ? (
                      <BrutalButton
                        variant="split"
                        onClick={() => {
                          markLessonComplete(activeLesson.id);
                          handleSelectLesson(nextEntry.chapter.id, nextEntry.lesson.id);
                        }}
                      >
                        Next: {nextEntry.lesson.number}
                      </BrutalButton>
                    ) : (
                      <BrutalButton href="/arena" variant="stacked">
                        Launch 11Q+13V Mock
                      </BrutalButton>
                    )}
                  </div>
                </nav>
              </>
            )}
          </main>
        </div>
        </>
        )}
      </div>

      <LearnAlawiAI
        lessonId={viewMode === 'labs' ? '__labs__' : activeLesson?.id || '__labs__'}
        chapterId={viewMode === 'labs' ? undefined : activeChapter?.id}
        chapterNumber={viewMode === 'labs' ? undefined : activeChapter?.chapterNumber}
        chapterTitle={viewMode === 'labs' ? undefined : activeChapter?.title}
        lessonTitle={
          viewMode === 'labs'
            ? 'Interactive Concept Labs'
            : activeLesson
            ? `${activeLesson.number} ${activeLesson.title}`
            : 'Learn Studio'
        }
        viewingContext={
          viewMode === 'labs'
            ? 'Student is browsing the 12 Interactive Concept Labs in Learn Studio.'
            : activeChapter && activeLesson
            ? `${activeChapter.section === 'quantitative' ? 'Quantitative' : 'Verbal'} Chapter ${activeChapter.chapterNumber} (${activeChapter.title}), Lesson ${activeLesson.number}: ${activeLesson.title}`
            : undefined
        }
        externalPrompt={aiPromptTrigger}
        openSignal={aiOpenSignal}
      />
    </AppShell>
  );
}
