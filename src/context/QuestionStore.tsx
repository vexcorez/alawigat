'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import type { GATQuestion } from '@/types/gat';
import { mockQuestions } from '@/data/mockQuestions';
import { tamerQuestions } from '@/data/tamerQuestions';
import { normalizeQuestion } from '@/lib/questionUtils';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { clearPendingActivity, queueLearningEvent } from '@/lib/learning-activity';

const defaultQuestions: GATQuestion[] = [...tamerQuestions, ...mockQuestions];

export interface MockExamPreset {
  id: string;
  title: string;
  subtitle: string;
  difficulty: 'Foundation' | 'Standard' | 'Advanced' | 'Speed Drill';
  questionCount: number;
  durationMins: number;
  sections: number;
}

export const DEFAULT_MOCK_PRESETS: MockExamPreset[] = [
  {
    id: 'mock-1',
    title: 'Official 4-Section Full Mock',
    subtitle: '4 locked sections, each with 11 Math + 13 English (96 Qs total)',
    difficulty: 'Standard',
    questionCount: 96,
    durationMins: 100,
    sections: 4,
  },
  {
    id: 'mock-2',
    title: 'Single Section Sprint',
    subtitle: '1 timed section: 11 Math + 13 English (24 Qs)',
    difficulty: 'Speed Drill',
    questionCount: 24,
    durationMins: 25,
    sections: 1,
  },
  {
    id: 'mock-3',
    title: 'Half-Length 2-Section Mock',
    subtitle: '2 locked sections: 11 Math + 13 English each (48 Qs total)',
    difficulty: 'Standard',
    questionCount: 48,
    durationMins: 50,
    sections: 2,
  },
  {
    id: 'mock-4',
    title: 'Geometry & Ratios Full Mock',
    subtitle: '4 locked sections weighted toward geometry and ratios (96 Qs)',
    difficulty: 'Advanced',
    questionCount: 96,
    durationMins: 100,
    sections: 4,
  },
  {
    id: 'mock-5',
    title: '95+ Advanced Full Mock',
    subtitle: '4 locked sections with harder multi-step questions (96 Qs)',
    difficulty: 'Advanced',
    questionCount: 96,
    durationMins: 100,
    sections: 4,
  },
];

export interface QuestionAttempt {
  questionId: string;
  selectedOption: string;
  isCorrect: boolean;
  timestamp: number;
  timeSpentSeconds: number;
  errorTag?: 'calculation_slip' | 'formula_gap' | 'speed_trap' | 'unreviewed';
  sessionType?: 'practice' | 'mock_exam';
}

interface QuestionStoreContextType {
  questions: GATQuestion[];
  mockPresets: MockExamPreset[];
  addQuestion: (question: GATQuestion) => void;
  importQuestions: (newQuestions: GATQuestion[]) => { count: number; error?: string };
  updateQuestion: (id: string, updated: Partial<GATQuestion>) => void;
  deleteQuestion: (id: string) => void;
  resetToDefault: () => void;
  // Answer Tracking for Practice
  answeredCount: number;
  correctCount: number;
  incorrectCount: number;
  recordAnswer: (questionId: string, isCorrect: boolean) => void;
  resetPracticeScore: () => void;
  // Phase 2 Attempt & Mistake Tracking
  attempts: Record<string, QuestionAttempt>;
  recordAttempt: (attempt: QuestionAttempt) => void;
  getMistakes: () => Array<{ question: GATQuestion; attempt: QuestionAttempt }>;
  updateErrorTag: (questionId: string, errorTag: QuestionAttempt['errorTag']) => void;
  clearMistakes: () => void;
  // Pinned / Saved Questions
  pinnedQuestionIds: string[];
  togglePinQuestion: (questionId: string) => boolean;
  isQuestionPinned: (questionId: string) => boolean;
  // Privacy & Data Reset
  resetAllUserData: () => Promise<void>;
  // Cloud Synchronization
  syncWithCloud: () => Promise<void>;
  isSyncing: boolean;
}

