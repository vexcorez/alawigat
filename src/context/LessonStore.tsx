'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export interface LessonSection {
  heading: string;
  bodyText: string;
  latexFormula?: string;
  figure?: any;
  keyTakeaway?: string;
}

export interface WorkedExample {
  prompt: string;
  shortcut: string;
  steps: string[];
  answer: string;
}

export interface InteractiveCheck {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type InteractiveLabType =
  | 'special_triangles'
  | 'circle_angles'
  | 'exponent_rules'
  | 'analogy_bridge';

export interface LessonArticle {
  id: string;
  title: string;
  readingTime: string;
  category: 'Quantitative' | 'Verbal';
  chapter?: string;
  order?: number;
  practiceTopic?: string;
  interactiveLab?: InteractiveLabType;
  summary: string;
  contentSections: LessonSection[];
  workedExamples?: WorkedExample[];
  interactiveCheck: InteractiveCheck;
}

export function cleanLessonText(input: string | undefined | null): string {
  if (!input) return '';
  return input
    .replace(/\s*\[cite:\s*[^\]]+\]/gi, '')
    .replace(/\s*\[citation:[^\]]+\]/gi, '')
    .replace(/\s*\[span_\d+\]\((?:start_span|end_span)\)/gi, '')
    .replace(/\s*\[span_[^\]]*\]\([^\)]*\)/gi, '')
    .trim();
}

export function normalizeLessonTitle(title: string): string {
  return cleanLessonText(title)
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ')
    .trim();
}

function inferInteractiveLab(lesson: LessonArticle): InteractiveLabType | undefined {
  if (lesson.interactiveLab) return lesson.interactiveLab;
  const hay = `${lesson.id} ${lesson.title}`.toLowerCase();
  if (hay.includes('triangle') || hay.includes('pythagor')) return 'special_triangles';
  if (hay.includes('circle') || hay.includes('arc') || hay.includes('inscribed')) return 'circle_angles';
  if (hay.includes('exponent') || hay.includes('power')) return 'exponent_rules';
  if (hay.includes('analog')) return 'analogy_bridge';
  return undefined;
}

function inferPracticeTopic(lesson: LessonArticle): string {
  if (lesson.practiceTopic) return lesson.practiceTopic;
  const hay = `${lesson.id} ${lesson.title} ${lesson.chapter || ''}`.toLowerCase();
  if (lesson.category === 'Verbal') {
    if (hay.includes('analog')) return 'analogy';
    if (hay.includes('reading')) return 'reading_comprehension';
    if (hay.includes('error') || hay.includes('contextual')) return 'contextual_error';
    return 'sentence_completion';
  }
  if (hay.includes('geom') || hay.includes('triangle') || hay.includes('circle')) return 'geometry';
  if (hay.includes('ratio') || hay.includes('percent') || hay.includes('proportion')) return 'ratio_and_proportions';
  if (hay.includes('stat') || hay.includes('mean') || hay.includes('average')) return 'statistics';
  if (hay.includes('exponent') || hay.includes('algebra') || hay.includes('equation')) return 'algebra';
  if (hay.includes('compar')) return 'comparison';
  return 'basics_and_founding';
}

export function sanitizeLessonArticle(article: LessonArticle): LessonArticle {
  if (!article) return article;
  const defaultChapter =
    article.category === 'Verbal' ? 'Verbal Reasoning' : 'Geometry & Shapes';
  const cleaned: LessonArticle = {
    ...article,
    title: cleanLessonText(article.title),
    chapter: cleanLessonText(article.chapter) || defaultChapter,
    summary: cleanLessonText(article.summary),
    contentSections: (article.contentSections || []).map((sec) => ({
      ...sec,
      heading: cleanLessonText(sec.heading),
      bodyText: cleanLessonText(sec.bodyText),
      latexFormula: sec.latexFormula ? cleanLessonText(sec.latexFormula) : undefined,
      keyTakeaway: sec.keyTakeaway ? cleanLessonText(sec.keyTakeaway) : undefined,
    })),
    workedExamples: (article.workedExamples || []).map((ex) => ({
      prompt: cleanLessonText(ex.prompt),
      shortcut: cleanLessonText(ex.shortcut),
      steps: (ex.steps || []).map((s) => cleanLessonText(s)),
      answer: cleanLessonText(ex.answer),
    })),
    interactiveCheck: article.interactiveCheck
      ? {
          ...article.interactiveCheck,
          question: cleanLessonText(article.interactiveCheck.question),
          options: (article.interactiveCheck.options || []).map((opt) => cleanLessonText(opt)),
          explanation: cleanLessonText(article.interactiveCheck.explanation),
        }
      : {
          question: '',
          options: [],
          correctIndex: 0,
          explanation: '',
        },
  };
  cleaned.interactiveLab = inferInteractiveLab(cleaned);
  cleaned.practiceTopic = inferPracticeTopic(cleaned);
  return cleaned;
}

