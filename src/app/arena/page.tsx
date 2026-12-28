'use client';

import { useState, useEffect, useMemo, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Flag,
  Target,
  Play,
  Sliders,
  ShieldCheck,
  CheckCircle2,
  X,
  LayoutGrid,
  Check,
  Shuffle,
  RotateCcw,
  Lock,
  AlertTriangle,
} from 'lucide-react';
import type { GATQuestion, OptionId, ExamStateMap, QuestionExamState } from '@/types/gat';
import { useQuestionStore } from '@/context/QuestionStore';
import { queueLearningEvent } from '@/lib/learning-activity';
import { useQuestionTime } from '@/hooks/useQuestionTime';
import QuestionView from '@/components/exam/QuestionView';
import ReportQuestionModal from '@/components/exam/ReportQuestionModal';
import { MockExamConfiguratorModal } from '@/components/exam/MockExamConfiguratorModal';
import AppShell from '@/components/layout/AppShell';

const QUANT_SECTION_COUNT = 11;
const VERBAL_SECTION_COUNT = 13;
const TOTAL_EXAM_QUESTIONS = QUANT_SECTION_COUNT + VERBAL_SECTION_COUNT; // 24
const SECTION_DURATION_SECONDS = 25 * 60; // 25 minutes per CBT section
const TOTAL_EXAM_DURATION_SECONDS = 50 * 60; // 50 minutes total (11 Quant + 13 Verbal = 24 questions)

function fisherYatesShuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Evenly distributes `targetCount` questions across all topic buckets using
 * round-robin sampling over Fisher-Yates shuffled buckets.
 */
function sampleStratifiedByTopic(
  pool: GATQuestion[],
  targetCount: number,
  cyclePrefix: string
): GATQuestion[] {
  if (pool.length === 0 || targetCount <= 0) return [];

  const buckets = new Map<string, GATQuestion[]>();
  for (const q of pool) {
    const key = (q.topic || 'general').toLowerCase();
    const list = buckets.get(key);
    if (list) list.push(q);
    else buckets.set(key, [q]);
  }

  const shuffledTopicKeys = fisherYatesShuffle(Array.from(buckets.keys()));
  const shuffledBuckets = shuffledTopicKeys.map((k) => fisherYatesShuffle(buckets.get(k)!));

  const picked: GATQuestion[] = [];
  const usedIds = new Set<string>();
  let round = 0;

  // Round-robin through topics so every lesson gets even representation
  while (picked.length < targetCount) {
    let addedInRound = false;
    for (const bucket of shuffledBuckets) {
      if (picked.length >= targetCount) break;
      if (round < bucket.length) {
        const candidate = bucket[round];
        picked.push(candidate);
        usedIds.add(candidate.id);
        addedInRound = true;
      }
    }
    if (!addedInRound) break;
    round++;
  }

  // Only cycle if the entire pool has fewer items than targetCount
  let cycle = 1;
  while (picked.length < targetCount) {
    const fallback = fisherYatesShuffle(pool);
    for (const q of fallback) {
      if (picked.length >= targetCount) break;
      picked.push({ ...q, id: `${q.id}-${cyclePrefix}${cycle}` });
    }
    cycle++;
  }

  return fisherYatesShuffle(picked);
}

function buildExamQuestions(
  pool: GATQuestion[],
  examId: string | null,
  _mode: string | null,
  difficultyParam: string | null,
  topicsParam: string | null,
  _countParam: string | null
): { questions: GATQuestion[]; sectionsCount: number; durationPerSectionSeconds: number } {
  if (!pool || pool.length === 0) {
    return { questions: [], sectionsCount: 2, durationPerSectionSeconds: SECTION_DURATION_SECONDS };
  }

  const sectionsCount = 2; // Section 1 (11 Quant) & Section 2 (13 Verbal)
  const durationPerSectionSeconds = SECTION_DURATION_SECONDS;

  let quantPool = pool.filter((q) => q.category === 'quantitative');
  let verbalPool = pool.filter((q) => q.category === 'verbal');

  if (quantPool.length === 0) quantPool = pool;
  if (verbalPool.length === 0) verbalPool = pool;

  let filteredQuants: GATQuestion[] = quantPool;
  let filteredVerbals: GATQuestion[] = verbalPool;

  if (examId === '2') {
    const geoAndRatio = quantPool.filter(
      (q) => q.topic === 'geometry' || q.topic === 'ratio_and_proportions' || Boolean(q.figure)
    );
    if (geoAndRatio.length >= QUANT_SECTION_COUNT) filteredQuants = geoAndRatio;
  } else if (examId === '3') {
    const speedQuants = quantPool.filter(
      (q) =>
        q.topic === 'basics_and_founding' ||
        q.topic === 'algebra' ||
        q.topic === 'comparison' ||
        Boolean(q.speedShortcut || q.shortcutRule)
    );
    if (speedQuants.length >= QUANT_SECTION_COUNT) filteredQuants = speedQuants;
  } else if (examId === '4') {
    const hardQuants = quantPool.filter((q) => q.difficulty === 'advanced' || q.difficulty === 'target');
    const hardVerbals = verbalPool.filter((q) => q.difficulty === 'advanced' || q.difficulty === 'target');
    if (hardQuants.length >= QUANT_SECTION_COUNT) filteredQuants = hardQuants;
    if (hardVerbals.length >= VERBAL_SECTION_COUNT) filteredVerbals = hardVerbals;
  } else if (!examId) {
    let customQuants = [...quantPool];
    let customVerbals = [...verbalPool];

    if (topicsParam) {
      const topList = topicsParam.toLowerCase().split(',');
      const matchedQ = customQuants.filter((q) =>
        topList.some((t) => q.topic?.toLowerCase().includes(t) || q.category?.toLowerCase().includes(t))
      );
      if (matchedQ.length > 0) customQuants = matchedQ;

      const matchedV = customVerbals.filter((q) =>
        topList.some((t) => q.topic?.toLowerCase().includes(t) || q.category?.toLowerCase().includes(t))
      );
      if (matchedV.length > 0) customVerbals = matchedV;
    }

    if (difficultyParam && difficultyParam !== 'balanced') {
      const diffQ = customQuants.filter((q) => q.difficulty === difficultyParam);
      if (diffQ.length > 0) customQuants = diffQ;
      const diffV = customVerbals.filter((q) => q.difficulty === difficultyParam);
      if (diffV.length > 0) customVerbals = diffV;
    }

    filteredQuants = customQuants;
    filteredVerbals = customVerbals;
  }

  // Stratified even distribution: 11 Quant (Section 1) + 13 Verbal (Section 2)
  const selectedQuants = sampleStratifiedByTopic(filteredQuants, QUANT_SECTION_COUNT, 'qcycle');
  const selectedVerbals = sampleStratifiedByTopic(filteredVerbals, VERBAL_SECTION_COUNT, 'vcycle');

  const finalQuestions: GATQuestion[] = [...selectedQuants, ...selectedVerbals];
  return { questions: finalQuestions, sectionsCount, durationPerSectionSeconds };
}

function ArenaContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const examIdParam = searchParams.get('exam');
  const modeParam = searchParams.get('mode');
  const sessionParam = searchParams.get('session');

  const isExamActive = Boolean(examIdParam || modeParam);

  const { questions, recordAttempt } = useQuestionStore();
  const submitted = useRef(false);

  const [activeSection, setActiveSection] = useState<number>(1);
  const [completedSections, setCompletedSections] = useState<number[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isConfiguratorOpen, setIsConfiguratorOpen] = useState(false);
  const [isMobilePaletteOpen, setIsMobilePaletteOpen] = useState(false);
  const [isConfirmNextSectionModalOpen, setIsConfirmNextSectionModalOpen] = useState(false);

  // Dynamic Exam Questions: exactly 24 questions (11 Quant Section 1 + 13 Verbal Section 2)
  const [activeExamQuestions, setActiveExamQuestions] = useState<GATQuestion[]>([]);
  const totalSections = 2;

  // Pre-exam launch confirmation dialog state
  const [pendingLaunchExam, setPendingLaunchExam] = useState<{
    examId: string;
    title: string;
    questions: number;
    duration: string;
  } | null>(null);

  // Timers for Section 1 and Section 2
  const [sectionTimers, setSectionTimers] = useState<Record<number, number>>({
    1: SECTION_DURATION_SECONDS,
    2: SECTION_DURATION_SECONDS,
  });
  const [totalTimeSeconds, setTotalTimeSeconds] = useState(TOTAL_EXAM_DURATION_SECONDS);

  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isEndModalOpen, setIsEndModalOpen] = useState(false);

  // Generate or restore randomized exam questions
  useEffect(() => {
    if (!isExamActive || questions.length === 0) return;
    const storageKey = `alawigat_exam_pool_${examIdParam || modeParam || 'custom'}`;

    if (sessionParam) {
      // Fresh launch requested: rebuild randomized questions
      const built = buildExamQuestions(
        questions,
        examIdParam,
        modeParam,
        searchParams.get('difficulty'),
        searchParams.get('topics'),
        searchParams.get('count')
      );
      setActiveExamQuestions(built.questions);
      setActiveSection(1);
      setCompletedSections([]);
      setCurrentIndex(0);
      try {
        sessionStorage.setItem(storageKey, JSON.stringify(built));
      } catch {}
      return;
    }

    try {
      const saved = sessionStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.questions && Array.isArray(parsed.questions) && parsed.questions.length > 0) {
          setActiveExamQuestions(parsed.questions);
          return;
        }
      }
    } catch {}

    const built = buildExamQuestions(
      questions,
      examIdParam,
      modeParam,
      searchParams.get('difficulty'),
      searchParams.get('topics'),
      searchParams.get('count')
    );
    setActiveExamQuestions(built.questions);
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(built));
    } catch {}
  }, [isExamActive, examIdParam, modeParam, sessionParam, questions, searchParams]);

  // Strict Slicing: Section 1 = Questions 0..10 (11 Quant), Section 2 = Questions 11..23 (13 Verbal)
  const sectionQuestions = useMemo(() => {
    if (activeExamQuestions.length === 0) return [];
    if (activeSection === 1) {
      return activeExamQuestions.slice(0, QUANT_SECTION_COUNT);
    }
    return activeExamQuestions.slice(QUANT_SECTION_COUNT, TOTAL_EXAM_QUESTIONS);
  }, [activeExamQuestions, activeSection]);

  // Per-question state map across entire exam
  const [examState, setExamState] = useState<ExamStateMap>({});

  useEffect(() => {
    submitted.current = false;
    setExamState({});
    setSectionTimers({ 1: SECTION_DURATION_SECONDS, 2: SECTION_DURATION_SECONDS });
    setTotalTimeSeconds(TOTAL_EXAM_DURATION_SECONDS);
    setActiveSection(1);
    setCompletedSections([]);
    setCurrentIndex(0);
  }, [examIdParam, modeParam, sessionParam]);

  const activeQuestion = sectionQuestions[currentIndex] || sectionQuestions[0];
  const questionTime = useQuestionTime(activeQuestion?.id, isExamActive && !isEndModalOpen, `${examIdParam}-${modeParam}-${sessionParam}`);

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
      examState[activeQuestion.id] ?? {
        selectedOption: null,
        eliminatedOptions: [],
        isFlagged: false,
        isChecked: false,
        isCorrect: null,
      }
    );
  }, [activeQuestion, examState]);

  // Section countdown timer tick with automatic non-reversible section advancement
  useEffect(() => {
    if (!isExamActive || isEndModalOpen) return;

    const timer = setInterval(() => {
      setSectionTimers((prev) => {
        const currentRemaining = prev[activeSection] ?? SECTION_DURATION_SECONDS;
        if (currentRemaining <= 1) {
          if (activeSection === 1) {
            // Auto complete Section 1 and advance to Section 2
            setCompletedSections((c) => (c.includes(1) ? c : [...c, 1]));
            setActiveSection(2);
            setCurrentIndex(0);
          } else {
            // Section 2 timer expired -> submit exam
            setIsEndModalOpen(true);
          }
          return prev;
        }
        return { ...prev, [activeSection]: currentRemaining - 1 };
      });

      setTotalTimeSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [isExamActive, activeSection, isEndModalOpen]);

  // Statistics for active section
  const sectionStats = useMemo(() => {
    let answered = 0;
    let flagged = 0;
    sectionQuestions.forEach((q) => {
      const state = examState[q.id];
      if (state?.selectedOption) answered++;
      if (state?.isFlagged) flagged++;
    });
    return {
      answered,
      flagged,
      remaining: sectionQuestions.length - answered,
    };
  }, [sectionQuestions, examState]);

  const handleSelectOption = (optId: OptionId) => {
    if (!activeQuestion) return;

    setExamState((prev) => ({
      ...prev,
      [activeQuestion.id]: {
        ...currentState,
        selectedOption: optId,
        isChecked: false,
        isCorrect: null,
      },
    }));
  };

  const handleToggleEliminate = (optId: OptionId) => {
    if (!activeQuestion) return;
    setExamState((prev) => {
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

  const handleToggleFlag = () => {
    if (!activeQuestion) return;
    setExamState((prev) => ({
      ...prev,
      [activeQuestion.id]: {
        ...currentState,
        isFlagged: !currentState.isFlagged,
      },
    }));
  };

  // Progression from Section 1 to Section 2 (Strict Non-Reversible)
  const handleProceedToSectionTwo = () => {
    setCompletedSections((prev) => (prev.includes(1) ? prev : [...prev, 1]));
    setActiveSection(2);
    setCurrentIndex(0);
    setIsConfirmNextSectionModalOpen(false);
  };

  // Switch section intent handler
  const handleSwitchSection = (secNum: number) => {
    if (secNum === activeSection) return;

    // Rule 1: Cannot go back to Section 1 if it has already been completed
    if (completedSections.includes(secNum)) {
      return;
    }

    // Rule 2: Cannot jump to Section 2 while Section 1 is incomplete without explicit confirmation
    if (secNum === 2 && !completedSections.includes(1)) {
      setIsConfirmNextSectionModalOpen(true);
      return;
    }

    setActiveSection(secNum);
    setCurrentIndex(0);
  };

  // Final Exam Submission & Real Telemetry Persistence
  const handleSubmitExam = () => {
    if (submitted.current || activeExamQuestions.length === 0) return;
    submitted.current = true;
    setIsEndModalOpen(false);
    const createdAt = new Date().toISOString();
    const cloudAnswers = activeExamQuestions.flatMap(q => {
      const state = examState[q.id];
      return state?.selectedOption ? [{ id: crypto.randomUUID(), questionId: q.id.replace(/-[qv]cycle\d+$/, ''), selectedOption: state.selectedOption,
        isCorrect: state.selectedOption === q.correctOption, seconds: questionTime(q.id), createdAt }] : [];
    });

    // 1. Record each answered question into QuestionStore practice stats and attempts
    activeExamQuestions.forEach((q) => {
      const state = examState[q.id];
      if (state?.selectedOption) {
        const isCorrect = state.selectedOption === q.correctOption;
        const normalizedId = q.id.replace(/-[qv]cycle\d+$/, '');
        recordAttempt({
          questionId: normalizedId,
          selectedOption: state.selectedOption,
          isCorrect,
          timestamp: Date.now(),
          timeSpentSeconds: questionTime(q.id),
          sessionType: 'mock_exam',
        });
      }
    });

    // 2. Compute scores and record exam history
    const correctCount = activeExamQuestions.filter(
      (q) => examState[q.id]?.selectedOption === q.correctOption
    ).length;
    const quantCorrect = activeExamQuestions
      .slice(0, QUANT_SECTION_COUNT)
      .filter((q) => examState[q.id]?.selectedOption === q.correctOption).length;
    const verbalCorrect = activeExamQuestions
      .slice(QUANT_SECTION_COUNT, TOTAL_EXAM_QUESTIONS)
      .filter((q) => examState[q.id]?.selectedOption === q.correctOption).length;

    void queueLearningEvent({ id: crypto.randomUUID(), type: 'mock_exam', examId: examIdParam || modeParam || 'custom',
      totalQuestions: activeExamQuestions.length, correctCount, seconds: TOTAL_EXAM_DURATION_SECONDS - totalTimeSeconds,
      createdAt, answers: cloudAnswers, sections: [
        { name: 'Quantitative', correct: quantCorrect, total: activeExamQuestions.slice(0, QUANT_SECTION_COUNT).length },
        { name: 'Verbal', correct: verbalCorrect, total: activeExamQuestions.slice(QUANT_SECTION_COUNT, TOTAL_EXAM_QUESTIONS).length },
      ] });

    try {
      const stored = JSON.parse(localStorage.getItem('alawigat_mock_exam_history_v1') || '[]');
      stored.unshift({
        examId: examIdParam || 'custom',
        date: new Date().toISOString(),
        score: Math.round((correctCount / 24) * 100),
        totalQuestions: 24,
        correctCount,
        quantScore: quantCorrect,
        verbalScore: verbalCorrect,
      });
      localStorage.setItem('alawigat_mock_exam_history_v1', JSON.stringify(stored.slice(0, 20)));
    } catch {}

    // 3. Clear session storage cache
    const storageKey = `alawigat_exam_pool_${examIdParam || modeParam || 'custom'}`;
    try {
      sessionStorage.removeItem(storageKey);
    } catch {}

    // 4. Navigate to analytics with updated metrics
    router.push('/analytics');
  };

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const mockExamCatalog = [
    {
      id: '1',
      title: 'Mock Exam 1: Comprehensive Qiyas Baseline',
      desc: 'Official 24-question format: 11 Quantitative (Section 1) and 13 Verbal (Section 2), evenly distributed across all topics.',
      questions: 24,
      duration: '50 Mins',
      difficulty: 'Official Qiyas Standard',
    },
    {
      id: '2',
      title: 'Mock Exam 2: Geometry & Proportions Focus',
      desc: '11 Quantitative (geometry & ratios priority) followed by 13 Verbal questions across all verbal types.',
      questions: 24,
      duration: '50 Mins',
      difficulty: 'Medium',
    },
    {
      id: '3',
      title: 'Mock Exam 3: Speed & Arithmetic Shortcuts',
      desc: '11 rapid Quantitative drills followed by 13 evenly spread Verbal reasoning questions.',
      questions: 24,
      duration: '50 Mins',
      difficulty: 'Fast Pace',
    },
    {
      id: '4',
      title: 'Mock Exam 4: High-Percentile Advanced Challenge',
      desc: '11 advanced Quantitative questions followed by 13 advanced Verbal questions.',
      questions: 24,
      duration: '50 Mins',
      difficulty: 'Hard (90+ Goal)',
    },
    {
      id: '5',
      title: 'Mock Exam 5: Final Exam Day Simulation',
      desc: 'Full 2-section Qiyas CBT simulation: 11 Quant (locked on submit), then 13 Verbal.',
      questions: 24,
      duration: '50 Mins',
      difficulty: 'Exam Day Rigor',
    },
  ];

  const handleConfirmLaunch = () => {
    if (!pendingLaunchExam) return;
    const storageKey = `alawigat_exam_pool_${pendingLaunchExam.examId}`;
    try {
      sessionStorage.removeItem(storageKey);
    } catch {}
    router.push(`/arena?exam=${pendingLaunchExam.examId}&session=${Date.now()}`);
    setPendingLaunchExam(null);
  };

  const handleReshuffleExam = () => {
    const storageKey = `alawigat_exam_pool_${examIdParam || modeParam || 'custom'}`;
    try {
      sessionStorage.removeItem(storageKey);
    } catch {}
    const newSession = Date.now();
    const currentParams = new URLSearchParams(searchParams.toString());
    currentParams.set('session', newSession.toString());
    router.push(`/arena?${currentParams.toString()}`);
    setActiveSection(1);
    setCompletedSections([]);
    setCurrentIndex(0);
    setExamState({});
  };

  // ── Catalog View (If no exam is active) ──
  if (!isExamActive) {
    return (
      <AppShell>
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-10 animate-in fade-in duration-300">
          
          {/* Header */}
          <div className="bg-[var(--card-bg)] blueprint-surface rounded-2xl border border-[var(--border-subtle)] p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent)] border border-[var(--accent)]/20">
                <Target className="w-3.5 h-3.5" />
                <span>Qiyas CBT Format</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
                Mock Exam Center
              </h1>
              <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                Official 24-question timed simulations: 11 Quantitative (Section 1) &middot; 13 Verbal (Section 2), evenly distributed across every lesson with non-reversible CBT progression.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsConfiguratorOpen(true)}
              className="px-5 py-3 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-bold text-xs transition-all flex items-center gap-2 shadow-sm shrink-0 tactile-press"
            >
              <Sliders className="w-4 h-4" />
              <span>Customize Exam</span>
            </button>
          </div>

          {/* Exam Catalog Grid */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[var(--text-primary)]">Official Mock Exam Catalog</h2>
              <span className="text-xs text-[var(--text-muted)] font-semibold">5 Timed CBT Presets</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {mockExamCatalog.map((exam) => (
                <motion.div
                  key={exam.id}
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.2 }}
                  className="nb-card rounded-2xl p-6 shadow-xs hover:border-[var(--accent)]/40 transition-all flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="w-8 h-8 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] font-extrabold font-mono text-xs flex items-center justify-center border border-[var(--accent)]/20">
                        {exam.id}
                      </span>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[var(--panel-subtle)] text-[var(--text-muted)]">
                        {exam.difficulty}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-bold text-base text-[var(--text-primary)] leading-snug">
                        {exam.title}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
                        {exam.desc}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 text-xs font-semibold text-[var(--text-muted)] pt-1">
                      <span className="flex items-center gap-1.5">
                        <Target className="w-3.5 h-3.5 text-[var(--accent)]" />
                        {exam.questions} Qs (11 Quant &middot; 13 Verbal)
                      </span>
                      <span>&bull;</span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[var(--warm)]" />
                        {exam.duration}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setPendingLaunchExam({
                        examId: exam.id,
                        title: exam.title,
                        questions: exam.questions,
                        duration: exam.duration,
                      })
                    }
                    className="w-full py-3 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all tactile-press"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Launch Mock Exam {exam.id}</span>
                  </button>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Launch Confirmation Modal */}
          <AnimatePresence>
            {pendingLaunchExam && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 ">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full max-w-md bg-[var(--card-bg)] border-2 border-[var(--ink-border)] rounded-2xl p-6 shadow-2xl space-y-5 text-[var(--text-primary)]"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-[var(--ink-border)]">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-[var(--accent)] text-[#0D120F] border-2 border-[#0D120F] font-black flex items-center justify-center font-bold text-xs">
                        <ShieldCheck className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-base text-[var(--text-primary)]">Begin Exam Simulation Now?</h3>
                        <p className="text-xs text-zinc-400">Strict CBT Progression Policy</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPendingLaunchExam(null)}
                      className="p-1 rounded-lg text-zinc-400 hover:text-[var(--text-primary)]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-3 text-xs text-[var(--text-muted)] leading-relaxed">
                    <p className="font-semibold text-[var(--text-primary)]">{pendingLaunchExam.title}</p>
                    <div className="p-3.5 rounded-2xl bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] flex items-center justify-between font-mono font-bold text-[var(--text-primary)]">
                      <span>24 Questions (11 Quant &middot; 13 Verbal)</span>
                      <span>50 Mins Total</span>
                    </div>
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] leading-relaxed">
                      <strong>CBT Rule:</strong> You will complete Section 1 (11 Quantitative) first. Once you advance to Section 2 (13 Verbal), Section 1 will be permanently locked and non-reversible.
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setPendingLaunchExam(null)}
                      className="flex-1 py-3 rounded-2xl border-2 border-[var(--ink-border)] hover:bg-[var(--panel-subtle)] text-[var(--text-primary)] text-xs font-bold transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmLaunch}
                      className="flex-1 py-3 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-black transition-all shadow-md active:scale-[0.98]"
                    >
                      Begin Exam Now
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          <MockExamConfiguratorModal
            isOpen={isConfiguratorOpen}
            onClose={() => setIsConfiguratorOpen(false)}
          />
        </div>
      </AppShell>
    );
  }

  // ── Active Live Exam View (Unified Apple Design: Liquid Glass, Silver Accents & Tablet/iPad View) ──
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans selection:bg-[var(--accent)] selection:text-white transition-colors duration-200">
      {/* ── Top Examination Control Bar (Liquid Glass & Silver Accents) ── */}
      <header className="h-16 border-b border-2 border-[var(--ink-border)] bg-[var(--bg-primary)]  px-3 sm:px-6 flex items-center justify-between select-none sticky top-0 z-40 transition-colors duration-300">
        
        {/* Left: Exit & Section Switcher */}
        <div className="flex items-center gap-2 sm:gap-4">
          <Link
            href="/arena"
            className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[var(--panel-subtle)] hover:bg-[var(--accent-soft)] text-xs text-[var(--text-primary)] transition-colors font-semibold shrink-0 border border-transparent dark:border-white/10"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Exit Mock Exam</span>
            <span className="sm:hidden">Exit</span>
          </Link>

          {/* Section Selector (Enforces Strict CBT Progression: Non-Reversible) */}
          <div className="hidden md:flex items-center gap-1 bg-[var(--panel-subtle)] p-1 rounded-xl border border-transparent dark:border-white/10">
            {/* Section 1: Quantitative */}
            <button
              type="button"
              onClick={() => handleSwitchSection(1)}
              disabled={completedSections.includes(1)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeSection === 1
                  ? 'bg-[var(--accent)] text-white shadow-xs'
                  : completedSections.includes(1)
                  ? 'text-zinc-400 dark:text-[var(--text-muted)] opacity-60 cursor-not-allowed'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] dark:hover:text-white'
              }`}
              title={completedSections.includes(1) ? 'Section 1 completed and locked (Non-reversible)' : 'Section 1: Quantitative (11 Qs)'}
            >
              {completedSections.includes(1) && <Lock className="w-3 h-3 text-zinc-400" />}
              <span>Section 1 (Quant)</span>
            </button>

            {/* Section 2: Verbal */}
            <button
              type="button"
              onClick={() => handleSwitchSection(2)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeSection === 2
                  ? 'bg-[var(--accent)] text-white shadow-xs'
                  : !completedSections.includes(1)
                  ? 'text-zinc-400 dark:text-[var(--text-muted)] opacity-70 hover:text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] dark:hover:text-white'
              }`}
              title={!completedSections.includes(1) ? 'Section 2 locked until Section 1 is finished' : 'Section 2: Verbal (13 Qs)'}
            >
              {!completedSections.includes(1) && <Lock className="w-3 h-3 text-zinc-400" />}
              <span>Section 2 (Verbal)</span>
            </button>
          </div>

          {/* Quick Reshuffle Random Questions */}
          <button
            type="button"
            onClick={handleReshuffleExam}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[var(--panel-subtle)] hover:bg-[var(--accent-soft)] text-xs text-[var(--text-primary)] font-semibold transition-colors shrink-0 border border-transparent dark:border-white/10"
            title="Randomize / Reshuffle exam questions"
          >
            <Shuffle className="w-3.5 h-3.5 text-[var(--text-primary)] dark:text-zinc-200" />
            <span className="hidden lg:inline">Reshuffle</span>
          </button>
        </div>

        {/* Center: Live Timer Pill */}
        <div className="flex items-center gap-2 bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] px-3 py-1 rounded-xl shrink-0">
          <Clock className="w-3.5 h-3.5 text-[var(--text-primary)]" />
          <span className="text-[var(--text-primary)] font-mono text-xs sm:text-sm font-bold">
            {formatTime(sectionTimers[activeSection] ?? SECTION_DURATION_SECONDS)}
          </span>
          <span className="text-[10px] text-zinc-400 dark:text-[var(--text-muted)] font-mono hidden sm:inline">
            | Total: {formatTime(totalTimeSeconds)}
          </span>
        </div>

        {/* Right Tools: Palette Trigger, Flag, Finish Exam */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Mobile Palette Drawer Trigger Button */}
          <button
            type="button"
            onClick={() => setIsMobilePaletteOpen(true)}
            className="md:hidden p-2 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] text-[var(--text-primary)] hover:bg-[var(--panel-subtle)] transition-colors flex items-center gap-1 text-xs font-semibold"
            title="Open Question Palette"
          >
            <LayoutGrid className="w-4 h-4 text-[var(--text-primary)]" />
            <span className="hidden xs:inline">{currentIndex + 1}/{sectionQuestions.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsReportModalOpen(true)}
            className="p-2 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:text-[var(--text-primary)] dark:hover:text-white hover:bg-[var(--panel-subtle)] transition-colors"
            title="Report question error"
          >
            <Flag className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleToggleFlag}
            className={`p-2 rounded-xl border transition-colors ${
              currentState.isFlagged
                ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                : 'border-2 border-[var(--ink-border)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:bg-[var(--panel-subtle)] hover:text-[var(--text-primary)] dark:hover:text-white'
            }`}
            title="Flag Question for Review"
          >
            <Bookmark className={`w-4 h-4 ${currentState.isFlagged ? 'fill-amber-500 text-amber-500' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => setIsEndModalOpen(true)}
            className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-extrabold text-xs transition-all shadow-xs"
          >
            Finish Exam
          </button>
        </div>
      </header>

      {/* ── Main Exam Body: Two-Column Desktop & iPad Tablet / Responsive Mobile ── */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-5 md:p-6 lg:p-8 flex flex-col md:flex-row gap-5 lg:gap-6 items-start justify-between">
        
        {/* Left / Center: Question Card & Navigation */}
        <div className="flex-1 w-full flex flex-col space-y-4">
          {activeQuestion ? (
            <div className="bg-[var(--card-bg)] rounded-2xl border-2 border-[var(--ink-border)] shadow-xs overflow-hidden flex flex-col">
              <QuestionView
                key={activeQuestion.id}
                question={activeQuestion}
                mode="exam"
                selectedOption={currentState.selectedOption}
                eliminatedOptions={currentState.eliminatedOptions}
                isChecked={false}
                isCorrect={null}
                showShortcut={false}
                onSelectOption={handleSelectOption}
                onToggleEliminate={handleToggleEliminate}
                onToggleShortcut={() => {}}
                onOpenReportModal={() => setIsReportModalOpen(true)}
              />

              {/* Bottom Nav Controls with Strict CBT Progression */}
              <div className="p-4 sm:p-6 border-t border-b-2 border-[var(--ink-border)] flex items-center justify-between gap-3 bg-[var(--panel-subtle)]">
                <button
                  type="button"
                  onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                  disabled={currentIndex === 0}
                  className="px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] hover:bg-[var(--panel-subtle)] disabled:opacity-30 disabled:pointer-events-none font-bold text-xs text-[var(--text-primary)] transition-colors flex items-center gap-1.5 shadow-xs"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <div className="text-xs font-mono font-semibold text-[var(--text-muted)] text-center">
                  Section {activeSection} ({activeSection === 1 ? 'Quantitative' : 'Verbal'}) &bull; Q{currentIndex + 1} of {sectionQuestions.length}
                </div>

                {/* Next / Section Transition / Submit Button */}
                {activeSection === 1 && currentIndex === sectionQuestions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setIsConfirmNextSectionModalOpen(true)}
                    className="px-5 sm:px-6 py-2.5 sm:py-3 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] font-extrabold text-xs text-white transition-colors flex items-center gap-2 shadow-sm"
                  >
                    <span>Complete Section 1 & Proceed to Section 2</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : activeSection === 2 && currentIndex === sectionQuestions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setIsEndModalOpen(true)}
                    className="px-5 sm:px-6 py-2.5 sm:py-3 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] font-extrabold text-xs text-white transition-colors flex items-center gap-2 shadow-sm"
                  >
                    <span>Submit & Finish Exam</span>
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCurrentIndex((prev) => Math.min(sectionQuestions.length - 1, prev + 1))}
                    className="px-5 sm:px-6 py-2.5 sm:py-3 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] font-extrabold text-xs text-white transition-colors flex items-center gap-1.5 shadow-sm"
                  >
                    <span>Next Question</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="p-12 text-center text-zinc-400 font-bold bg-[var(--card-bg)] rounded-2xl border-2 border-[var(--ink-border)]">
              Loading Section Questions...
            </div>
          )}
        </div>

        {/* ── DESKTOP & TABLET / IPAD RIGHT SIDEBAR: QUESTION NUMBER BLOCKS ── */}
        <aside className="hidden md:block w-64 lg:w-72 xl:w-80 shrink-0 sticky top-20 md:top-24 space-y-4">
          <div className="bg-[var(--card-bg)] rounded-2xl border-2 border-[var(--ink-border)] p-4 sm:p-5 shadow-xs space-y-4">
            
            {/* Sidebar Header */}
            <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--ink-border)]">
              <div>
                <h3 className="font-bold text-sm text-[var(--text-primary)] dark:text-zinc-100">Question Navigator</h3>
                <p className="text-[11px] text-zinc-400 dark:text-[var(--text-muted)] font-medium">
                  Section {activeSection}: {activeSection === 1 ? 'Quantitative' : 'Verbal'} ({sectionQuestions.length} Qs)
                </p>
              </div>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-[var(--panel-subtle)] text-[var(--text-primary)] border border-transparent dark:border-white/10">
                {sectionStats.answered}/{sectionQuestions.length} Done
              </span>
            </div>

            {/* Status Legend */}
            <div className="flex items-center justify-between text-[10px] font-bold text-[var(--text-muted)] px-1">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-zinc-900 dark:bg-[var(--card-bg)] inline-block" /> Answered
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-amber-400 inline-block" /> Flagged
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] inline-block" /> Unanswered
              </span>
            </div>

            {/* Question Number Blocks Grid - 12 Questions per section */}
            <div className="grid grid-cols-4 gap-2 pt-1 max-h-[380px] overflow-y-auto pr-1 custom-scrollbar">
              {sectionQuestions.map((q, idx) => {
                const isCurrent = idx === currentIndex;
                const state = examState[q.id];
                const isAnswered = Boolean(state?.selectedOption);
                const isFlagged = Boolean(state?.isFlagged);

                return (
                  <button
                    key={q.id || idx}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-10 sm:h-11 md:h-10 rounded-xl text-xs font-mono font-bold transition-all active:scale-95 flex items-center justify-center relative ${
                      isCurrent
                        ? 'bg-[var(--accent)] text-white ring-2 ring-[var(--accent)]/35 shadow-sm scale-105 z-10'
                        : isFlagged
                        ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/40'
                        : isAnswered
                        ? 'bg-[var(--accent)] text-[#0D120F] border-2 border-[#0D120F] font-black font-semibold border border-transparent dark:border-white/10'
                        : 'bg-[var(--panel-subtle)] text-[var(--text-muted)] hover:bg-[var(--accent-soft)] border-2 border-[var(--ink-border)]'
                    }`}
                  >
                    {idx + 1}
                    {isFlagged && (
                      <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-500" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Section Switcher Buttons */}
            <div className="pt-2 border-t border-b-2 border-[var(--ink-border)] space-y-1.5">
              <div className="text-[11px] font-bold text-zinc-400 dark:text-[var(--text-muted)] uppercase tracking-wider">
                Exam Sections
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSwitchSection(1)}
                  disabled={completedSections.includes(1)}
                  className={`py-2 px-2 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5 ${
                    activeSection === 1
                      ? 'bg-[var(--accent)] text-white shadow-xs'
                      : completedSections.includes(1)
                      ? 'bg-[var(--panel-subtle)]/50 text-zinc-400 dark:text-[var(--text-muted)] cursor-not-allowed opacity-60'
                      : 'bg-[var(--panel-subtle)] text-[var(--text-muted)] hover:bg-[var(--accent-soft)]'
                  }`}
                >
                  {completedSections.includes(1) && <Lock className="w-3 h-3 text-zinc-400" />}
                  <span>Sec 1 (Quant)</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSwitchSection(2)}
                  className={`py-2 px-2 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5 ${
                    activeSection === 2
                      ? 'bg-[var(--accent)] text-white shadow-xs'
                      : !completedSections.includes(1)
                      ? 'bg-[var(--panel-subtle)]/50 text-zinc-400 dark:text-[var(--text-muted)] opacity-70 hover:text-[var(--text-primary)]'
                      : 'bg-[var(--panel-subtle)] text-[var(--text-muted)] hover:bg-[var(--accent-soft)]'
                  }`}
                >
                  {!completedSections.includes(1) && <Lock className="w-3 h-3 text-zinc-400" />}
                  <span>Sec 2 (Verbal)</span>
                </button>
              </div>
            </div>

          </div>
        </aside>

      </main>

      {/* ── MOBILE SLIDE-OVER QUESTION PALETTE SHEET (< 768px) ── */}
      <AnimatePresence>
        {isMobilePaletteOpen && (
          <div className="md:hidden fixed inset-0 z-50 flex justify-end bg-black/60 ">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-xs bg-[var(--card-bg)] border-l border-2 border-[var(--ink-border)] h-full shadow-2xl p-5 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--ink-border)]">
                  <div>
                    <h3 className="font-bold text-base text-[var(--text-primary)] dark:text-zinc-100">Question Navigator</h3>
                    <p className="text-xs text-zinc-400 dark:text-[var(--text-muted)]">
                      Section {activeSection}: {activeSection === 1 ? 'Quantitative' : 'Verbal'} ({sectionStats.answered}/{sectionQuestions.length} answered)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsMobilePaletteOpen(false)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-[var(--text-primary)] dark:hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-2 max-h-[60vh] overflow-y-auto pr-1 custom-scrollbar">
                  {sectionQuestions.map((q, idx) => {
                    const isCurrent = idx === currentIndex;
                    const state = examState[q.id];
                    const isAnswered = Boolean(state?.selectedOption);
                    const isFlagged = Boolean(state?.isFlagged);

                    return (
                      <button
                        key={q.id || idx}
                        type="button"
                        onClick={() => {
                          setCurrentIndex(idx);
                          setIsMobilePaletteOpen(false);
                        }}
                        className={`h-11 rounded-xl text-xs font-mono font-bold transition-all active:scale-95 flex items-center justify-center relative ${
                          isCurrent
                            ? 'bg-[var(--accent)] text-white ring-2 ring-[var(--accent)]/35'
                            : isFlagged
                            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/40'
                            : isAnswered
                            ? 'bg-[var(--accent)] text-[#0D120F] border-2 border-[#0D120F] font-black font-semibold border border-transparent dark:border-white/10'
                            : 'bg-[var(--panel-subtle)] text-[var(--text-muted)] hover:bg-[var(--accent-soft)] border-2 border-[var(--ink-border)]'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsMobilePaletteOpen(false)}
                className="w-full py-3 rounded-2xl bg-[var(--accent)] text-[#0D120F] border-2 border-[#0D120F] font-black font-bold text-xs"
              >
                Return to Question
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Strict Non-Reversible Section 1 -> Section 2 Progression Modal ── */}
      <AnimatePresence>
        {isConfirmNextSectionModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 ">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-md bg-[var(--card-bg)] border-2 border-[var(--ink-border)] rounded-2xl p-6 shadow-2xl space-y-5 text-[var(--text-primary)]"
            >
              <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--ink-border)]">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-xs border border-amber-500/20">
                    <Lock className="w-4 h-4 text-amber-500" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-[var(--text-primary)] dark:text-zinc-100">
                      Complete Section 1 (Quantitative)?
                    </h3>
                    <p className="text-xs text-zinc-400 dark:text-[var(--text-muted)]">
                      Qiyas Non-Reversible Section Policy
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsConfirmNextSectionModalOpen(false)}
                  className="p-1 rounded-lg text-zinc-400 hover:text-[var(--text-primary)] dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs text-[var(--text-muted)] dark:text-zinc-300 leading-relaxed">
                <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>Permanent Section Lock Warning</span>
                  </div>
                  <p className="text-[11px] leading-relaxed">
                    Once you proceed to Section 2 (Verbal), Section 1 will be permanently submitted and locked. You CANNOT return to Section 1 or modify any Quantitative answers.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] flex items-center justify-between font-mono font-bold text-[var(--text-primary)]">
                  <span>Answered: {sectionStats.answered} / {QUANT_SECTION_COUNT} Qs</span>
                  <span>Time Left: {formatTime(sectionTimers[1] ?? SECTION_DURATION_SECONDS)}</span>
                </div>

                {sectionStats.remaining > 0 && (
                  <p className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold">
                    Notice: You still have {sectionStats.remaining} unanswered {sectionStats.remaining === 1 ? 'question' : 'questions'} in Section 1.
                  </p>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsConfirmNextSectionModalOpen(false)}
                  className="flex-1 py-3 rounded-2xl border-2 border-[var(--ink-border)] hover:bg-[var(--panel-subtle)] text-[var(--text-primary)] text-xs font-bold transition-all"
                >
                  Review Section 1
                </button>
                <button
                  type="button"
                  onClick={handleProceedToSectionTwo}
                  className="flex-1 py-3 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-black transition-all shadow-md active:scale-[0.98]"
                >
                  Confirm & Start Section 2
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Finish Exam Confirmation Modal */}
      <AnimatePresence>
        {isEndModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 ">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-md bg-[var(--card-bg)] border-2 border-[var(--ink-border)] rounded-2xl p-6 shadow-2xl space-y-5 text-[var(--text-primary)]"
            >
              <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--ink-border)]">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-zinc-900 dark:bg-[var(--card-bg)] text-white dark:text-[var(--text-primary)] flex items-center justify-center font-bold text-xs">
                    <Target className="w-5 h-5 text-white dark:text-[var(--text-primary)]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-[var(--text-primary)] dark:text-zinc-100">Submit Exam for Grading?</h3>
                    <p className="text-xs text-zinc-400 dark:text-[var(--text-muted)]">Final Confirmation</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEndModalOpen(false)}
                  className="p-1 rounded-lg text-zinc-400 hover:text-[var(--text-primary)] dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs text-[var(--text-muted)] dark:text-zinc-300 leading-relaxed">
                <div className="p-3.5 rounded-2xl bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] flex items-center justify-between font-mono font-bold text-[var(--text-primary)]">
                  <span>Answered: {Object.values(examState).filter((s) => s.selectedOption).length} / 24 Qs</span>
                  <span>Time Used: {formatTime(TOTAL_EXAM_DURATION_SECONDS - totalTimeSeconds)}</span>
                </div>
                <p>
                  Are you sure you want to finish this mock exam simulation? Once submitted, your score and full analytical breakdown across 11 Quant and 13 Verbal questions will be computed.
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEndModalOpen(false)}
                  className="flex-1 py-3 rounded-2xl border-2 border-[var(--ink-border)] hover:bg-[var(--panel-subtle)] text-[var(--text-primary)] text-xs font-bold transition-all"
                >
                  Keep Solving
                </button>
                <button
                  type="button"
                  onClick={handleSubmitExam}
                  className="flex-1 py-3 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-black transition-all shadow-md active:scale-[0.98]"
                >
                  Submit & View Analytics
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Report Question Modal */}
      <ReportQuestionModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        questionId={activeQuestion?.id || ''}
      />
    </div>
  );
}

export default function ArenaPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-xs text-[var(--text-muted)] font-bold">Loading Mock Exam Simulator...</div>}>
      <ArenaContent />
    </Suspense>
  );
}
