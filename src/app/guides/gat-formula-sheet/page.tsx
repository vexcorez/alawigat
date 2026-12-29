import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ChevronLeft } from 'lucide-react';
import { TurtleMascot } from '@/components/ui/OwlLogo';
import { BrutalButton } from '@/components/ui/BrutalPrimitives';
import MathText from '@/components/math/MathText';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'English GAT Formula Sheet & Math Laws (Free)',
  description:
    'Complete free Saudi Qiyas GAT (Qudurat) formula sheet: divisibility, powers, algebra identities, percentages, geometry, circles, clocks, averages, combinations, plus verbal trap rules.',
  alternates: {
    canonical: '/guides/gat-formula-sheet',
  },
  openGraph: {
    type: 'article',
    url: `${SITE_URL}/guides/gat-formula-sheet`,
    title: 'Free English GAT Formula Sheet & Math Laws - AlawiGAT',
    description:
      'Every essential formula and Verbal rule needed for 95+ on the Saudi Qiyas GAT, free on one printable page.',
    images: [{ url: '/turtle-logo.png', width: 512, height: 512, alt: 'AlawiGAT' }],
  },
};

const QUANT_GROUPS = [
  {
    title: '1. Foundations & Number Sense',
    href: '/guides/quant-ch1-foundations',
    items: [
      { label: 'Divisible by 3 or 9', expr: '\\text{Sum of digits is divisible by } 3 \\text{ or } 9' },
      { label: 'Divisible by 11', expr: '(\\text{odd-pos digits}) - (\\text{even-pos digits}) \\equiv 0 \\pmod{11}' },
      { label: 'Units-Digit Cycle', expr: 'r = n \\bmod 4 \\quad (\\text{if } r=0, \\text{ use } 4)' },
      { label: 'Fraction Benchmarks', expr: '\\frac{1}{8}=0.125,\\; \\frac{3}{8}=0.375,\\; \\frac{5}{8}=0.625,\\; \\frac{1}{6}\\approx 0.167' },
    ],
  },
  {
    title: '2. Algebra, Exponents & Sequences',
    href: '/guides/quant-ch2-algebra',
    items: [
      { label: 'Difference of Squares', expr: 'a^2 - b^2 = (a - b)(a + b)' },
      { label: 'Square of Sum / Diff', expr: '(a \\pm b)^2 = a^2 \\pm 2ab + b^2' },
      { label: 'Reciprocal Square Trick', expr: 'x + \\frac{1}{x} = k \\implies x^2 + \\frac{1}{x^2} = k^2 - 2' },
      { label: 'Gauss Sum & Term Count', expr: 'S_n = \\frac{n(\\text{First} + \\text{Last})}{2}, \\quad n = \\text{Last} - \\text{First} + 1' },
    ],
  },
  {
    title: '3. Ratios, Proportions & Percentages',
    href: '/guides/quant-ch3-ratios',
    items: [
      { label: 'Direct vs. Inverse', expr: '\\text{Direct: } \\frac{x_1}{y_1} = \\frac{x_2}{y_2} \\qquad \\text{Inverse: } x_1 y_1 = x_2 y_2' },
      { label: 'Percent Change', expr: '\\%\\text{ Change} = \\frac{\\text{New} - \\text{Old}}{\\text{Old}} \\times 100' },
      { label: 'Reverse Discount', expr: '\\text{Original} = \\frac{\\text{Final Price}}{1 \\pm \\frac{p}{100}}' },
      { label: 'Successive Change', expr: '\\text{Net }\\% = a + b + \\frac{ab}{100}' },
    ],
  },
  {
    title: '4. Geometry & 3D Solids',
    href: '/guides/quant-ch4-geometry',
    items: [
      { label: 'Polygon Angles', expr: '\\text{Interior Sum} = (n-2)\\cdot 180^\\circ, \\quad \\text{Regular Ext.} = \\frac{360^\\circ}{n}' },
      { label: 'Special Right Triangles', expr: '45\\text{-}45\\text{-}90: x:x:x\\sqrt{2} \\qquad 30\\text{-}60\\text{-}90: x:x\\sqrt{3}:2x' },
      { label: 'Equilateral & Rhombus', expr: 'A_{\\text{eq}} = \\frac{s^2\\sqrt{3}}{4}, \\qquad A_{\\text{rhombus}} = \\frac{d_1 d_2}{2}' },
      { label: 'Circles & Cylinders', expr: 'C = 2\\pi r, \\quad A = \\pi r^2, \\quad V_{\\text{cyl}} = \\pi r^2 h' },
    ],
  },
  {
    title: '5. Word Problems, Clocks & Queues',
    href: '/guides/quant-ch5-applications',
    items: [
      { label: 'Average Speed (Equal Dist.)', expr: 's_{\\text{avg}} = \\frac{2 s_1 s_2}{s_1 + s_2}' },
      { label: 'Combined Work / Pipes', expr: 'T = \\frac{A \\cdot B}{A + B} \\qquad (\\text{Drain: } \\frac{A \\cdot B}{B - A})' },
      { label: 'Clock Hand Angle', expr: '\\theta = |30H - 5.5M| \\quad (\\text{if } >180^\\circ, \\text{ take } 360^\\circ - \\theta)' },
      { label: 'Queue Lineup Total', expr: '\\text{Total} = \\text{front} + \\text{back} - 1' },
    ],
  },
  {
    title: '6. Statistics & Probability',
    href: '/guides/quant-ch6-stats-compare',
    items: [
      { label: 'Mean & Shift Shortcut', expr: '\\text{Sum} = \\text{Mean} \\times n, \\qquad \\Delta\\text{Mean} = \\frac{\\text{Total Change}}{n}' },
      { label: 'Permutations (Order Matters)', expr: 'nP_r = \\frac{n!}{(n-r)!}' },
      { label: 'Combinations (No Order)', expr: 'nC_r = \\frac{n!}{r!(n-r)!}' },
      { label: 'Probability & Complement', expr: 'P(E) = \\frac{\\text{Favorable}}{\\text{Total}}, \\qquad P(\\text{not } E) = 1 - P(E)' },
    ],
  },
];

