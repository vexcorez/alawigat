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
      expression: '|x| = \\text{distance from } 0 \\text{ (always } \\ge 0\\text{)}',
      note: 'Flip any negative sign to positive. Example: |-7| = 7 and |7| = 7.',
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
      title: 'Split Big Divisors into Two Easy Tests',
      caption: 'Pick two smaller numbers that share NO factors other than 1 (like 3 and 4 for 12).',
      splits: [
        { top: '6', left: '2', right: '3', note: 'Works! (No shared factor)', valid: true },
        { top: '12', left: '3', right: '4', note: 'Works! (No shared factor)', valid: true },
        { top: '12', left: '2', right: '6', note: 'Trap! Both divide by 2', valid: false },
      ],
    },
  },
  'q1-2-s3': {
    formula: {
      expression: '(\\text{1st} + \\text{3rd} + \\dots) - (\\text{2nd} + \\text{4th} + \\dots) = 0 \\text{ or } 11',
      note: 'Add every other digit into two groups, then subtract. If the result is 0 or a multiple of 11, it divides by 11 cleanly.',
    },
  },
  'q1-3-s2': {
    formula: {
      expression: '\\text{Perfect Square} \\longrightarrow \\text{ODD number of factors}',
      note: 'Normal numbers pair their factors up (even count). Perfect squares like 9 (1, 3, 9) have one middle factor with no partner, so the total count is odd.',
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
      caption: 'Divide the exponent by 4 and check the remainder: 1, 2, 3, or 0 (use 4th spot).',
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
      expression: '\\text{One } 2 \\times \\text{One } 5 = 10 \\text{ (one zero at the end)}',
      note: 'Count your 2s and 5s, then pick whichever exponent is smaller. That is the exact number of zeros at the end.',
    },
  },
  'q1-5-s3': {
    formula: {
      expression: 'a^n + a^n + \\dots \\text{ (} a \\text{ times)} = a \\times a^n = a^{n+1}',
      note: 'Example: 3^5 + 3^5 + 3^5 is three copies of 3^5, so 3 x 3^5 = 3^6. Never add exponents when adding terms.',
    },
  },
  'q1-6-s1': {
    formula: {
      expression: '\\sqrt{25} = +5 \\text{ only} \\qquad \\text{vs.} \\qquad x^2 = 25 \\longrightarrow x = +5 \\text{ or } -5',
      note: 'A square root sign by itself always gives the positive answer. Only an x^2 equation has both + and -.',
    },
  },
  'q1-6-s3': {
    formula: {
      expression: 'a^2 < N < (a+1)^2 \\longrightarrow a < \\sqrt{N} < a + 1',
      note: 'Trap N between the two nearest perfect squares. Example: 49 < 50 < 64, so sqrt(50) is just above 7.',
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
      expression: 'a^x = a^y \\longrightarrow x = y',
      note: 'Rewrite both sides with the same base number first, then just set the exponents equal.',
    },
  },
  'q2-3-s2': {
    formula: {
      expression: '\\text{Multiply or divide by a negative} \\longrightarrow \\text{FLIP } < \\text{ and } >',
      note: 'Example: -2x < 10 becomes x > -5.',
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
      expression: '(\\text{diff of 2 sides}) < \\text{3rd side} < (\\text{sum of 2 sides}), \\quad \\text{Outside Angle} = \\text{sum of 2 far inside angles}',
      note: 'Any triangle side must sit strictly between the difference and sum of the other two sides.',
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
      caption: 'A triangle built on a diameter always makes a 90° corner, and opposite corners inside a circle add to 180°.',
    },
  },

  // === QUANT CHAPTER 5: WORD PROBLEMS & APPLICATIONS ===
  'q5-1-s2': {
    formula: {
      expression: '\\text{Opposite ways: } S_1 + S_2, \\qquad \\text{Same way: } S_{\\text{fast}} - S_{\\text{slow}}',
      note: 'Add speeds when moving toward or away from each other; subtract when one is chasing the other.',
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
      expression: '\\text{Total Ways} = m \\times n, \\qquad \\text{Cycle Spot} = \\text{remainder of } (N \\div \\text{cycle length})',
      note: 'Multiply independent choices. For repeating patterns, divide N by the cycle length; if the remainder is 0, pick the last item.',
    },
  },

  // === QUANT CHAPTER 6: STATISTICS, PROBABILITY & COMPARISONS ===
  'q6-1-s2': {
    formula: {
      expression: '\\text{Sort small to big first} \\longrightarrow \\text{pick middle (or average of middle 2)}',
      note: 'Never grab the middle of an unsorted list. Sort first, then take the center value.',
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
      title: 'Synonyms vs Antonyms (Positive vs. Negative Tone)',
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
      title: 'Contrast Signal Tone Flip',
      variant: 'contrast_flip',
    },
  },
  'v3-1-s2': {
    visual: {
      kind: 'sentence_polarity',
      title: 'Cause-and-Effect Tone Lock',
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
      title: 'Natural Word Pairing Check',
      variant: 'collocation_fit',
    },
  },
};
