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

export type StepVisualTone = 'accent' | 'warm' | 'danger' | 'neutral';

export type StepVisual =
  | {
      kind: 'number_line';
      title: string;
      caption?: string;
      min: number;
      max: number;
      points: Array<{ value: number; label: string; highlight?: StepVisualTone }>;
      spans?: Array<{ from: number; to: number; label: string }>;
    }
  | {
      kind: 'factor_split';
      title: string;
      caption?: string;
      splits: Array<{ top: string; left: string; right: string; note: string; valid?: boolean }>;
    }
  | {
      kind: 'power_cycle';
      title: string;
      caption?: string;
      cycle: string[];
      powers: Array<{ label: string; value: string }>;
    }
  | {
      kind: 'parallel_angles';
      title: string;
      caption?: string;
      highlights: Array<{ tag: string; rule: string; detail: string }>;
    }
  | {
      kind: 'triangle_geometry';
      title: string;
      caption?: string;
      variant: 'exterior_inequality' | 'pythagorean_triples';
    }
  | {
      kind: 'circle_geometry';
      title: string;
      caption?: string;
    }
  | {
      kind: 'motion_vectors';
      title: string;
      caption?: string;
    }
  | {
      kind: 'reverse_flow';
      title: string;
      caption?: string;
      forward: string[];
      reverse: string[];
      anchorNote?: string;
    }
  | {
      kind: 'balance_cancel';
      title: string;
      caption?: string;
      leftBefore: string;
      rightBefore: string;
      cancelled: string;
      leftAfter: string;
      rightAfter: string;
    }
  | {
      kind: 'analogy_bridge';
      title: string;
      caption?: string;
      left: string;
      bridge: string;
      right: string;
      badExample?: string;
      badge?: string;
    }
  | {
      kind: 'spectrum_scale';
      title: string;
      caption?: string;
      mode: 'polarity' | 'intensity' | 'category';
      items: Array<{ label: string; sub?: string; tone?: StepVisualTone }>;
    }
  | {
      kind: 'structure_map';
      title: string;
      caption?: string;
      cards: Array<{ tag: string; from: string; arrow: string; to: string; example: string }>;
    }
  | {
      kind: 'passage_blueprint';
      title: string;
      caption?: string;
      variant:
        | 'skeleton'
        | 'contrast_pivot'
        | 'keyword_scan'
        | 'pronoun_link'
        | 'inference_fence'
        | 'traps_extreme_scope'
        | 'traps_reverse_half';
    }
  | {
      kind: 'sentence_polarity';
      title: string;
      caption?: string;
      variant:
        | 'contrast_flip'
        | 'cause_lock'
        | 'two_blank_funnel'
        | 'two_blank_relation'
        | 'clause_split'
        | 'antonym_swap'
        | 'lookalikes'
        | 'collocation_fit';
    };

export interface TeachingStep {
  id: string;
  title: string;
  explanation: string;
  formula?: {
    expression: string;
    note?: string;
  };
  visual?: StepVisual;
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