const naturalCollator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

export function sortAndDedupeLessons(list: LessonArticle[]): LessonArticle[] {
  const byId = new Map<string, LessonArticle>();
  const seenTitles = new Map<string, string>();

  for (const raw of list) {
    if (!raw || !raw.id) continue;
    const item = sanitizeLessonArticle(raw);
    const normTitle = normalizeLessonTitle(item.title);
    const existingIdForTitle = normTitle ? seenTitles.get(normTitle) : undefined;

    if (byId.has(item.id)) {
      byId.set(item.id, item);
      continue;
    }

    if (existingIdForTitle) {
      const existing = byId.get(existingIdForTitle);
      if (existing && (item.workedExamples?.length || 0) > (existing.workedExamples?.length || 0)) {
        byId.delete(existingIdForTitle);
        byId.set(item.id, item);
        seenTitles.set(normTitle, item.id);
      }
      continue;
    }

    byId.set(item.id, item);
    if (normTitle) seenTitles.set(normTitle, item.id);
  }

  return Array.from(byId.values()).sort((a, b) => {
    const orderA = a.order ?? 999;
    const orderB = b.order ?? 999;
    if (orderA !== orderB) return orderA - orderB;
    const chapterCmp = naturalCollator.compare(a.chapter || '', b.chapter || '');
    if (chapterCmp !== 0) return chapterCmp;
    return naturalCollator.compare(a.title, b.title);
  });
}

