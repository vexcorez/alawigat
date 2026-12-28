/* ──────────────────────────────────────────────────────────────────────
 *  Alawi GAT - Core Type Definitions
 *  Complete type system for the General Aptitude Test training platform.
 * ────────────────────────────────────────────────────────────────────── */

// ── Category & Topic Taxonomy ──────────────────────────────────────────

export type GATCategory = 'quantitative' | 'verbal';

export type QuantitativeTopic =
  | 'basics_and_founding'
  | 'algebra'
  | 'geometry'
  | 'ratio_and_proportions'
  | 'statistics'
  | 'comparison';

export type VerbalTopic =
  | 'analogy'
  | 'sentence_completion'
  | 'reading_comprehension'
  | 'contextual_error';

export type GATTopic = QuantitativeTopic | VerbalTopic;

export type QuestionType = 'multiple_choice' | 'comparison';

// ── Geometry Primitive Types ───────────────────────────────────────────

export interface PolygonPrimitive {
  type: 'polygon';
  points: string;
  stroke: string;
  fill: string;
  strokeWidth: number;
  strokeDasharray?: string;
}

export interface LinePrimitive {
  type: 'line';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke: string;
  strokeWidth: number;
  dashed?: boolean;
  arrowStart?: boolean;
  arrowEnd?: boolean;
}

export interface CirclePrimitive {
  type: 'circle';
  cx: number;
  cy: number;
  r: number;
  stroke: string;
  fill: string;
  strokeWidth?: number;
  strokeDasharray?: string;
}

export interface ArcPrimitive {
  type: 'arc';
  cx: number;
  cy: number;
  r: number;
  startAngle: number;
  endAngle: number;
  stroke: string;
  fill: string;
  strokeWidth?: number;
  strokeDasharray?: string;
}

export interface AngleArcPrimitive {
  type: 'angle_arc';
  vertex: [number, number];
  from: [number, number];
  to: [number, number];
  radius: number;
  stroke?: string;
  fill?: string;
  strokeWidth?: number;
  label?: string;
  labelOffset?: number;
  labelColor?: string;
}

export interface RightAnglePrimitive {
  type: 'right_angle';
  vertex: [number, number];
  dir1: [number, number];
  dir2: [number, number];
  size: number;
  stroke?: string;
}

export interface LabelPrimitive {
  type: 'label';
  text: string;
  x: number;
  y: number;
  fontSize: number;
  anchor: 'start' | 'middle' | 'end';
  color?: string;
}

export type GeometryPrimitive =
  | PolygonPrimitive
  | LinePrimitive
  | CirclePrimitive
  | ArcPrimitive
  | AngleArcPrimitive
  | RightAnglePrimitive
  | LabelPrimitive;

// ── Universal Figure Schemas (Geometry, Charts, Coordinates, Tables) ───

export interface GeometryFigure {
  type?: 'geometry';
  viewBox: string;
  primitives: GeometryPrimitive[];
}

export interface BarChartFigure {
  type: 'bar_chart';
  title?: string;
  xAxisLabel?: string;
  yAxisLabel?: string;
  categories: string[];
  series: Array<{ name?: string; values: number[]; color?: string }>;
  maxValue?: number;
}

export interface LineGraphFigure {
  type: 'line_graph';
  title?: string;
  xAxisLabel?: string;
  yAxisLabel?: string;
  xLabels: string[];
  series: Array<{ name: string; values: number[]; color?: string }>;
}

export interface PieChartFigure {
  type: 'pie_chart';
  title?: string;
  slices: Array<{ label: string; value: number; color?: string }>;
}

export interface CoordinatePlaneFigure {
  type: 'coordinate_plane';
  xRange?: [number, number];
  yRange?: [number, number];
  points?: Array<{ x: number; y: number; label?: string }>;
  lines?: Array<{ slope: number; intercept: number; label?: string; color?: string }>;
  segments?: Array<{ from: [number, number]; to: [number, number]; label?: string }>;
}

export interface DataTableFigure {
  type: 'data_table';
  title?: string;
  headers: string[];
  rows: (string | number)[][];
}

export interface CustomSvgFigure {
  type: 'custom_svg';
  viewBox: string;
  svgContent: string;
}

export type GATFigure =
  | GeometryFigure
  | BarChartFigure
  | LineGraphFigure
  | PieChartFigure
  | CoordinatePlaneFigure
  | DataTableFigure
  | CustomSvgFigure;

export type QuestionDifficulty = 'foundation' | 'target' | 'advanced';

// ── Option Types ───────────────────────────────────────────────────────

export type OptionId = 'A' | 'B' | 'C' | 'D';

export interface QuestionOption {
  id: OptionId;
  text: string;
}

// ── Question Schemas ───────────────────────────────────────────────────

export interface MultipleChoiceQuestion {
  id: string;
  type: 'multiple_choice';
  category: GATCategory;
  topic: GATTopic;
  difficulty?: QuestionDifficulty;
  prompt: string;
  readingPassage?: string;
  figure?: GATFigure;
  options: QuestionOption[];
  correctOption: OptionId;
  speedShortcut?: string;
  shortcutRule?: string;
  explanationSteps?: string[];
  derivationSteps?: string[];
  explanation?: string | string[];
}

export interface ComparisonQuestion {
  id: string;
  type: 'comparison';
  category: GATCategory;
  topic: GATTopic;
  difficulty?: QuestionDifficulty;
  prompt?: string;
  context: string;
  readingPassage?: string;
  figure?: GATFigure;
  columnA: string;
  columnB: string;
  options?: QuestionOption[];
  correctOption: OptionId;
  speedShortcut?: string;
  shortcutRule?: string;
  explanationSteps?: string[];
  derivationSteps?: string[];
  explanation?: string | string[];
}

export const COMPARISON_OPTIONS: QuestionOption[] = [
  { id: 'A', text: 'Column A is greater' },
  { id: 'B', text: 'Column B is greater' },
  { id: 'C', text: 'The two values are equal' },
  { id: 'D', text: 'The given information is not sufficient' },
];

export type GATQuestion = MultipleChoiceQuestion | ComparisonQuestion;

// ── Exam Mode ──────────────────────────────────────────────────────────

export type ExamMode = 'practice' | 'exam';

// ── CBT Exam User State ────────────────────────────────────────────────

export interface QuestionExamState {
  selectedOption: OptionId | null;
  eliminatedOptions: OptionId[];
  isFlagged: boolean;
  isChecked: boolean;
  isCorrect: boolean | null;
}

export type ExamStateMap = Record<string, QuestionExamState>;
