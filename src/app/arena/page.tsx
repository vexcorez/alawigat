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
  Shuffle,
  Lock,
  AlertTriangle,
  History,
  ArrowRight,
  Layers,
  PenTool,
} from 'lucide-react';
import type { GATQuestion, OptionId, ExamStateMap, QuestionExamState } from '@/types/gat';
import { useQuestionStore } from '@/context/QuestionStore';
import { queueLearningEvent } from '@/lib/learning-activity';
import { useQuestionTime } from '@/hooks/useQuestionTime';
import QuestionView from '@/components/exam/QuestionView';
import Whiteboard from '@/components/exam/Whiteboard';
import ReportQuestionModal from '@/components/exam/ReportQuestionModal';
import { MockExamConfiguratorModal } from '@/components/exam/MockExamConfiguratorModal';
import MockExamResultsView, {
  type MockExamReport,
  type MockReviewItem,
  type MockSectionSummary,
  type MockTopicStat,
} from '@/components/exam/MockExamResultsView';
import AppShell from '@/components/layout/AppShell';
import { TurtleMascot } from '@/components/ui/OwlLogo';
import { BrutalButton } from '@/components/ui/BrutalPrimitives';
import { BOUNCY_SPRING } from '@/components/ui/MotionPrimitives';

const QUANT_PER_SECTION = 11;
const VERBAL_PER_SECTION = 13;
const QS_PER_SECTION = QUANT_PER_SECTION + VERBAL_PER_SECTION; // 24
const DEFAULT_SECTION_MINUTES = 25;
const HISTORY_KEY = 'alawigat_mock_exam_history_v2';

interface BuiltExamPayload {
  sections: GATQuestion[][]; // each section = 11 Quant + 13 Verbal
  sectionsCount: number;
  durationPerSectionSeconds: number;
  examTitle: string;
}

interface CatalogPreset {
  id: string;
  title: string;
  desc: string;
  sections: number;
  minutesPerSection: number;
  badge: string;
  accent: 'accent' | 'warm' | 'card';
}

const MOCK_CATALOG: CatalogPreset[] = [
  {
    id: '1',
    title: 'Official 4-Section Full Mock',
    desc: 'True Saudi Qiyas structure: 4 locked sections, each with 11 Math + 13 English (96 questions total).',
    sections: 4,
    minutesPerSection: 25,
    badge: 'OFFICIAL 4-SEC',
    accent: 'accent',
  },
  {
    id: '2',
    title: 'Single Section Sprint',
    desc: 'One focused 24-question block (11 Math + 13 English) when you want a fast timed checkup.',
    sections: 1,
    minutesPerSection: 25,
    badge: '24Q SPRINT',
    accent: 'warm',
  },
  {
    id: '3',
    title: 'Half-Length 2-Section Mock',
    desc: 'Two locked sections (48 questions total) to train stamina and section transitions.',
    sections: 2,
    minutesPerSection: 25,
    badge: '48Q HALF',
    accent: 'card',
  },
  {
    id: '4',
    title: 'Geometry & Ratios Full Mock',
    desc: '4 full sections weighted toward geometry, diagrams, ratios, and proportions in Math.',
    sections: 4,
    minutesPerSection: 25,
    badge: 'MATH FOCUS',
    accent: 'card',
  },
  {
    id: '5',
    title: '95+ Advanced Full Mock',
    desc: '4 full sections drawing tougher target and advanced questions for top-percentile prep.',
    sections: 4,
    minutesPerSection: 25,
    badge: '95+ CHALLENGE',
    accent: 'card',
  },
];

function fisherYatesShuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function sampleStratifiedUnique(
  pool: GATQuestion[],
  targetCount: number,
  globalUsedIds: Set<string>,
  cyclePrefix: string
): GATQuestion[] {
  if (pool.length === 0 || targetCount <= 0) return [];

  const freshPool = pool.filter((q) => !globalUsedIds.has(q.id));
  const sourcePool = freshPool.length >= targetCount ? freshPool : pool;

  const buckets = new Map<string, GATQuestion[]>();
  for (const q of sourcePool) {
    const key = (q.topic || 'general').toLowerCase();
    const list = buckets.get(key);
    if (list) list.push(q);
    else buckets.set(key, [q]);
  }

  const shuffledKeys = fisherYatesShuffle(Array.from(buckets.keys()));
  const shuffledBuckets = shuffledKeys.map((k) => fisherYatesShuffle(buckets.get(k)!));

  const picked: GATQuestion[] = [];
  let round = 0;

  while (picked.length < targetCount) {
    let added = false;
    for (const bucket of shuffledBuckets) {
      if (picked.length >= targetCount) break;
      if (round < bucket.length) {
        const candidate = bucket[round];
        if (!picked.some((p) => p.id === candidate.id)) {
          picked.push(candidate);
          globalUsedIds.add(candidate.id);
          added = true;
        }
      }
    }
    if (!added) break;
    round += 1;
  }

  // Fallback fill if filtered pool is smaller than needed
  let cycle = 1;
  while (picked.length < targetCount) {
    const fallback = fisherYatesShuffle(pool);
    for (const q of fallback) {
      if (picked.length >= targetCount) break;
      const syntheticId = globalUsedIds.has(q.id) ? `${q.id}-${cyclePrefix}${cycle}` : q.id;
      globalUsedIds.add(syntheticId);
      picked.push(syntheticId === q.id ? q : { ...q, id: syntheticId });
    }
    cycle += 1;
  }

  return fisherYatesShuffle(picked);
}

function normalizeDiff(d?: string): 'foundation' | 'target' | 'advanced' {
  const s = (d || '').toLowerCase();
  if (s === 'easy' || s === 'foundation') return 'foundation';
  if (s === 'hard' || s === 'advanced') return 'advanced';
  return 'target';
}

