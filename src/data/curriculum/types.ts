/**
 * Frontend-hardcoded curriculum schema for AlawiGAT Learn Studio.
 * Structured as Track -> Chapter -> Lesson so every idea flows logically
 * from concept to formula to worked example to real exam check.
 */

export type CurriculumTrack = 'quantitative' | 'verbal';

export type QuizDifficulty = 'easy' | 'medium' | 'hard';

export type InteractiveLabId =
  | 'special_triangles'
  | 'circle_angles'
  | 'exponent_rules'
  | 'analogy_bridge';

export interface TeachingStep {
  id: string;
  title: string;
  explanation: string;
  formula?: {
    expression: string;
    note?: string;
  };
  miniExample: {
    problem: string;
    solution: string;
  };
  trapWarning?: string;
}

export interface GuidedWalkthrough {
  problem: string;
  shortcutLabel: string;
  shortcutText: string;
  steps: Array<{ title: string; body: string }>;
  correctValue: string;
}

export interface LessonQuizQuestion {
  id: string;
  difficulty: QuizDifficulty;
  passage?: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  shortcutHint?: string;
  explanation: string;
}

export interface CurriculumLesson {
  id: string;
  number: string;
  title: string;
  goal: string;
  estMinutes: number;
  interactiveLab?: InteractiveLabId;
  steps: TeachingStep[];
  walkthrough: GuidedWalkthrough;
  quiz: LessonQuizQuestion[];
  relatedTopic: string;
}

export interface CurriculumChapter {
  id: string;
  chapterNumber: number;
  section: CurriculumTrack;
  title: string;
  summary: string;
  relatedTopic: string;
  lessons: CurriculumLesson[];
}
