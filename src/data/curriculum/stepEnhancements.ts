import type { StepVisual, TeachingStep } from './types';

export interface StepEnhancement {
  formula?: TeachingStep['formula'];
  visual?: StepVisual;
}

/**
 * Adds missing KaTeX formulas (where math rules belong) and clean visual diagrams
 * (where intuition, geometry, strategy, or verbal structure belongs).
 * Zero em dashes.
 */
export const STEP_ENHANCEMENTS: Record<string, StepEnhancement> = {
  // === QUANT CHAPTER 1: FOUNDATIONS & NUMBER SENSE ===
  'q1-1-s3': {
    formula: {
      expression: '|a - b| = \\text{distance between } a \\text{ and } b \\ge 0, \\quad |-x| = |x|',
      note: 'Absolute value measures distance from 0, so it can never be negative.',
    },
    visual: {
      kind: 'number_line',
      title: 'Distance from Zero & Between Two Numbers',
      caption: 'Both -4 and +4 sit 4 units away from 0.',
      min: -6,
      max: 6,
      points: [
        { value: -4, label: '-4', highlight: 'warm' },
        { value: 0, label: '0', highlight: 'neutral' },
        { value: 4, label: '+4', highlight: 'accent' },
      ],
      spans: [
        { from: -4, to: 0, label: '|-4| = 4' },
        { from: 0, to: 4, label: '|+4| = 4' },
      ],
    },
  },
  'q1-1-s4': {
    visual: {
      kind: 'number_line',
      title: 'The 5-Number Plug-In Protocol',
      caption: 'Always test one value from each zone: negative big, negative fraction, zero, positive fraction, positive big.',
      min: -2.5,
      max: 2.5,
      points: [
        { value: -2, label: '-2', highlight: 'danger' },
        { value: -0.5, label: '-1/2', highlight: 'warm' },
        { value: 0, label: '0', highlight: 'neutral' },
        { value: 0.5, label: '+1/2', highlight: 'warm' },
        { value: 2, label: '+2', highlight: 'accent' },
      ],
    },
  },
  'q1-2-s1': {
    visual: {
      kind: 'factor_split',
      title: 'Split Composite Divisors into Coprime Pairs',
      caption: 'The two factors must share GCD = 1. Otherwise a number can pass both tests and still fail.',
      splits: [
        { top: '6', left: '2', right: '3', note: 'Valid (GCD = 1)', valid: true },
        { top: '12', left: '3', right: '4', note: 'Valid (GCD = 1)', valid: true },
        { top: '12', left: '2', right: '6', note: 'Trap! GCD = 2', valid: false },
      ],
    },
  },
  'q1-2-s3': {
    formula: {
      expression: '11 \\mid N \\iff \\left|\\sum \\text{odd-place digits} - \\sum \\text{even-place digits}\\right| \\in \\{0, 11, 22, \\dots\\}',
      note: 'Add alternating digits into two groups, subtract, and check for a multiple of 11.',
    },
  },
  'q1-3-s2': {
    formula: {
      expression: 'N = k^2 \\iff \\text{every prime exponent is even} \\iff \\text{divisor count } d(N) \\text{ is odd}',
      note: 'Every non-square pairs divisors up (even count). Only a square leaves the middle root unpaired.',
    },
  },
  'q1-4-s1': {
    formula: {
      expression: '\\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\times \\frac{d}{c} = \\frac{ad}{bc}',
      note: 'Keep the first fraction, change division to multiplication, flip the second fraction.',
    },
  },
  'q1-4-s2': {
    formula: {
      expression: '0.\\overline{a} = \\frac{a}{9}, \\qquad 0.\\overline{ab} = \\frac{ab}{99}, \\qquad 0.\\overline{abc} = \\frac{abc}{999}',
      note: 'One digit 9 per repeating decimal digit, then simplify.',
    },
  },
  'q1-4-s3': {
    visual: {
      kind: 'factor_split',
      title: 'Decimal Multiplication Place-Value Counter',
      caption: 'Multiply the plain integers first, then add decimal places together.',
      splits: [
        { top: '0.04 x 0.3', left: '2 dp', right: '1 dp', note: 'Total = 3 dp -> 0.012', valid: true },
        { top: '0.02 x 0.05', left: '2 dp', right: '2 dp', note: '10 with 4 dp -> 0.001', valid: true },
        { top: '1.2 / 0.04', left: 'x100', right: 'x100', note: '120 / 4 = 30', valid: true },
      ],
    },
  },
  'q1-5-s1': {
    visual: {
      kind: 'power_cycle',
      title: 'Units-Digit 4-Cycle (Base 2) & Key Powers',
      caption: 'Divide large exponents by 4. Remainder 1, 2, 3, 0 maps directly to the 4 cycle spots.',
      cycle: ['2', '4', '8', '6'],
      powers: [
        { label: '2^5', value: '32' },
        { label: '2^8', value: '256' },
        { label: '2^10', value: '1024' },
        { label: '3^4', value: '81' },
        { label: '5^3', value: '125' },
        { label: '5^4', value: '625' },
      ],
    },
  },
  'q1-5-s2': {
    formula: {
      expression: '\\text{Trailing zeros of } (2^a \\cdot 5^b \\cdot m) = \\min(a, b)',
      note: 'Each 2 x 5 pair creates one factor of 10 (one trailing zero).',
    },
  },
  'q1-5-s3': {
    formula: {
      expression: '\\underbrace{a^n + a^n + \\cdots + a^n}_{a \\text{ times}} = a \\cdot a^n = a^{n+1}',
      note: 'Do not add exponents when adding powers. Factor out the common term first.',
    },
  },
  'q1-6-s1': {
    formula: {
      expression: '\\sqrt{x^2} = |x| \\ge 0 \\qquad \\text{vs.} \\qquad x^2 = k \\implies x = \\pm \\sqrt{k}',
      note: 'The radical symbol alone always returns the non-negative root.',
    },
  },
  'q1-6-s3': {
    formula: {
      expression: 'a^2 < N < (a+1)^2 \\implies a < \\sqrt{N} < a+1',
      note: 'Sandwich N between the nearest two perfect squares to estimate without a calculator.',
    },
  },

  // === QUANT CHAPTER 2: ALGEBRA & EQUATIONS ===
  'q2-1-s1': {
    formula: {
      expression: '-(a - b) = -a + b, \\qquad -c(x - y) = -cx + cy',
      note: 'A minus sign outside parentheses flips the sign of every single term inside.',
    },
  },
  'q2-3-s1': {
    formula: {
      expression: 'a^x = a^y \\implies x = y \\quad (a > 0,\\; a \\neq 1)',
      note: 'Rewrite both sides with the same prime base before setting exponents equal.',
    },
  },
  'q2-3-s2': {
    formula: {
      expression: 'x < y \\text{ and } c < 0 \\implies cx > cy',
      note: 'Multiplying or dividing an inequality by a negative number reverses the sign.',
    },
  },

  // === QUANT CHAPTER 3: RATIOS, PROPORTIONS & PERCENTAGES ===
  'q3-1-s1': {
    formula: {
      expression: '\\text{1 Part} = \\frac{\\text{Total}}{a + b}, \\qquad \\text{Share}_A = a \\times \\text{1 Part}',
      note: 'For a ratio a : b, find the value of 1 single part first before multiplying.',
    },
  },
  'q3-2-s1': {
    formula: {
      expression: 'x\\% \\text{ of } y = y\\% \\text{ of } x = \\frac{x \\cdot y}{100}',
      note: 'Percentages are reversible. Use whichever direction makes the mental math easier.',
    },
  },

  // === QUANT CHAPTER 4: GEOMETRY & SPATIAL REASONING ===
  'q4-1-s1': {
    visual: {
      kind: 'parallel_angles',
      title: 'Parallel Lines & Transversal Angle Map',
      caption: 'Every acute angle equals a, every obtuse angle equals b, and any acute + obtuse = 180 deg.',
      highlights: [
        { tag: 'Z-Angles', rule: 'Alternate Interior', detail: 'Equal angles on opposite sides of the transversal.' },
        { tag: 'F-Angles', rule: 'Corresponding', detail: 'Same corner position on L1 and L2 are equal.' },
        { tag: 'C-Angles', rule: 'Co-Interior (Same Side)', detail: 'Always add up to 180 degrees.' },
      ],
    },
  },
  'q4-2-s1': {
    formula: {
      expression: '|a - b| < c < a + b \\qquad \\text{and} \\qquad \\angle_{\\text{ext}} = \\angle_1 + \\angle_2',
      note: 'Any side must stay strictly between the difference and sum of the other two sides.',
    },
    visual: {
      kind: 'triangle_geometry',
      title: 'Exterior Angle & Triangle Inequality',
      variant: 'exterior_inequality',
      caption: 'Extend any side to read the exterior angle straight from the two opposite interior angles.',
    },
  },
  'q4-2-s2': {
    formula: {
      expression: 'a^2 + b^2 = c^2 \\quad (c = \\text{hypotenuse})',
      note: 'Recognizing a scaled triple saves 20+ seconds over squaring and taking roots.',
    },
    visual: {
      kind: 'triangle_geometry',
      title: 'The 4 High-Yield Pythagorean Triples',
      variant: 'pythagorean_triples',
      caption: 'Multiply any base triple by k (2, 3, 4, ...) to spot exam triangles instantly.',
    },
  },
  'q4-3-s1': {
    formula: {
      expression: 'C = 2\\pi r, \\quad A = \\pi r^2, \\quad (x-h)^2 + (y-k)^2 = r^2',
      note: 'Center sits at (h, k) and the constant on the right is always r squared, never r.',
    },
    visual: {
      kind: 'circle_geometry',
      title: 'Key Circle Angle Theorems',
      caption: 'Thales right angles and inscribed-to-central ratios appear constantly in Qiyas.',
    },
  },

  // === QUANT CHAPTER 5: WORD PROBLEMS & APPLICATIONS ===
  'q5-1-s2': {
    formula: {
      expression: 'v_{\\text{opp}} = v_1 + v_2, \\qquad v_{\\text{same}} = |v_1 - v_2|, \\qquad t = \\frac{\\text{gap}}{v_{\\text{rel}}}',
      note: 'Add speeds when moving toward or away from each other; subtract when chasing.',
    },
    visual: {
      kind: 'motion_vectors',
      title: 'Relative Speed Direction Rules',
      caption: 'Check the arrows first before dividing distance by speed.',
    },
  },
  'q5-2-s2': {
    visual: {
      kind: 'reverse_flow',
      title: 'Working Backwards Flowchart',
      caption: 'Start from the final result and invert every operation in reverse order.',
      forward: ['Start x', 'x 2', '+ 6', '= 20'],
      reverse: ['20', '- 6 = 14', '/ 2 = 7', 'x = 7'],
      anchorNote: 'Age Anchor Rule: The age difference between two people never changes across past, present, or future.',
    },
  },
  'q5-3-s2': {
    formula: {
      expression: '\\text{Ways} = m \\times n, \\qquad \\text{Cycle Item} = N \\bmod L',
      note: 'Multiply independent choices. For repeating patterns of length L, remainder 0 means the last item.',
    },
  },

  // === QUANT CHAPTER 6: STATISTICS, PROBABILITY & COMPARISONS ===
  'q6-1-s2': {
    formula: {
      expression: '\\text{Odd } n: x_{\\frac{n+1}{2}} \\qquad \\text{Even } n: \\frac{x_{\\frac{n}{2}} + x_{\\frac{n}{2}+1}}{2}',
      note: 'Always sort the data from smallest to largest before picking the middle value.',
    },
  },
  'q6-2-s2': {
    formula: {
      expression: 'P(\\text{at least one}) = 1 - P(\\text{none})',
      note: 'When you read "at least one", flip the problem to calculate the single "none" case.',
    },
  },
  'q6-3-s1': {
    visual: {
      kind: 'balance_cancel',
      title: 'Safe Cancellation Between Columns',
      caption: 'Subtract equal terms or divide by positive constants. Never divide by a variable whose sign is unknown.',
      leftBefore: '2x + 3^10 + 1/4',
      rightBefore: '2x + 3^10 + 1/5',
      cancelled: '2x + 3^10',
      leftAfter: '1/4 (Greater)',
      rightAfter: '1/5',
    },
  },
  'q6-3-s2': {
    visual: {
      kind: 'number_line',
      title: 'The 4-Case Comparison Test (Preventing D Mistakes)',
      caption: 'If two valid test values flip the winner between A and B, lock D (cannot be determined).',
      min: -2.5,
      max: 2.5,
      points: [
        { value: -2, label: '-2', highlight: 'danger' },
        { value: 0, label: '0', highlight: 'neutral' },
        { value: 0.5, label: '1/2', highlight: 'warm' },
        { value: 2, label: '2', highlight: 'accent' },
      ],
    },
  },

  // === VERBAL CHAPTER 1: ANALOGIES ===
  'v1-1-s1': {
    visual: {
      kind: 'analogy_bridge',
      title: 'Exact Bridge Sentence Lock',
      left: 'Hammer',
      bridge: 'is a tool used to drive a',
      right: 'Nail',
      badge: '1 Clear Sentence',
      badExample: 'hammer goes with nail',
    },
  },
  'v1-1-s2': {
    visual: {
      kind: 'analogy_bridge',
      title: 'Direction Lock: Left to Right',
      left: 'Author',
      bridge: 'creates a ->',
      right: 'Novel',
      badge: 'Keep A -> B Order',
      badExample: 'Poem : Poet (reversed)',
    },
  },
  'v1-1-s3': {
    visual: {
      kind: 'spectrum_scale',
      title: 'Match Part of Speech & Specificity',
      mode: 'category',
      items: [
        { label: 'Part of Speech', sub: 'Noun:Adj = Noun:Adj', tone: 'accent' },
        { label: 'Specificity', sub: 'Specific != Vague', tone: 'warm' },
        { label: 'Exact Role', sub: 'Tool vs Action', tone: 'neutral' },
      ],
    },
  },
  'v1-2-s1': {
    visual: {
      kind: 'spectrum_scale',
      title: 'Synonyms vs Antonyms Polarity',
      mode: 'polarity',
      items: [
        { label: 'Synonym (+, +)', sub: 'Brave : Courageous', tone: 'accent' },
        { label: 'Antonym (+, -)', sub: 'Fragile : Sturdy', tone: 'danger' },
      ],
    },
  },
  'v1-2-s2': {
    visual: {
      kind: 'spectrum_scale',
      title: 'Degree & Intensity Ladder',
      mode: 'intensity',
      items: [
        { label: 'Warm', sub: 'Mild', tone: 'neutral' },
        { label: 'Hot', sub: 'Strong', tone: 'warm' },
        { label: 'Scalding', sub: 'Extreme', tone: 'danger' },
      ],
    },
  },
  'v1-2-s3': {
    visual: {
      kind: 'structure_map',
      title: 'Category / Member & Trait Pairs',
      cards: [
        { tag: 'Member -> Group', from: 'Eagle', arrow: 'is a type of', to: 'Bird', example: 'Rose : Flower' },
        { tag: 'Noun -> Trait', from: 'Ice', arrow: 'is always', to: 'Cold', example: 'Silk : Smooth' },
      ],
    },
  },
  'v1-3-s1': {
    visual: {
      kind: 'structure_map',
      title: 'Part-to-Whole vs Material Made Of',
      cards: [
        { tag: 'Part -> Whole', from: 'Petal', arrow: 'is part of', to: 'Flower', example: 'Wheel : Bicycle' },
        { tag: 'Source -> Made Of', from: 'Leather', arrow: 'is used to make', to: 'Wallet', example: 'Glass : Window' },
      ],
    },
  },
  'v1-3-s2': {
    visual: {
      kind: 'structure_map',
      title: 'Cause & Effect vs Ordered Process',
      cards: [
        { tag: 'Cause -> Effect', from: 'Drought', arrow: 'leads to', to: 'Famine', example: 'Virus : Illness' },
        { tag: 'Order Step', from: 'Seed', arrow: 'comes before', to: 'Sprout', example: 'Draft : Publish' },
      ],
    },
  },
  'v1-3-s3': {
    visual: {
      kind: 'structure_map',
      title: 'Protection & Function Pairs',
      cards: [
        { tag: 'Shield -> Protects', from: 'Helmet', arrow: 'protects', to: 'Head', example: 'Bark : Tree' },
        { tag: 'Tool -> Purpose', from: 'Scale', arrow: 'measures', to: 'Weight', example: 'Compass : Direction' },
      ],
    },
  },

  // === VERBAL CHAPTER 2: READING COMPREHENSION ===
  'v2-1-s1': {
    visual: {
      kind: 'passage_blueprint',
      title: 'Structural Skimming Map',
      variant: 'skeleton',
    },
  },
  'v2-1-s2': {
    visual: {
      kind: 'passage_blueprint',
      title: 'Contrast Pivot Locator',
      variant: 'contrast_pivot',
    },
  },
  'v2-2-s1': {
    visual: {
      kind: 'passage_blueprint',
      title: 'Keyword Scan & Paraphrase Match',
      variant: 'keyword_scan',
    },
  },
  'v2-2-s2': {
    visual: {
      kind: 'passage_blueprint',
      title: 'Pronoun Substitution Check',
      variant: 'pronoun_link',
    },
  },
  'v2-2-s3': {
    visual: {
      kind: 'passage_blueprint',
      title: 'Safe Inference Boundary',
      variant: 'inference_fence',
    },
  },
  'v2-3-s1': {
    visual: {
      kind: 'passage_blueprint',
      title: 'Wrong-Answer Traps: Extreme & Out of Scope',
      variant: 'traps_extreme_scope',
    },
  },
  'v2-3-s2': {
    visual: {
      kind: 'passage_blueprint',
      title: 'Wrong-Answer Traps: Reversed Cause & Half-True',
      variant: 'traps_reverse_half',
    },
  },

  // === VERBAL CHAPTER 3: SENTENCE COMPLETION ===
  'v3-1-s1': {
    visual: {
      kind: 'sentence_polarity',
      title: 'Contrast Signal Polarity Flip',
      variant: 'contrast_flip',
    },
  },
  'v3-1-s2': {
    visual: {
      kind: 'sentence_polarity',
      title: 'Cause-and-Effect Polarity Lock',
      variant: 'cause_lock',
    },
  },
  'v3-2-s1': {
    visual: {
      kind: 'sentence_polarity',
      title: 'Two-Blank Elimination Funnel',
      variant: 'two_blank_funnel',
    },
  },
  'v3-2-s2': {
    visual: {
      kind: 'sentence_polarity',
      title: 'Two-Blank Relationship Check',
      variant: 'two_blank_relation',
    },
  },

  // === VERBAL CHAPTER 4: CONTEXTUAL ERROR ===
  'v4-1-s1': {
    visual: {
      kind: 'sentence_polarity',
      title: 'Clause-Splitting at Connectors',
      variant: 'clause_split',
    },
  },
  'v4-1-s2': {
    visual: {
      kind: 'sentence_polarity',
      title: 'The Antonym Swap Diagnostic',
      variant: 'antonym_swap',
    },
  },
  'v4-2-s1': {
    visual: {
      kind: 'sentence_polarity',
      title: 'High-Frequency Lookalike Pairs',
      variant: 'lookalikes',
    },
  },
  'v4-2-s2': {
    visual: {
      kind: 'sentence_polarity',
      title: 'Meaning & Collocation Precision Check',
      variant: 'collocation_fit',
    },
  },
};