export const DEFAULT_LESSON_ARTICLES: LessonArticle[] = [
  {
    id: 'triangles',
    title: 'Special Right Triangles & Pythagorean Triples',
    readingTime: '6 min',
    category: 'Quantitative',
    chapter: 'Geometry & Shapes',
    order: 1,
    practiceTopic: 'geometry',
    interactiveLab: 'special_triangles',
    summary:
      'Solve 45°-45°-90° and 30°-60°-90° triangles and classic integer triples on sight so you never waste time expanding squares.',
    contentSections: [
      {
        heading: '1. The Isosceles Right Triangle (45°-45°-90°)',
        bodyText:
          'When a right triangle has two equal 45° angles, both legs are equal. The hypotenuse is always the leg length times $\\sqrt{2}$. This also gives you the diagonal of any square in one step.',
        latexFormula: '$$\\text{Leg} = x, \\quad \\text{Hypotenuse} = x\\sqrt{2}$$',
        figure: {
          type: 'triangle',
          triangleType: '45_45_90',
          baseLabel: 'x',
          heightLabel: 'x',
          hypotenuseLabel: 'x√2',
          angleA: '45°',
          angleB: '45°',
        },
        keyTakeaway:
          'Going from diagonal to side of a square? Divide by √2 (multiply by √2 and halve). Diagonal 10 means side 5√2.',
      },
      {
        heading: '2. The 30°-60°-90° Triangle',
        bodyText:
          'Always find the side opposite 30° first. That shortest leg is your anchor: the hypotenuse is double it, and the side opposite 60° is that leg times $\\sqrt{3}$.',
        latexFormula: '$$\\text{Short} = x, \\quad \\text{Long} = x\\sqrt{3}, \\quad \\text{Hyp} = 2x$$',
        figure: {
          type: 'triangle',
          triangleType: '30_60_90',
          baseLabel: 'x√3',
          heightLabel: 'x',
          hypotenuseLabel: '2x',
          angleA: '30°',
          angleB: '60°',
        },
        keyTakeaway:
          'Memorize the big four Pythagorean triples too: (3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25), and their scaled multiples like (6, 8, 10).',
      },
    ],
    workedExamples: [
      {
        prompt: 'A square has a diagonal of $10$ cm. What is its area?',
        shortcut: 'Area of a square from its diagonal is simply $d^2 / 2 = 100 / 2 = 50$.',
        steps: [
          'Let the side be $x$. The diagonal cuts the square into two 45°-45°-90° triangles, so $x\\sqrt{2} = 10$.',
          'Square both sides: $2x^2 = 100$.',
          'Solve for area $x^2$: $x^2 = 50\\text{ cm}^2$.',
        ],
        answer: '50 cm²',
      },
      {
        prompt: 'In a 30°-60°-90° triangle, the hypotenuse is $14$. Find the perimeter.',
        shortcut: 'Short leg is half the hypotenuse ($7$), long leg is $7\\sqrt{3}$. Sum immediately: $21 + 7\\sqrt{3}$.',
        steps: [
          'Hypotenuse $= 2x = 14 \\implies x = 7$.',
          'Long leg $= x\\sqrt{3} = 7\\sqrt{3}$.',
          'Perimeter $= 7 + 14 + 7\\sqrt{3} = 21 + 7\\sqrt{3}$.',
        ],
        answer: '21 + 7√3',
      },
    ],
    interactiveCheck: {
      question:
        'In a 30°-60°-90° right triangle, if the shortest leg opposite 30° is 6 cm, what is the hypotenuse?',
      options: ['6√3 cm', '12 cm', '12√3 cm', '18 cm'],
      correctIndex: 1,
      explanation:
        'The hypotenuse in a 30°-60°-90° triangle is always twice the shortest leg (2x). So 2 × 6 = 12 cm.',
    },
  },
  {
    id: 'circle-theorems',
    title: 'Circle Angles, Tangents & Arc Ratios',
    readingTime: '5 min',
    category: 'Quantitative',
    chapter: 'Geometry & Shapes',
    order: 2,
    practiceTopic: 'geometry',
    interactiveLab: 'circle_angles',
    summary:
      'Connect central angles, inscribed angles, and tangent-radius right angles to solve circle figures in seconds.',
    contentSections: [
      {
        heading: '1. Inscribed vs Central Angle Theorem',
        bodyText:
          'When an inscribed angle (vertex on the circle) and a central angle (vertex at the center) share the same arc, the inscribed angle is always half of the central angle. Any angle inscribed in a semicircle is automatically $90^\\circ$.',
        latexFormula: '$$\\text{Inscribed} = \\frac{1}{2} \\times \\text{Central}$$',
        figure: {
          type: 'circle_theorem',
          variant: 'inscribed',
          centralLabel: '2θ',
          inscribedLabel: 'θ',
        },
        keyTakeaway:
          'If two inscribed angles open to the exact same arc, they are equal to each other.',
      },
      {
        heading: '2. Tangent-Radius Right Angle',
        bodyText:
          'A tangent touches a circle at exactly one point and always forms a $90^\\circ$ angle with the radius drawn to that point. Connect the center to the point of tangency to create a right triangle.',
        latexFormula: '$$r \\perp \\text{Tangent} \\implies \\angle = 90^\\circ$$',
        figure: {
          type: 'circle_theorem',
          variant: 'tangent',
        },
        keyTakeaway:
          'Two tangents drawn from the same external point to a circle always have equal length.',
      },
    ],
    workedExamples: [
      {
        prompt: 'A central angle intercepts an arc of $84^\\circ$. What is the inscribed angle facing the same arc?',
        shortcut: 'Just cut the central angle in half: $84 / 2 = 42^\\circ$.',
        steps: [
          'The central angle equals the intercepted arc measure: $84^\\circ$.',
          'Inscribed angle $= \\frac{1}{2} \\times 84^\\circ = 42^\\circ$.',
        ],
        answer: '42°',
      },
    ],
    interactiveCheck: {
      question:
        'A central angle subtends an arc of 70°. What is the inscribed angle subtending the same arc?',
      options: ['35°', '70°', '140°', '20°'],
      correctIndex: 0,
      explanation:
        'The inscribed angle is always half the central angle sharing the same arc: 70° ÷ 2 = 35°.',
    },
  },
  {
    id: 'exponents',
    title: 'Exponent Base Reduction & Power Laws',
    readingTime: '5 min',
    category: 'Quantitative',
    chapter: 'Numbers & Powers',
    order: 3,
    practiceTopic: 'algebra',
    interactiveLab: 'exponent_rules',
    summary:
      'Rewrite composite bases as prime powers (2, 3, 5) to collapse intimidating exponent fractions into simple arithmetic.',
    contentSections: [
      {
        heading: '1. Normalize to Prime Bases',
        bodyText:
          'Qiyas problems love hiding clean equations inside composite numbers like $4, 8, 9, 16, 27, 81$. Convert every base to its prime building block before comparing exponents.',
        latexFormula: '$$4^x = 2^{2x}, \\quad 8^x = 2^{3x}, \\quad 27^y = 3^{3y}$$',
        keyTakeaway:
          'Memorize powers of 2 up to $2^{10}=1024$ and powers of 3 up to $3^5=243$ to spot reductions instantly.',
      },
      {
        heading: '2. Core Laws & Common Traps',
        bodyText:
          'Multiply like bases by adding exponents; divide by subtracting. Never add bases when you have $2^n + 2^n$: factor it out instead ($2^n + 2^n = 2 \\cdot 2^n = 2^{n+1}$).',
        latexFormula: '$$a^m \\cdot a^n = a^{m+n}, \\quad \\frac{a^m}{a^n} = a^{m-n}, \\quad (a^m)^n = a^{mn}$$',
        keyTakeaway:
          'Double a power of 2? Just bump its exponent by 1. Half of $2^{10}$ is $2^9$, never $1^{10}$ or $2^5$.',
      },
    ],
    workedExamples: [
      {
        prompt: 'Find the value of $\\frac{4^5 \\times 2^3}{8^3}$.',
        shortcut: 'Convert exponents mentally to base 2: $10 + 3 - 9 = 4$, so $2^4 = 16$.',
        steps: [
          'Rewrite $4^5 = (2^2)^5 = 2^{10}$ and $8^3 = (2^3)^3 = 2^9$.',
          'Combine numerator: $2^{10} \\times 2^3 = 2^{13}$.',
          'Divide: $2^{13} / 2^9 = 2^{13-9} = 2^4 = 16$.',
        ],
        answer: '16',
      },
    ],
    interactiveCheck: {
      question: 'Simplify the expression: (2³ × 4²) ÷ 8',
      options: ['8', '16', '32', '64'],
      correctIndex: 1,
      explanation:
        'Rewrite in base 2: (2³ × 2⁴) ÷ 2³ = 2⁷ ÷ 2³ = 2⁴ = 16.',
    },
  },
  {
    id: 'ratios-percent',
    title: 'Ratios, Percent Shifts & Part-to-Whole',
    readingTime: '5 min',
    category: 'Quantitative',
    chapter: 'Ratios & Proportions',
    order: 4,
    practiceTopic: 'ratio_and_proportions',
    summary:
      'Use unit-part scaling and reverse percentage traps to answer word problems without setting up long equations.',
    contentSections: [
      {
        heading: '1. Total Parts Scaling',
        bodyText:
          'When a quantity is split in the ratio $a : b$, add the parts first to find the total number of shares ($a + b$). Divide the whole by $(a + b)$ to get the value of one share.',
        latexFormula: '$$1\\text{ Share} = \\frac{\\text{Total}}{a + b}$$',
        keyTakeaway:
          'Always check whether the prompt gives the TOTAL or just ONE person’s share or the DIFFERENCE between shares.',
      },
      {
        heading: '2. Successive Percentage Change Trap',
        bodyText:
          'Increasing a price by $20\\%$ and then decreasing by $20\\%$ does NOT return to the original price. Start with $100$ to see the net change instantly: $100 \\to 120 \\to 96$ (a $4\\%$ net drop).',
        latexFormula: '$$\\text{Net Drop} = \\frac{p^2}{100}\\%$$',
        keyTakeaway:
          'Pick 100 as your starting value on any percentage problem with no given base number.',
      },
    ],
    workedExamples: [
      {
        prompt: 'A prize of $360$ SAR is divided between Ali and Omar in a $2 : 7$ ratio. How much does Omar receive?',
        shortcut: 'Total parts $= 9$. One part $= 360 / 9 = 40$. Omar gets $7 \\times 40 = 280$.',
        steps: [
          'Sum the ratio parts: $2 + 7 = 9$.',
          'Find one part: $360 \\div 9 = 40$ SAR.',
          'Multiply by Omar’s share: $7 \\times 40 = 280$ SAR.',
        ],
        answer: '280 SAR',
      },
    ],
    interactiveCheck: {
      question:
        'A shirt price rises by 10% and then drops by 10%. Compared to its original price, it is:',
      options: ['The same price', '1% lower', '1% higher', '10% lower'],
      correctIndex: 1,
      explanation:
        'Start with 100: +10% gives 110, then −10% subtracts 11, leaving 99 (1% lower).',
    },
  },
  {
    id: 'analogies',
    title: 'Verbal Analogies: Bridge Sentence Method',
    readingTime: '4 min',
    category: 'Verbal',
    chapter: 'Verbal Analogies',
    order: 1,
    practiceTopic: 'analogy',
    interactiveLab: 'analogy_bridge',
    summary:
      'Build a sharp bridge sentence in the exact direction of the prompt pair to eliminate distractor choices fast.',
    contentSections: [
      {
        heading: '1. Write the Bridge First',
        bodyText:
          'Resist looking at the choices right away. Define the exact relationship between Word A and Word B in one short sentence, then plug each option into that exact sentence.',
        keyTakeaway:
          'A specific sentence ("A is the hand tool used by B") beats a vague label ("related to") every single time.',
      },
      {
        heading: '2. Lock the Direction',
        bodyText:
          'If the prompt moves from Cause → Effect (e.g. Virus : Illness), a reversed choice (Effect → Cause) is always wrong, even if the words feel strongly related.',
        keyTakeaway:
          'Always test direction first - Qiyas regularly puts one reversed mirror pair as a trap.',
      },
    ],
    workedExamples: [
      {
        prompt: 'SCALPEL : SURGEON',
        shortcut: 'Bridge: "A ___ is the precision tool used by a ___." Only Hammer : Carpenter matches both role and direction.',
        steps: [
          'Define relationship: Tool → Professional who uses it.',
          'Check Hospital : Doctor (Workplace → Professional - wrong type).',
          'Check Hammer : Carpenter (Tool → Professional - exact match).',
        ],
        answer: 'Hammer : Carpenter',
      },
    ],
    interactiveCheck: {
      question: 'Identify the analogous pair: SCALPEL : SURGEON',
      options: [
        'Hammer : Carpenter',
        'Hospital : Doctor',
        'Stethoscope : Patient',
        'Medicine : Pharmacist',
      ],
      correctIndex: 0,
      explanation:
        'A scalpel is the primary precision tool used by a surgeon, just as a hammer is the primary tool used by a carpenter.',
    },
  },
];