function buildExamSections(
  pool: GATQuestion[],
  examId: string | null,
  sectionsParam: string | null,
  timeParam: string | null,
  difficultyParam: string | null,
  topicsParam: string | null
): BuiltExamPayload {
  const preset = MOCK_CATALOG.find((p) => p.id === examId);
  const rawSections = preset
    ? preset.sections
    : Number(sectionsParam || 4);
  const sectionsCount = Math.min(Math.max(Number.isFinite(rawSections) ? rawSections : 4, 1), 4);
  const rawMins = preset ? preset.minutesPerSection : Number(timeParam || DEFAULT_SECTION_MINUTES);
  const minsPerSec = Math.min(Math.max(Number.isFinite(rawMins) ? rawMins : 25, 10), 45);
  const examTitle = preset
    ? preset.title
    : `Custom ${sectionsCount}-Section Mock Exam`;

  if (!pool || pool.length === 0) {
    return {
      sections: [],
      sectionsCount,
      durationPerSectionSeconds: minsPerSec * 60,
      examTitle,
    };
  }

  let quantPool = pool.filter((q) => q.category === 'quantitative');
  let verbalPool = pool.filter((q) => q.category === 'verbal');
  if (quantPool.length === 0) quantPool = pool;
  if (verbalPool.length === 0) verbalPool = pool;

  if (examId === '4') {
    const geoRatio = quantPool.filter(
      (q) => q.topic === 'geometry' || q.topic === 'ratio_and_proportions' || Boolean(q.figure)
    );
    if (geoRatio.length >= QUANT_PER_SECTION * 2) quantPool = geoRatio;
  } else if (examId === '5') {
    const hardQ = quantPool.filter((q) => normalizeDiff(q.difficulty) !== 'foundation');
    const hardV = verbalPool.filter((q) => normalizeDiff(q.difficulty) !== 'foundation');
    if (hardQ.length >= QUANT_PER_SECTION * 2) quantPool = hardQ;
    if (hardV.length >= VERBAL_PER_SECTION * 2) verbalPool = hardV;
  } else if (!examId) {
    if (topicsParam) {
      const topicSet = new Set(
        topicsParam
          .toLowerCase()
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      );
      const qFiltered = quantPool.filter((q) => topicSet.has((q.topic || '').toLowerCase()));
      const vFiltered = verbalPool.filter((q) => topicSet.has((q.topic || '').toLowerCase()));
      if (qFiltered.length >= QUANT_PER_SECTION) quantPool = qFiltered;
      if (vFiltered.length >= VERBAL_PER_SECTION) verbalPool = vFiltered;
    }
    if (difficultyParam && difficultyParam !== 'balanced') {
      const target = normalizeDiff(difficultyParam);
      const qDiff = quantPool.filter((q) => normalizeDiff(q.difficulty) === target);
      const vDiff = verbalPool.filter((q) => normalizeDiff(q.difficulty) === target);
      if (qDiff.length >= QUANT_PER_SECTION) quantPool = qDiff;
      if (vDiff.length >= VERBAL_PER_SECTION) verbalPool = vDiff;
    }
  }

  const globalUsedIds = new Set<string>();
  const sections: GATQuestion[][] = [];

  for (let s = 1; s <= sectionsCount; s++) {
    const qPart = sampleStratifiedUnique(quantPool, QUANT_PER_SECTION, globalUsedIds, `s${s}q`);
    const vPart = sampleStratifiedUnique(verbalPool, VERBAL_PER_SECTION, globalUsedIds, `s${s}v`);
    sections.push([...qPart, ...vPart]);
  }

  return {
    sections,
    sectionsCount,
    durationPerSectionSeconds: minsPerSec * 60,
    examTitle,
  };
}

function ArenaContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const examIdParam = searchParams.get('exam');
  const modeParam = searchParams.get('mode');
  const sessionParam = searchParams.get('session');
  const sectionsParam = searchParams.get('sections');
  const timeParam = searchParams.get('time');
  const difficultyParam = searchParams.get('difficulty');
  const topicsParam = searchParams.get('topics');

  const isExamActive = Boolean(examIdParam || modeParam);

  const { questions, recordAttempt } = useQuestionStore();
  const submitted = useRef(false);

  const [examPayload, setExamPayload] = useState<BuiltExamPayload>({
    sections: [],
    sectionsCount: 4,
    durationPerSectionSeconds: DEFAULT_SECTION_MINUTES * 60,
    examTitle: 'Official 4-Section Full Mock',
  });
  const [activeSection, setActiveSection] = useState<number>(1);
  const [completedSections, setCompletedSections] = useState<number[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [examState, setExamState] = useState<ExamStateMap>({});
  const [sectionTimers, setSectionTimers] = useState<Record<number, number>>({});
  const [totalTimeSeconds, setTotalTimeSeconds] = useState(0);

  const [isConfiguratorOpen, setIsConfiguratorOpen] = useState(false);
  const [isMobilePaletteOpen, setIsMobilePaletteOpen] = useState(false);
  const [isWhiteboardOpen, setIsWhiteboardOpen] = useState(false);
  const [isConfirmNextSectionModalOpen, setIsConfirmNextSectionModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isEndModalOpen, setIsEndModalOpen] = useState(false);
  const [pendingLaunchPreset, setPendingLaunchPreset] = useState<CatalogPreset | null>(null);

  // Dedicated Results Screen (separate from /analytics)
  const [completedReport, setCompletedReport] = useState<MockExamReport | null>(null);
  const [viewingSavedReport, setViewingSavedReport] = useState(false);
  const [pastReports, setPastReports] = useState<MockExamReport[]>([]);

  // Load saved mock history from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setPastReports(parsed);
      }
    } catch {}
  }, []);

  // Build or restore active mock exam sections
  useEffect(() => {
    if (!isExamActive || questions.length === 0) return;

    const storageKey = `alawigat_mock_v2_${examIdParam || modeParam || 'custom'}_${sectionsParam || ''}_${difficultyParam || ''}`;
    let built: BuiltExamPayload | null = null;

    if (!sessionParam) {
      try {
        const saved = sessionStorage.getItem(storageKey);
        if (saved) {
          const parsed = JSON.parse(saved) as BuiltExamPayload;
          if (parsed?.sections && Array.isArray(parsed.sections) && parsed.sections.length > 0) {
            built = parsed;
          }
        }
      } catch {}
    }

    if (!built) {
      built = buildExamSections(
        questions,
        examIdParam,
        sectionsParam,
        timeParam,
        difficultyParam,
        topicsParam
      );
      try {
        sessionStorage.setItem(storageKey, JSON.stringify(built));
      } catch {}
    }

    const initTimers: Record<number, number> = {};
    for (let s = 1; s <= built.sectionsCount; s++) {
      initTimers[s] = built.durationPerSectionSeconds;
    }

    submitted.current = false;
    setCompletedReport(null);
    setViewingSavedReport(false);
    setExamPayload(built);
    setExamState({});
    setSectionTimers(initTimers);
    setTotalTimeSeconds(built.sectionsCount * built.durationPerSectionSeconds);
    setActiveSection(1);
    setCompletedSections([]);
    setCurrentIndex(0);
  }, [isExamActive, examIdParam, modeParam, sessionParam, sectionsParam, timeParam, difficultyParam, topicsParam, questions]);

  const totalSections = examPayload.sectionsCount;
  const totalExamQuestions = examPayload.sections.reduce((sum, s) => sum + s.length, 0);
  const totalExamDuration = totalSections * examPayload.durationPerSectionSeconds;
  const sectionQuestions = useMemo(
    () => examPayload.sections[activeSection - 1] || [],
    [examPayload.sections, activeSection]
  );
  const activeQuestion = sectionQuestions[currentIndex] || sectionQuestions[0];
  const questionTime = useQuestionTime(
    activeQuestion?.id,
    isExamActive && !isEndModalOpen && !completedReport,
    `${examIdParam}-${modeParam}-${sessionParam}`
  );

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

  // Countdown timer with automatic non-reversible section advance
  useEffect(() => {
    if (!isExamActive || isEndModalOpen || completedReport || examPayload.sections.length === 0) return;

    const timer = setInterval(() => {
      setSectionTimers((prev) => {
        const remaining = prev[activeSection] ?? examPayload.durationPerSectionSeconds;
        if (remaining <= 1) {
          if (activeSection < totalSections) {
            setCompletedSections((c) => (c.includes(activeSection) ? c : [...c, activeSection]));
            setActiveSection(activeSection + 1);
            setCurrentIndex(0);
          } else {
            setIsEndModalOpen(true);
          }
          return { ...prev, [activeSection]: 0 };
        }
        return { ...prev, [activeSection]: remaining - 1 };
      });
      setTotalTimeSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [isExamActive, activeSection, totalSections, isEndModalOpen, completedReport, examPayload.sections.length, examPayload.durationPerSectionSeconds]);

  const sectionStats = useMemo(() => {
    let answered = 0;
    let flagged = 0;
    sectionQuestions.forEach((q) => {
      const state = examState[q.id];
      if (state?.selectedOption) answered++;
      if (state?.isFlagged) flagged++;
    });
    return { answered, flagged, remaining: sectionQuestions.length - answered };
  }, [sectionQuestions, examState]);

  const totalAnsweredCount = useMemo(
    () =>
      examPayload.sections
        .flat()
        .filter((q) => Boolean(examState[q.id]?.selectedOption)).length,
    [examPayload.sections, examState]
  );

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

  const handleAdvanceSection = () => {
    if (activeSection >= totalSections) {
      setIsConfirmNextSectionModalOpen(false);
      setIsEndModalOpen(true);
      return;
    }
    setCompletedSections((prev) => (prev.includes(activeSection) ? prev : [...prev, activeSection]));
    setActiveSection(activeSection + 1);
    setCurrentIndex(0);
    setIsConfirmNextSectionModalOpen(false);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwitchSection = (secNum: number) => {
    if (secNum === activeSection) return;
    if (completedSections.includes(secNum)) return; // Locked forever
    if (secNum === activeSection + 1) {
      setIsConfirmNextSectionModalOpen(true);
      return;
    }
  };

  const handleSubmitExam = () => {
    if (submitted.current || examPayload.sections.length === 0) return;
    submitted.current = true;
    setIsEndModalOpen(false);

    const createdAt = new Date().toISOString();
    const usedSeconds = Math.max(1, totalExamDuration - totalTimeSeconds);
    const items: MockReviewItem[] = [];
    const sectionSummaries: MockSectionSummary[] = [];
    const topicMap = new Map<
      string,
      { topic: string; category: 'quantitative' | 'verbal'; correct: number; total: number }
    >();
    const cloudAnswers: Array<{
      id: string;
      questionId: string;
      selectedOption: string;
      isCorrect: boolean;
      seconds: number;
      createdAt: string;
    }> = [];

    let totalCorrect = 0;
    let totalQ = 0;
    let totalV = 0;
    let quantCorrect = 0;
    let verbalCorrect = 0;

    examPayload.sections.forEach((secQs, secIdx) => {
      const secNum = secIdx + 1;
      let sCorrect = 0;
      let sqCorrect = 0;
      let sqTotal = 0;
      let svCorrect = 0;
      let svTotal = 0;

      secQs.forEach((q, qIdx) => {
        const state = examState[q.id];
        const selected = state?.selectedOption || null;
        const isCorrect = selected === q.correctOption;
        const secondsSpent = questionTime(q.id);
        const normalizedId = q.id.replace(/-s\d+[qv]\d+$/, '');

        if (selected) {
          recordAttempt({
            questionId: normalizedId,
            selectedOption: selected,
            isCorrect,
            timestamp: Date.now(),
            timeSpentSeconds: secondsSpent,
            sessionType: 'mock_exam',
          });
          cloudAnswers.push({
            id: crypto.randomUUID(),
            questionId: normalizedId,
            selectedOption: selected,
            isCorrect,
            seconds: secondsSpent,
            createdAt,
          });
        }

        if (q.category === 'quantitative') {
          sqTotal += 1;
          totalQ += 1;
          if (isCorrect) {
            sqCorrect += 1;
            quantCorrect += 1;
          }
        } else {
          svTotal += 1;
          totalV += 1;
          if (isCorrect) {
            svCorrect += 1;
            verbalCorrect += 1;
          }
        }
        if (isCorrect) {
          sCorrect += 1;
          totalCorrect += 1;
        }

        const tKey = (q.topic || q.category).toLowerCase();
        const existing = topicMap.get(tKey) || {
          topic: tKey,
          category: q.category,
          correct: 0,
          total: 0,
        };
        existing.total += 1;
        if (isCorrect) existing.correct += 1;
        topicMap.set(tKey, existing);

        items.push({
          sectionNumber: secNum,
          questionIndexInSection: qIdx,
          question: q,
          selectedOption: selected,
          isCorrect,
          isFlagged: Boolean(state?.isFlagged),
          secondsSpent,
        });
      });

      sectionSummaries.push({
        sectionNumber: secNum,
        total: secQs.length,
        correct: sCorrect,
        quantCorrect: sqCorrect,
        quantTotal: sqTotal,
        verbalCorrect: svCorrect,
        verbalTotal: svTotal,
      });
    });

    const topicStats: MockTopicStat[] = Array.from(topicMap.values())
      .map((t) => ({
        ...t,
        accuracyPct: Math.round((t.correct / Math.max(t.total, 1)) * 100),
      }))
      .sort((a, b) => a.accuracyPct - b.accuracyPct);

    const weakList = topicStats.filter((t) => t.accuracyPct < 70).map((t) => t.topic);
    const weaknessTopics =
      weakList.length > 0 ? weakList.slice(0, 5) : topicStats.slice(0, 2).map((t) => t.topic);

    const rawPct = Math.round((totalCorrect / Math.max(totalExamQuestions, 1)) * 100);
    // Realistic projected GAT scaled score (weighted Qiyas curve floor 50 -> 100)
    const projectedScore = Math.min(100, Math.max(50, Math.round(50 + rawPct * 0.5)));

    const report: MockExamReport = {
      id: `mock-${Date.now()}`,
      examTitle: examPayload.examTitle,
      examId: examIdParam || modeParam || 'custom',
      date: createdAt,
      sectionsCount: totalSections,
      totalQuestions: totalExamQuestions,
      correctCount: totalCorrect,
      quantCorrect,
      quantTotal: totalQ,
      verbalCorrect,
      verbalTotal: totalV,
      projectedScore,
      totalTimeSeconds: usedSeconds,
      avgSecondsPerQuestion: Math.round((usedSeconds / Math.max(totalExamQuestions, 1)) * 10) / 10,
      sectionSummaries,
      topicStats,
      weaknessTopics,
      items,
    };

    // Sync to cloud analytics cleanly without blocking local results view
    void queueLearningEvent({
      id: crypto.randomUUID(),
      type: 'mock_exam',
      examId: report.examId,
      totalQuestions: report.totalQuestions,
      correctCount: report.correctCount,
      seconds: report.totalTimeSeconds,
      createdAt,
      answers: cloudAnswers,
      sections: sectionSummaries.map((s) => ({
        name: `Section ${s.sectionNumber}`,
        correct: s.correct,
        total: s.total,
      })),
    });

    // Save locally for instant revisit in Past Mock Exam Results
    try {
      const updated = [report, ...pastReports].slice(0, 10);
      setPastReports(updated);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    } catch {}

    // Clear session pool cache
    const storageKey = `alawigat_mock_v2_${examIdParam || modeParam || 'custom'}_${sectionsParam || ''}_${difficultyParam || ''}`;
    try {
      sessionStorage.removeItem(storageKey);
    } catch {}

    setViewingSavedReport(false);
    setCompletedReport(report);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(Math.max(0, totalSeconds) / 60);
    const secs = Math.max(0, totalSeconds) % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleConfirmLaunch = () => {
    if (!pendingLaunchPreset) return;
    router.push(`/arena?exam=${pendingLaunchPreset.id}&session=${Date.now()}`);
    setPendingLaunchPreset(null);
  };

  const handleReshuffleExam = () => {
    const currentParams = new URLSearchParams(searchParams.toString());
    currentParams.set('session', Date.now().toString());
    router.push(`/arena?${currentParams.toString()}`);
  };

  // ── 1. Dedicated Results View (Shows right after submit or when opening a saved mock) ──
  if (completedReport) {
    return (
      <AppShell>
        <MockExamResultsView
          report={completedReport}
          isSavedView={viewingSavedReport}
          onRetake={() => {
            const targetId = completedReport.examId;
            setCompletedReport(null);
            setViewingSavedReport(false);
            if (targetId && MOCK_CATALOG.some((p) => p.id === targetId)) {
              router.push(`/arena?exam=${targetId}&session=${Date.now()}`);
            } else {
              router.push(`/arena?mode=custom&sections=${completedReport.sectionsCount}&session=${Date.now()}`);
            }
          }}
          onBackToCatalog={() => {
            setCompletedReport(null);
            setViewingSavedReport(false);
            router.push('/arena');
          }}
        />
      </AppShell>
    );
  }

  // ── 2. Catalog View (When no exam is running) ──
  if (!isExamActive) {
    return (
      <AppShell>
        <div className="max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-10 space-y-8">
          {/* Header Banner */}
          <div className="nb-card-accent rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <TurtleMascot variant="speed" className="w-16 h-16 sm:w-20 sm:h-20 shrink-0" animateHover={false} />
              <div className="space-y-2">
                <span className="nb-sticker">
                  <Layers className="w-3.5 h-3.5" />
                  <span>4-Section Qiyas CBT Format</span>
                </span>
                <h1 className="text-2xl sm:text-4xl font-black uppercase tracking-tight">
                  Mock Exam Arena
                </h1>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] font-medium max-w-2xl leading-relaxed">
                  Every section contains <strong className="text-[var(--text-primary)]">11 Quantitative + 13 Verbal</strong> questions (24 Qs per section). The official full mock runs <strong className="text-[var(--text-primary)]">4 locked sections (96 Qs)</strong> with zero duplicate questions and instant projected GAT score results.
                </p>
              </div>
            </div>

            <BrutalButton
              variant="chamfered"
              onClick={() => setIsConfiguratorOpen(true)}
              className="shrink-0"
            >
              <Sliders className="w-4 h-4" />
              <span>Custom Exam Builder</span>
            </BrutalButton>
          </div>

          {/* Preset Catalog Grid */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight">
                Mock Exam Presets
              </h2>
              <span className="font-mono text-xs font-bold text-[var(--text-muted)]">
                [ 5 READY-TO-LAUNCH SIMULATIONS ]
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {MOCK_CATALOG.map((exam) => {
                const totalQs = exam.sections * QS_PER_SECTION;
                const totalMins = exam.sections * exam.minutesPerSection;
                const badgeTone =
                  exam.accent === 'accent'
                    ? 'bg-[var(--accent)] text-[#0D120F]'
                    : exam.accent === 'warm'
                    ? 'bg-[var(--warm)] text-[#0D120F]'
                    : 'bg-[var(--panel-subtle)] text-[var(--text-primary)]';

                return (
                  <motion.div
                    key={exam.id}
                    whileHover={{ y: -3 }}
                    transition={BOUNCY_SPRING}
                    className="nb-card rounded-2xl p-6 flex flex-col justify-between gap-5"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="w-9 h-9 rounded-xl bg-[#0D120F] text-[var(--accent)] font-mono font-black text-sm flex items-center justify-center border-2 border-[#0D120F]">
                          0{exam.id}
                        </span>
                        <span
                          className={`px-2.5 py-1 rounded-md border-2 border-[#0D120F] font-mono text-[10px] font-black uppercase ${badgeTone}`}
                        >
                          {exam.badge}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-black text-base uppercase tracking-tight leading-snug">
                          {exam.title}
                        </h3>
                        <p className="text-xs text-[var(--text-muted)] font-medium mt-1 leading-relaxed">
                          {exam.desc}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2 font-mono text-[11px] font-bold pt-1">
                        <div className="p-2 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] text-center">
                          {exam.sections} {exam.sections === 1 ? 'Sec' : 'Secs'} &middot; {totalQs} Qs
                        </div>
                        <div className="p-2 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] text-center">
                          {totalMins} min
                        </div>
                      </div>
                    </div>

                    <BrutalButton
                      variant={exam.id === '1' ? 'stacked' : 'split'}
                      fullWidth
                      onClick={() => setPendingLaunchPreset(exam)}
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Launch Mock 0{exam.id}</span>
                    </BrutalButton>
                  </motion.div>
                );
              })}
            </div>
          </section>

          {/* Past Mock Exam Results (Strictly separate from Practice stats) */}
          <section className="nb-card rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-black uppercase tracking-tight flex items-center gap-2">
                <History className="w-4 h-4 text-[var(--accent-strong)]" />
                <span>Past Mock Exam Results</span>
              </h2>
              <span className="font-mono text-[11px] font-bold text-[var(--text-muted)]">
                {pastReports.length} saved
              </span>
            </div>

            {pastReports.length === 0 ? (
              <p className="text-xs sm:text-sm font-medium text-[var(--text-muted)]">
                No mock exams finished yet. Your projected GAT score, section scores, and full question review will appear here right after you finish any mock.
              </p>
            ) : (
              <div className="space-y-2.5">
                {pastReports.map((rep) => (
                  <div
                    key={rep.id}
                    className="p-4 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-[var(--accent)] border border-[#0D120F] text-[#0D120F] font-mono text-[10px] font-black uppercase">
                          Projected: {rep.projectedScore}/100
                        </span>
                        <span className="font-bold text-sm truncate">{rep.examTitle}</span>
                      </div>
                      <div className="font-mono text-[11px] font-bold text-[var(--text-muted)]">
                        {rep.correctCount}/{rep.totalQuestions} overall &middot; Math {rep.quantCorrect}/{rep.quantTotal} &middot; Eng {rep.verbalCorrect}/{rep.verbalTotal} &middot; {new Date(rep.date).toLocaleDateString()}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setViewingSavedReport(true);
                        setCompletedReport(rep);
                        if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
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

          {/* Launch Confirmation Modal */}
          <AnimatePresence>
            {pendingLaunchPreset && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  transition={BOUNCY_SPRING}
                  className="w-full max-w-md bg-[var(--card-bg)] border-2 border-[#0D120F] rounded-2xl p-6 shadow-[8px_8px_0px_#0D120F] space-y-5 text-[var(--text-primary)]"
                >
                  <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--ink-border)]">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-[var(--accent)] border-2 border-[#0D120F] text-[#0D120F] flex items-center justify-center">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-black uppercase text-base">Begin Exam Now?</h3>
                        <p className="font-mono text-[10px] font-bold uppercase text-[var(--text-muted)]">
                          Strict CBT Section Lock
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPendingLaunchPreset(null)}
                      className="w-8 h-8 rounded-lg border-2 border-[var(--ink-border)] flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-3 text-xs leading-relaxed">
                    <p className="font-black text-sm">{pendingLaunchPreset.title}</p>
                    <div className="p-3.5 rounded-xl bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] flex items-center justify-between font-mono font-black">
                      <span>{pendingLaunchPreset.sections} {pendingLaunchPreset.sections === 1 ? 'Section' : 'Sections'} ({pendingLaunchPreset.sections * QS_PER_SECTION} Qs)</span>
                      <span>{pendingLaunchPreset.sections * pendingLaunchPreset.minutesPerSection} min</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[var(--warm)] border-2 border-[#0D120F] text-[#0D120F] text-[11px] font-bold leading-relaxed">
                      Each section contains <strong>11 Math (Q1-Q11) + 13 English (Q12-Q24)</strong>. Once you lock a section and advance, you cannot return to it.
                    </div>
                  </div>

                  <div className="flex gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setPendingLaunchPreset(null)}
                      className="flex-1 py-2.5 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] text-xs font-black uppercase cursor-pointer"
                    >
                      Cancel
                    </button>
                    <BrutalButton variant="split" onClick={handleConfirmLaunch} className="flex-1">
                      <span>Start Exam</span>
                    </BrutalButton>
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

  // ── 3. Active Live 4-Section Exam View ──
  const quantSlice = sectionQuestions.slice(0, QUANT_PER_SECTION);
  const verbalSlice = sectionQuestions.slice(QUANT_PER_SECTION);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] nb-grid text-[var(--text-primary)] font-sans">
      {/* Top Examination Bar (Neo-Brutalist) */}
      <header className="h-16 border-b-2 border-[var(--ink-border)] bg-[var(--bg-primary)] px-3 sm:px-6 flex items-center justify-between gap-2 select-none sticky top-0 z-40">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link
            href="/arena"
            className="px-2.5 sm:px-3 py-1.5 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] hover:bg-[var(--panel-subtle)] font-mono text-[11px] font-black uppercase inline-flex items-center gap-1 shrink-0"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Exit</span>
          </Link>

          {/* Compact Section Badge (Phone) */}
          <span className="md:hidden px-2 py-1 rounded-lg border-2 border-[#0D120F] bg-[var(--accent)] text-[#0D120F] font-mono text-[10px] font-black uppercase shrink-0">
            S{activeSection}/{totalSections}
          </span>

          {/* Section Pills (S1..S4) */}
          <div className="hidden md:flex items-center gap-1">
            {Array.from({ length: totalSections }, (_, i) => {
              const secNum = i + 1;
              const isActive = activeSection === secNum;
              const isDone = completedSections.includes(secNum);
              const isNext = secNum === activeSection + 1;
              return (
                <button
                  key={secNum}
                  type="button"
                  disabled={isDone || (!isActive && !isNext)}
                  onClick={() => handleSwitchSection(secNum)}
                  className={`px-2.5 py-1 rounded-lg border-2 font-mono text-[11px] font-black uppercase inline-flex items-center gap-1 transition-all ${
                    isActive
                      ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F] shadow-[2px_2px_0px_#0D120F]'
                      : isDone
                      ? 'bg-[var(--panel-subtle)] border-[var(--border-subtle)] text-[var(--text-muted)] line-through opacity-65 cursor-not-allowed'
                      : isNext
                      ? 'bg-[var(--card-bg)] border-[var(--ink-border)] text-[var(--text-primary)] hover:bg-[var(--warm)] hover:text-[#0D120F] cursor-pointer'
                      : 'bg-[var(--panel-subtle)] border-[var(--border-subtle)] text-[var(--text-muted)] opacity-50 cursor-not-allowed'
                  }`}
                >
                  {isDone && <CheckCircle2 className="w-3 h-3" />}
                  {!isActive && !isDone && <Lock className="w-3 h-3" />}
                  <span>S{secNum}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleReshuffleExam}
            className="hidden xl:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] hover:bg-[var(--panel-subtle)] font-mono text-[11px] font-black uppercase cursor-pointer"
            title="Start with fresh random questions"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>New Set</span>
          </button>
        </div>

        {/* Live Section Timer */}
        <div className="flex items-center gap-2 bg-[var(--warm)] border-2 border-[#0D120F] shadow-[2px_2px_0px_#0D120F] text-[#0D120F] px-3 py-1 rounded-lg shrink-0 font-mono">
          <Clock className="w-3.5 h-3.5" />
          <span className="text-xs sm:text-sm font-black">
            {formatTime(sectionTimers[activeSection] ?? examPayload.durationPerSectionSeconds)}
          </span>
          <span className="hidden sm:inline text-[10px] font-extrabold opacity-75">
            / {formatTime(totalTimeSeconds)}
          </span>
        </div>

        {/* Right Tools */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsMobilePaletteOpen(true)}
            className="xl:hidden h-9 md:h-10 px-2.5 md:px-3 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] hover:bg-[var(--panel-subtle)] font-mono text-[11px] font-black flex items-center gap-1.5 cursor-pointer"
            aria-label="Open section question map"
          >
            <LayoutGrid className="w-4 h-4" />
            <span>{currentIndex + 1}/{sectionQuestions.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsWhiteboardOpen((prev) => !prev)}
            className={`p-2 md:p-2.5 rounded-lg border-2 cursor-pointer ${
              isWhiteboardOpen
                ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F]'
                : 'border-[var(--ink-border)] bg-[var(--card-bg)] hover:bg-[var(--panel-subtle)]'
            }`}
            title="Scratchpad"
            aria-label="Toggle scratchpad"
          >
            <PenTool className="w-3.5 h-3.5 md:w-4 md:h-4" />
          </button>

          <button
            type="button"
            onClick={() => setIsReportModalOpen(true)}
            className="p-2 md:p-2.5 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] hover:bg-[var(--panel-subtle)] cursor-pointer"
            title="Report question"
            aria-label="Report question"
          >
            <Flag className="w-3.5 h-3.5 md:w-4 md:h-4" />
          </button>

          <button
            type="button"
            onClick={handleToggleFlag}
            className={`p-2 md:p-2.5 rounded-lg border-2 cursor-pointer ${
              currentState.isFlagged
                ? 'bg-[var(--warm)] border-[#0D120F] text-[#0D120F]'
                : 'border-[var(--ink-border)] bg-[var(--card-bg)] hover:bg-[var(--panel-subtle)]'
            }`}
            title="Flag question for review"
            aria-label="Flag question for review"
          >
            <Bookmark className={`w-3.5 h-3.5 md:w-4 md:h-4 ${currentState.isFlagged ? 'fill-current' : ''}`} />
          </button>

          <BrutalButton
            variant="split"
            onClick={() => setIsEndModalOpen(true)}
            className="!py-1.5 md:!py-2 !px-3 !text-[11px]"
          >
            Finish
          </BrutalButton>
        </div>
      </header>

      {/* Main Exam Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-5 lg:p-6 flex flex-col xl:flex-row gap-5 items-start">
        <div className="flex-1 w-full min-w-0 space-y-4">
          {activeQuestion ? (
            <div className="nb-card rounded-2xl overflow-hidden flex flex-col">
              {/* Sub-badge identifying Section & Math/English block */}
              <div className="px-4 sm:px-6 py-2.5 bg-[var(--panel-subtle)] border-b-2 border-[var(--ink-border)] flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] font-black uppercase">
                <span>
                  Section {activeSection} of {totalSections} &middot;{' '}
                  {currentIndex < QUANT_PER_SECTION ? 'Part A: Math (Q1-Q11)' : 'Part B: English (Q12-Q24)'}
                </span>
                <span className="text-[var(--accent-strong)]">
                  Question {currentIndex + 1} / {sectionQuestions.length}
                </span>
              </div>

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

              {/* Bottom Navigation */}
              <div className="p-4 sm:p-5 border-t-2 border-[var(--ink-border)] flex flex-wrap items-center justify-between gap-3 bg-[var(--panel-subtle)]">
                <BrutalButton
                  variant="chamfered"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                  className="!py-2.5 !px-4 !text-xs !bg-[var(--card-bg)] !text-[var(--text-primary)]"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </BrutalButton>

                {currentIndex === sectionQuestions.length - 1 ? (
                  activeSection < totalSections ? (
                    <BrutalButton
                      variant="stacked"
                      onClick={() => setIsConfirmNextSectionModalOpen(true)}
                    >
                      <span>Lock S{activeSection} &rarr; Start S{activeSection + 1}</span>
                      <ChevronRight className="w-4 h-4" />
                    </BrutalButton>
                  ) : (
                    <BrutalButton
                      variant="stacked"
                      onClick={() => setIsEndModalOpen(true)}
                    >
                      <span>Submit &amp; See Score</span>
                      <CheckCircle2 className="w-4 h-4" />
                    </BrutalButton>
                  )
                ) : (
                  <BrutalButton
                    variant="split"
                    onClick={() => setCurrentIndex((prev) => Math.min(sectionQuestions.length - 1, prev + 1))}
                  >
                    <span>Next Question</span>
                    <ChevronRight className="w-4 h-4" />
                  </BrutalButton>
                )}
              </div>
            </div>
          ) : (
            <div className="nb-card rounded-2xl p-12 text-center font-mono font-bold text-xs text-[var(--text-muted)]">
              Loading Section {activeSection} ({QUANT_PER_SECTION} Math + {VERBAL_PER_SECTION} English)...
            </div>
          )}
        </div>

        {/* Desktop Navigator Split into Math (1-11) & English (12-24) (1280px+) */}
        <aside className="hidden xl:block w-72 shrink-0 sticky top-20">
          <div className="nb-card rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--ink-border)]">
              <div>
                <h3 className="font-black uppercase text-sm">Section {activeSection} Map</h3>
                <p className="font-mono text-[10px] font-bold text-[var(--text-muted)]">
                  {sectionStats.answered}/{sectionQuestions.length} answered
                </p>
              </div>
              <span className="px-2 py-0.5 rounded bg-[var(--accent)] border border-[#0D120F] text-[#0D120F] font-mono text-[10px] font-black">
                {activeSection}/{totalSections}
              </span>
            </div>

            {/* Math (1-11) */}
            <div className="space-y-1.5">
              <div className="font-mono text-[10px] font-black uppercase text-[var(--text-muted)]">
                Math (Q1 to Q11)
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {quantSlice.map((q, idx) => {
                  const isCurrent = idx === currentIndex;
                  const state = examState[q.id];
                  const isAnswered = Boolean(state?.selectedOption);
                  const isFlagged = Boolean(state?.isFlagged);
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`h-9 rounded-lg border-2 font-mono text-xs font-black cursor-pointer transition-all relative ${
                        isCurrent
                          ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F] shadow-[2px_2px_0px_#0D120F]'
                          : isFlagged
                          ? 'bg-[var(--warm)] border-[#0D120F] text-[#0D120F]'
                          : isAnswered
                          ? 'bg-[#0D120F] border-[#0D120F] text-[var(--accent)]'
                          : 'bg-[var(--panel-subtle)] border-[var(--ink-border)] text-[var(--text-muted)]'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* English (12-24) */}
            <div className="space-y-1.5">
              <div className="font-mono text-[10px] font-black uppercase text-[var(--text-muted)]">
                English (Q12 to Q24)
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {verbalSlice.map((q, i) => {
                  const idx = QUANT_PER_SECTION + i;
                  const isCurrent = idx === currentIndex;
                  const state = examState[q.id];
                  const isAnswered = Boolean(state?.selectedOption);
                  const isFlagged = Boolean(state?.isFlagged);
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`h-9 rounded-lg border-2 font-mono text-xs font-black cursor-pointer transition-all relative ${
                        isCurrent
                          ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F] shadow-[2px_2px_0px_#0D120F]'
                          : isFlagged
                          ? 'bg-[var(--warm)] border-[#0D120F] text-[#0D120F]'
                          : isAnswered
                          ? 'bg-[#0D120F] border-[#0D120F] text-[var(--accent)]'
                          : 'bg-[var(--panel-subtle)] border-[var(--ink-border)] text-[var(--text-muted)]'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>
      </main>

      {/* Mobile & Tablet Question Palette Drawer */}
      <AnimatePresence>
        {isMobilePaletteOpen && (
          <div
            onClick={() => setIsMobilePaletteOpen(false)}
            className="xl:hidden fixed inset-0 z-50 flex justify-end bg-black/70"
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={BOUNCY_SPRING}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs sm:max-w-sm md:max-w-md bg-[var(--card-bg)] border-l-2 border-[#0D120F] h-full p-5 sm:p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-5 overflow-y-auto pr-1">
                <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--ink-border)]">
                  <div>
                    <h3 className="font-black uppercase text-base">Section {activeSection} Map</h3>
                    <p className="font-mono text-[11px] font-bold text-[var(--text-muted)]">
                      {sectionStats.answered}/{sectionQuestions.length} done
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsMobilePaletteOpen(false)}
                    className="w-9 h-9 rounded-lg border-2 border-[var(--ink-border)] flex items-center justify-center cursor-pointer"
                    aria-label="Close question map"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Section Switcher inside Drawer */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {Array.from({ length: totalSections }, (_, i) => {
                    const secNum = i + 1;
                    const isActive = activeSection === secNum;
                    const isDone = completedSections.includes(secNum);
                    const isNext = secNum === activeSection + 1;
                    return (
                      <button
                        key={secNum}
                        type="button"
                        disabled={isDone || (!isActive && !isNext)}
                        onClick={() => {
                          setIsMobilePaletteOpen(false);
                          handleSwitchSection(secNum);
                        }}
                        className={`px-3 py-1.5 rounded-lg border-2 font-mono text-xs font-black uppercase inline-flex items-center gap-1 transition-all ${
                          isActive
                            ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F] shadow-[2px_2px_0px_#0D120F]'
                            : isDone
                            ? 'bg-[var(--panel-subtle)] border-[var(--border-subtle)] text-[var(--text-muted)] line-through opacity-65 cursor-not-allowed'
                            : isNext
                            ? 'bg-[var(--card-bg)] border-[var(--ink-border)] text-[var(--text-primary)] hover:bg-[var(--warm)] hover:text-[#0D120F] cursor-pointer'
                            : 'bg-[var(--panel-subtle)] border-[var(--border-subtle)] text-[var(--text-muted)] opacity-50 cursor-not-allowed'
                        }`}
                      >
                        {isDone && <CheckCircle2 className="w-3 h-3" />}
                        {!isActive && !isDone && <Lock className="w-3 h-3" />}
                        <span>S{secNum}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Math (Q1 to Q11) */}
                <div className="space-y-2">
                  <div className="font-mono text-[11px] font-black uppercase text-[var(--text-muted)]">
                    Math (Q1 to Q11)
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                    {quantSlice.map((q, idx) => {
                      const isCurrent = idx === currentIndex;
                      const state = examState[q.id];
                      const isAnswered = Boolean(state?.selectedOption);
                      const isFlagged = Boolean(state?.isFlagged);
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => {
                            setCurrentIndex(idx);
                            setIsMobilePaletteOpen(false);
                          }}
                          className={`h-11 rounded-lg border-2 font-mono text-xs font-black cursor-pointer ${
                            isCurrent
                              ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F] shadow-[2px_2px_0px_#0D120F]'
                              : isFlagged
                              ? 'bg-[var(--warm)] border-[#0D120F] text-[#0D120F]'
                              : isAnswered
                              ? 'bg-[#0D120F] border-[#0D120F] text-[var(--accent)]'
                              : 'bg-[var(--panel-subtle)] border-[var(--ink-border)] text-[var(--text-muted)]'
                          }`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* English (Q12 to Q24) */}
                <div className="space-y-2">
                  <div className="font-mono text-[11px] font-black uppercase text-[var(--text-muted)]">
                    English (Q12 to Q24)
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                    {verbalSlice.map((q, i) => {
                      const idx = QUANT_PER_SECTION + i;
                      const isCurrent = idx === currentIndex;
                      const state = examState[q.id];
                      const isAnswered = Boolean(state?.selectedOption);
                      const isFlagged = Boolean(state?.isFlagged);
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => {
                            setCurrentIndex(idx);
                            setIsMobilePaletteOpen(false);
                          }}
                          className={`h-11 rounded-lg border-2 font-mono text-xs font-black cursor-pointer ${
                            isCurrent
                              ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F] shadow-[2px_2px_0px_#0D120F]'
                              : isFlagged
                              ? 'bg-[var(--warm)] border-[#0D120F] text-[#0D120F]'
                              : isAnswered
                              ? 'bg-[#0D120F] border-[#0D120F] text-[var(--accent)]'
                              : 'bg-[var(--panel-subtle)] border-[var(--ink-border)] text-[var(--text-muted)]'
                          }`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsMobilePaletteOpen(false);
                    handleReshuffleExam();
                  }}
                  className="w-full py-2.5 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] font-mono text-xs font-black uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>New Question Set</span>
                </button>
                <BrutalButton variant="split" fullWidth onClick={() => setIsMobilePaletteOpen(false)}>
                  Return to Exam
                </BrutalButton>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Non-Reversible Section Lock Modal */}
      <AnimatePresence>
        {isConfirmNextSectionModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={BOUNCY_SPRING}
              className="w-full max-w-md bg-[var(--card-bg)] border-2 border-[#0D120F] rounded-2xl p-6 shadow-[8px_8px_0px_#0D120F] space-y-5"
            >
              <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--ink-border)]">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-[var(--warm)] border-2 border-[#0D120F] text-[#0D120F] flex items-center justify-center">
                    <Lock className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-black uppercase text-base">
                      Lock Section {activeSection}?
                    </h3>
                    <p className="font-mono text-[10px] font-bold uppercase text-[var(--text-muted)]">
                      Proceed to Section {activeSection + 1} of {totalSections}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsConfirmNextSectionModalOpen(false)}
                  className="w-8 h-8 rounded-lg border-2 border-[var(--ink-border)] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-xl bg-[var(--warm)] border-2 border-[#0D120F] text-[#0D120F] font-bold flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Once you move to Section {activeSection + 1}, Section {activeSection} will be permanently locked. You cannot go back.
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] flex items-center justify-between font-mono font-black">
                  <span>Answered: {sectionStats.answered}/{sectionQuestions.length}</span>
                  <span>Left: {formatTime(sectionTimers[activeSection] ?? 0)}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsConfirmNextSectionModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] text-xs font-black uppercase cursor-pointer"
                >
                  Review S{activeSection}
                </button>
                <BrutalButton variant="split" onClick={handleAdvanceSection} className="flex-1">
                  Start S{activeSection + 1}
                </BrutalButton>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Final Submit Modal */}
      <AnimatePresence>
        {isEndModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={BOUNCY_SPRING}
              className="w-full max-w-md bg-[var(--card-bg)] border-2 border-[#0D120F] rounded-2xl p-6 shadow-[8px_8px_0px_#0D120F] space-y-5"
            >
              <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--ink-border)]">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-[var(--accent)] border-2 border-[#0D120F] text-[#0D120F] flex items-center justify-center">
                    <Target className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-black uppercase text-base">Submit Exam Now?</h3>
                    <p className="font-mono text-[10px] font-bold uppercase text-[var(--text-muted)]">
                      Get Your Projected Score &amp; Review
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEndModalOpen(false)}
                  className="w-8 h-8 rounded-lg border-2 border-[var(--ink-border)] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-xl bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] flex items-center justify-between font-mono font-black">
                  <span>Answered: {totalAnsweredCount}/{totalExamQuestions}</span>
                  <span>Time Used: {formatTime(totalExamDuration - totalTimeSeconds)}</span>
                </div>
                <p className="text-[var(--text-muted)] font-medium leading-relaxed">
                  You&apos;ll immediately see your <strong className="text-[var(--text-primary)]">Projected GAT Score</strong>, section-by-section scores, detected weaknesses, and full question-by-question review.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsEndModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] text-xs font-black uppercase cursor-pointer"
                >
                  Keep Solving
                </button>
                <BrutalButton variant="stacked" onClick={handleSubmitExam} className="flex-1">
                  Submit &amp; Score
                </BrutalButton>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Whiteboard isOpen={isWhiteboardOpen} onClose={() => setIsWhiteboardOpen(false)} />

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
    <Suspense
      fallback={
        <div className="p-12 text-center font-mono text-xs text-[var(--text-muted)] font-bold">
          Loading Mock Exam Arena...
        </div>
      }
    >
      <ArenaContent />
    </Suspense>
  );
}