const VERBAL_RULES = [
  {
    title: 'Verbal Analogies',
    href: '/guides/verbal-ch1-analogies',
    rule: 'Write one exact bridge sentence connecting Word A to Word B. Lock the direction (never pick reversed pairs) and match part of speech.',
  },
  {
    title: 'Reading Comprehension',
    href: '/guides/verbal-ch2-reading',
    rule: 'Read first and last sentences for main ideas. Eliminate extreme words (always, never, only), out-of-scope claims, reversed cause, and half-true choices.',
  },
  {
    title: 'Sentence Completion',
    href: '/guides/verbal-ch3-completion',
    rule: 'Mark signal words first: contrast (but, although, despite) flips polarity (+ / -), while cause-effect (because, therefore) keeps logic aligned. Solve the easier blank first.',
  },
  {
    title: 'Contextual Error',
    href: '/guides/verbal-ch4-error',
    rule: 'Split sentences at connectors and run the Antonym Swap test. Watch lookalike traps like components vs. compounds, remind vs. remember, and beside vs. between.',
  },
];

export default function FormulaSheetPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Free English GAT Formula Sheet & Math Laws',
    description:
      'Complete reference sheet of all Quantitative formulas and Verbal strategies tested on the Saudi Qiyas GAT (Qudurat).',
    author: { '@type': 'Person', name: 'Ali Abu Harrah', url: 'https://github.com/vexcorez' },
    publisher: { '@type': 'Organization', name: 'AlawiGAT', url: SITE_URL },
    isAccessibleForFree: true,
    mainEntityOfPage: `${SITE_URL}/guides/gat-formula-sheet`,
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] nb-grid text-[var(--text-primary)] font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="h-16 border-b-2 border-[var(--ink-border)] bg-[var(--bg-primary)] sticky top-0 z-40 px-4 sm:px-8 flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2 shrink-0" aria-label="AlawiGAT Home">
          <TurtleMascot variant="logo" className="w-11 h-11" />
        </Link>
        <nav className="hidden md:flex items-center gap-6 font-mono text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
          <Link href="/guides" className="hover:text-[var(--text-primary)]">All Guides</Link>
          <Link href="/guides/best-free-gat-study-guide" className="hover:text-[var(--text-primary)]">Study Plan</Link>
        </nav>
        <BrutalButton href="/login?mode=signup" variant="split">
          Practice Free
        </BrutalButton>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-10">
        <Link
          href="/guides"
          className="inline-flex items-center gap-1.5 font-mono text-xs font-black uppercase text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to All GAT Guides</span>
        </Link>

        <header className="space-y-3 max-w-3xl">
          <span className="nb-sticker">FREE CHEAT SHEET // ALAWIGAT</span>
          <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight leading-tight">
            English GAT Formula Sheet &amp; Math Laws
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-muted)] font-medium leading-relaxed">
            Every core formula tested on the Saudi Qiyas General Aptitude Test (Qudurat) plus quick Verbal elimination rules. Bookmark this page or open any chapter guide to see full worked examples.
          </p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {QUANT_GROUPS.map((group) => (
            <div key={group.title} className="nb-card rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b-2 border-[var(--ink-border)] pb-3">
                <h2 className="text-base sm:text-lg font-black uppercase tracking-tight">
                  {group.title}
                </h2>
                <Link
                  href={group.href}
                  className="font-mono text-[10px] font-black uppercase text-[var(--accent-strong)] hover:underline shrink-0"
                >
                  Guide &rarr;
                </Link>
              </div>
              <div className="space-y-3">
                {group.items.map((item) => (
                  <div
                    key={item.label}
                    className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--panel-subtle)] space-y-1 overflow-x-auto"
                  >
                    <div className="font-mono text-[10px] font-black uppercase text-[var(--text-muted)]">
                      {item.label}
                    </div>
                    <div className="text-sm font-bold text-[var(--text-primary)]">
                      <MathText text={`$${item.expr}$`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-black uppercase tracking-tight">
            Verbal Reasoning Cheat Sheet
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {VERBAL_RULES.map((vr) => (
              <div key={vr.title} className="nb-card rounded-2xl p-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-black uppercase text-base">{vr.title}</h3>
                  <Link
                    href={vr.href}
                    className="font-mono text-[10px] font-black uppercase text-[var(--accent-strong)] hover:underline"
                  >
                    Guide &rarr;
                  </Link>
                </div>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] font-medium leading-relaxed">
                  {vr.rule}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="nb-card-accent rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight">
              Drill These Formulas on 1,636 Real Questions
            </h2>
            <p className="text-sm text-[var(--text-muted)] font-medium">
              AlawiGAT is 0 SAR forever with adaptive diagnostics, weakness drills, and 11Q + 13V mocks.
            </p>
          </div>
          <BrutalButton href="/login?mode=signup" variant="stacked">
            <span>Start Free</span>
            <ArrowRight className="w-4 h-4" />
          </BrutalButton>
        </section>
      </main>
    </div>
  );
}
