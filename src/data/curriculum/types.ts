/**
 * Frontend-hardcoded curriculum schema for AlawiGAT Learn Studio.
 * Structured as Track -> Chapter -> Lesson with reference tables,
 * Qiyas question format breakdowns, interactive labs, worked examples,
 * and progressive exam checks. Zero em dashes.
 */

export type CurriculumTrack = 'quantitative' | 'verbal';

export type QuizDifficulty = 'easy' | 'medium' | 'hard';

export type InteractiveLabId =
  | 'divisibility_number_lab'
  | 'fraction_benchmark_lab'
  | 'exponent_rules'
  | 'roots_radical_lab'
  | 'algebra_identity_lab'
  | 'percent_change_lab'
  | 'special_triangles'
  | 'circle_angles'
  | 'clock_angle_lab'
  | 'stats_shift_lab'
  | 'analogy_bridge'
  | 'verbal_polarity_lab';

export interface LessonTable {
  id: string;
  title: string;
  subtitle?: string;
  headers: string[];
  rows: string[][];
}

export interface QuestionFormatCard {
  id: string;
  formatTag: string;
  title: string;
  howToSpot: string;
  exampleProblem: string;
  shortcutMove: string;
  workedSteps: string[];
  answer: string;
  commonTrap: string;
}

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
  referenceTables?: LessonTable[];
  questionFormats?: QuestionFormatCard[];
  steps: TeachingStep[];
  walkthrough: GuidedWalkthrough;
  extraWalkthroughs?: GuidedWalkthrough[];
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