const QuestionStoreContext = createContext<QuestionStoreContextType | null>(null);

const STORAGE_KEY = 'alawigat_question_bank_v2';
const STATS_KEY = 'alawigat_practice_stats_v2';
const ATTEMPTS_KEY = 'alawigat_attempts_v2';
const PINNED_KEY = 'alawigat_pinned_questions_v1';

export function QuestionStoreProvider({ children }: { children: React.ReactNode }) {
  const [questions, setQuestions] = useState<GATQuestion[]>(defaultQuestions);
  const [mockPresets] = useState<MockExamPreset[]>(DEFAULT_MOCK_PRESETS);
  const [practiceStats, setPracticeStats] = useState<{ correct: number; incorrect: number }>({
    correct: 0,
    incorrect: 0,
  });
  const [attempts, setAttempts] = useState<Record<string, QuestionAttempt>>({});
  const [pinnedQuestionIds, setPinnedQuestionIds] = useState<string[]>([]);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  const syncWithCloud = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch('/api/questions');
      if (!res.ok) return;
      const json = await res.json();
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        const normalizedCloud = json.data.map((q: any) => {
          try {
            return normalizeQuestion(q);
          } catch {
            return q;
          }
        });

        setQuestions((prevLocal) => {
          const map = new Map<string, GATQuestion>();
          for (const q of prevLocal) map.set(q.id, q);
          for (const q of normalizedCloud) map.set(q.id, q);
          return Array.from(map.values());
        });
      }
    } catch (err) {
      console.warn('[QuestionStore] Cloud sync failed or offline:', err);
    } finally {
      setIsSyncing(false);
    }
  };

  // Lightweight local hydration (zero blocking serialization of 965+ questions)
  useEffect(() => {
    try {
      const savedStats = localStorage.getItem(STATS_KEY);
      if (savedStats) setPracticeStats(JSON.parse(savedStats));

      const savedAttempts = localStorage.getItem(ATTEMPTS_KEY);
      if (savedAttempts) setAttempts(JSON.parse(savedAttempts));

      const savedPinned = localStorage.getItem(PINNED_KEY);
      if (savedPinned) {
        const parsed = JSON.parse(savedPinned);
        if (Array.isArray(parsed)) setPinnedQuestionIds(parsed);
      }
    } catch (e) {
      console.warn('Failed to hydrate question store from localStorage', e);
    }

    void syncWithCloud();

    // Hydrate real attempts from Supabase for the signed-in user
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    const loadUserAttempts = async (userId: string) => {
      try {
        const { data } = await supabase
          .from('question_attempts')
          .select('question_id, source_question_id, selected_option, is_correct, elapsed_seconds, error_tag, session_type, created_at')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(500);
        if (!Array.isArray(data) || data.length === 0) return;

        setAttempts((prev) => {
          const merged: Record<string, QuestionAttempt> = { ...prev };
          for (const row of data) {
            const qId = row.source_question_id || row.question_id;
            if (!qId) continue;
            if (!merged[qId]) {
              merged[qId] = {
                questionId: qId,
                selectedOption: row.selected_option || 'A',
                isCorrect: Boolean(row.is_correct),
                timestamp: row.created_at ? new Date(row.created_at).getTime() : Date.now(),
                timeSpentSeconds: Number(row.elapsed_seconds) || 0,
                errorTag: (row.error_tag as QuestionAttempt['errorTag']) || 'unreviewed',
                sessionType: row.session_type === 'mock_exam' ? 'mock_exam' : 'practice',
              };
            }
          }
          try {
            localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(merged));
          } catch {}
          return merged;
        });
      } catch {
        // Ignore network/RLS errors gracefully
      }
    };

    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) void loadUserAttempts(user.id);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        window.setTimeout(() => void loadUserAttempts(session.user.id), 0);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Save changes to localStorage
  const saveQuestions = (newQList: GATQuestion[]) => {
    const normalizedList = newQList.map((q) => {
      try {
        return normalizeQuestion(q);
      } catch {
        return q;
      }
    });
    setQuestions(normalizedList);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizedList));
    } catch (e) {
      console.error('Failed to save questions to localStorage', e);
    }
  };

  const addQuestion = (question: GATQuestion) => {
    try {
      const normalized = normalizeQuestion(question);
      const updated = [normalized, ...questions];
      saveQuestions(updated);
    } catch {
      const updated = [question, ...questions];
      saveQuestions(updated);
    }
  };

  const importQuestions = (newQuestions: GATQuestion[]) => {
    if (!Array.isArray(newQuestions) || newQuestions.length === 0) {
      return { count: 0, error: 'Empty or invalid question list' };
    }
    // Normalize all incoming questions
    const normalizedIncoming = newQuestions.map((q) => {
      try {
        return normalizeQuestion(q);
      } catch {
        return q;
      }
    });

    // Deduplicate by ID
    const existingIds = new Set(questions.map((q) => q.id));
    const merged = [...questions];
    let added = 0;

    for (const q of normalizedIncoming) {
      if (existingIds.has(q.id)) {
        // update existing
        const idx = merged.findIndex((item) => item.id === q.id);
        if (idx !== -1) merged[idx] = q;
      } else {
        merged.push(q);
        existingIds.add(q.id);
        added++;
      }
    }

    saveQuestions(merged);
    return { count: added };
  };

  const updateQuestion = (id: string, updated: Partial<GATQuestion>) => {
    const next = questions.map((q) => {
      if (q.id === id) {
        try {
          return normalizeQuestion({ ...q, ...updated });
        } catch {
          return { ...q, ...updated } as GATQuestion;
        }
      }
      return q;
    });
    saveQuestions(next);
  };

  const deleteQuestion = (id: string) => {
    const next = questions.filter((q) => q.id !== id);
    saveQuestions(next);
  };

  const resetToDefault = () => {
    saveQuestions(defaultQuestions);
  };

  const recordAnswer = (questionId: string, isCorrect: boolean) => {
    setPracticeStats((prev) => {
      const next = {
        correct: prev.correct + (isCorrect ? 1 : 0),
        incorrect: prev.incorrect + (isCorrect ? 0 : 1),
      };
      try {
        localStorage.setItem(STATS_KEY, JSON.stringify(next));
      } catch (e) {
        // ignore
      }
      return next;
    });
  };

  const resetPracticeScore = () => {
    const next = { correct: 0, incorrect: 0 };
    setPracticeStats(next);
    try {
      localStorage.setItem(STATS_KEY, JSON.stringify(next));
    } catch (e) {
      // ignore
    }
  };

  const recordAttempt = (attempt: QuestionAttempt) => {
    setAttempts((prev) => {
      const next = { ...prev, [attempt.questionId]: attempt };
      try {
        localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(next));
      } catch (e) {
        console.error('Failed to save attempts to localStorage', e);
      }
      return next;
    });
    recordAnswer(attempt.questionId, attempt.isCorrect);
    if (attempt.sessionType !== 'mock_exam') {
      void queueLearningEvent({ id: crypto.randomUUID(), type: 'practice', questionId: attempt.questionId,
        selectedOption: attempt.selectedOption, isCorrect: attempt.isCorrect, seconds: attempt.timeSpentSeconds,
        createdAt: new Date(attempt.timestamp).toISOString() });
    }
  };

  const updateErrorTag = (questionId: string, errorTag: QuestionAttempt['errorTag']) => {
    setAttempts((prev) => {
      const existing = prev[questionId];
      if (!existing) return prev;
      const updated = { ...existing, errorTag };
      const next = { ...prev, [questionId]: updated };
      try {
        localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(next));
      } catch (e) {
        console.error('Failed to save attempts to localStorage', e);
      }
      return next;
    });
  };

  const getMistakes = () => {
    const list: Array<{ question: GATQuestion; attempt: QuestionAttempt }> = [];
    Object.values(attempts).forEach((att) => {
      if (!att.isCorrect) {
        const q = questions.find((item) => item.id === att.questionId);
        if (q) {
          list.push({ question: q, attempt: att });
        }
      }
    });
    return list;
  };

  const clearMistakes = () => {
    setAttempts({});
    try {
      localStorage.removeItem(ATTEMPTS_KEY);
    } catch (e) {
      // ignore
    }
  };

  const togglePinQuestion = (questionId: string): boolean => {
    let isNowPinned = false;
    setPinnedQuestionIds((prev) => {
      let updated: string[];
      if (prev.includes(questionId)) {
        updated = prev.filter((id) => id !== questionId);
        isNowPinned = false;
      } else {
        updated = [questionId, ...prev];
        isNowPinned = true;
      }
      try {
        localStorage.setItem(PINNED_KEY, JSON.stringify(updated));
      } catch (e) {
        console.warn('Failed to save pinned questions to localStorage', e);
      }
      return updated;
    });
    return isNowPinned;
  };

  const isQuestionPinned = (questionId: string): boolean => {
    return pinnedQuestionIds.includes(questionId);
  };

  const resetAllUserData = async () => {
    // 1. Reset in-memory state
    setPracticeStats({ correct: 0, incorrect: 0 });
    setAttempts({});
    setPinnedQuestionIds([]);

    // 2. Clear local browser storage
    try {
      localStorage.removeItem(STATS_KEY);
      localStorage.removeItem(ATTEMPTS_KEY);
      localStorage.removeItem(PINNED_KEY);
      localStorage.removeItem('alawigat_mock_exam_history_v1');
      localStorage.removeItem('alawigat_whiteboard_data');
      localStorage.removeItem('alawigat_whiteboard_state_v1');
      localStorage.removeItem('alawigat_ink_strokes_v1');
      localStorage.removeItem('alawigat_practice_scratchpad_v2');
      window.dispatchEvent(new Event('alawigat-scratchpad-cleared'));
      localStorage.removeItem('alawigat_practice_time_v1');
      sessionStorage.clear();
    } catch (e) {
      console.warn('Failed clearing localStorage:', e);
    }

    // 3. Clear cloud records if logged in
    try {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          window.dispatchEvent(new Event('alawigat:activity-reset'));
          clearPendingActivity(user.id);
          await supabase.from('site_activity_sessions').delete().eq('user_id', user.id);
          await supabase.from('question_attempts').delete().eq('user_id', user.id);
          await supabase.from('mock_exam_results').delete().eq('user_id', user.id);
          await supabase.from('student_lesson_notes').delete().eq('user_id', user.id);
        }
      }
    } catch (err) {
      console.warn('Failed clearing user data from Supabase:', err);
    }
  };

  return (
    <QuestionStoreContext.Provider
      value={{
        questions,
        mockPresets,
        addQuestion,
        importQuestions,
        updateQuestion,
        deleteQuestion,
        resetToDefault,
        answeredCount: practiceStats.correct + practiceStats.incorrect,
        correctCount: practiceStats.correct,
        incorrectCount: practiceStats.incorrect,
        recordAnswer,
        resetPracticeScore,
        attempts,
        recordAttempt,
        getMistakes,
        updateErrorTag,
        clearMistakes,
        pinnedQuestionIds,
        togglePinQuestion,
        isQuestionPinned,
        resetAllUserData,
        syncWithCloud,
        isSyncing,
      }}
    >
      {children}
    </QuestionStoreContext.Provider>
  );
}

export function useQuestionStore() {
  const ctx = useContext(QuestionStoreContext);
  if (!ctx) {
    throw new Error('useQuestionStore must be used within a QuestionStoreProvider');
  }
  return ctx;
}