interface LessonStoreContextType {
  lessons: LessonArticle[];
  completedLessonIds: string[];
  markLessonComplete: (id: string) => void;
  toggleLessonComplete: (id: string) => void;
  addLesson: (lesson: LessonArticle) => void;
  importLessons: (newLessons: LessonArticle[]) => { count: number };
  deleteLesson: (id: string) => void;
  resetLessons: () => void;
}

const LessonStoreContext = createContext<LessonStoreContextType | null>(null);

const STORAGE_KEY = 'alawigat_lessons_v3';
const COMPLETED_KEY = 'alawigat_completed_lessons_v1';

export function LessonStoreProvider({ children }: { children: React.ReactNode }) {
  const [lessons, setLessons] = useState<LessonArticle[]>(() =>
    sortAndDedupeLessons(DEFAULT_LESSON_ARTICLES)
  );
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const savedCompleted = localStorage.getItem(COMPLETED_KEY);
      if (savedCompleted) {
        const parsed = JSON.parse(savedCompleted);
        if (Array.isArray(parsed)) setCompletedLessonIds(parsed);
      }
    } catch {}

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setLessons(sortAndDedupeLessons(parsed));
        }
      }
    } catch (e) {
      console.warn('Failed to hydrate lessons store from localStorage', e);
    }

    // Lessons are served directly from frontend definitions for zero-latency loading.
  }, []);

  const saveLessons = (newLessons: LessonArticle[]) => {
    const cleaned = sortAndDedupeLessons(newLessons);
    setLessons(cleaned);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
    } catch (e) {
      console.error('Failed to save lessons to localStorage', e);
    }
  };

  const markLessonComplete = useCallback((id: string) => {
    setCompletedLessonIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        localStorage.setItem(COMPLETED_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const toggleLessonComplete = useCallback((id: string) => {
    setCompletedLessonIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem(COMPLETED_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const addLesson = (lesson: LessonArticle) => {
    saveLessons([...lessons.filter((l) => l.id !== lesson.id), lesson]);
  };

  const importLessons = (newLessons: LessonArticle[]) => {
    if (!Array.isArray(newLessons) || newLessons.length === 0) return { count: 0 };
    const before = new Set(lessons.map((l) => l.id));
    const merged = sortAndDedupeLessons([...lessons, ...newLessons]);
    saveLessons(merged);
    const added = merged.filter((l) => !before.has(l.id)).length;
    return { count: added || newLessons.length };
  };

  const deleteLesson = (id: string) => {
    saveLessons(lessons.filter((l) => l.id !== id));
  };

  const resetLessons = () => {
    saveLessons(DEFAULT_LESSON_ARTICLES);
  };

  return (
    <LessonStoreContext.Provider
      value={{
        lessons,
        completedLessonIds,
        markLessonComplete,
        toggleLessonComplete,
        addLesson,
        importLessons,
        deleteLesson,
        resetLessons,
      }}
    >
      {children}
    </LessonStoreContext.Provider>
  );
}

export function useLessonStore() {
  const context = useContext(LessonStoreContext);
  if (!context) {
    throw new Error('useLessonStore must be used within a LessonStoreProvider');
  }
  return context;
}
