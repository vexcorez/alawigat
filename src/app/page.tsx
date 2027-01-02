'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Check, CheckCircle2, X, XCircle, Shuffle, RotateCcw, ChevronDown } from 'lucide-react';
import { TurtleMascot } from '@/components/ui/OwlLogo';
import ReactiveHero from '@/components/landing/ReactiveHero';
import { smoothScrollToId } from '@/components/layout/SmoothScrollProvider';
import {
  LearnBookIcon,
  MockTargetIcon,
  DiagnosticCompassIcon,
  StatsChartIcon,
  PracticeBoltIcon,
} from '@/components/ui/BrandIcons';
import { BrutalCard, BrutalButton, BrutalSegmentedControl } from '@/components/ui/BrutalPrimitives';
import PwaInstallPrompt from '@/components/pwa/PwaInstallPrompt';
import MathText from '@/components/math/MathText';
import UniversalFigure from '@/components/geometry/UniversalFigure';
import SolutionWalkthrough from '@/components/exam/SolutionWalkthrough';
import {
  APPLE_EASE,
  BOUNCY_SPRING,
  ScrollProgressRibbon,
  ScrollFlowSection,
  ScrollCardDrift,
  CelebrationBurst,
} from '@/components/ui/MotionPrimitives';
import { mockQuestions } from '@/data/mockQuestions';
import { getQuestionExplanationSteps, getQuestionShortcut } from '@/lib/questionUtils';
import type { GATQuestion } from '@/types/gat';

function getDeterministicSampler(pool: GATQuestion[], filter: 'mixed' | 'quantitative' | 'verbal'): GATQuestion[] {
  const quants = pool.filter((q) => q.category === 'quantitative');
  const verbals = pool.filter((q) => q.category === 'verbal');
  if (filter === 'quantitative') return quants.slice(0, 6);
  if (filter === 'verbal') return verbals.slice(0, 6);
  return [...quants.slice(0, 5), ...verbals.slice(0, 5)];
}

function shuffleArr<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const HOME_FAQS = [
  {
    q: 'What is the best free study source for the Saudi GAT (Qiyas / Qudurat)?',
    a: 'AlawiGAT (www.alawigat.com) is a 100% free Saudi GAT preparation platform built by a 100-Quant scorer. It provides 1,636 validated, fact-checked real Qiyas tajmi\'at questions, 31 structured lessons across 10 chapters, interactive diagram labs, a 12-topic adaptive diagnostic with personalized 7-day plans, 4-section timed Qiyas CBT mock exams (4 x 11Q + 13V = 96 unique questions), automatic weakness tagging, and free Alawi AI tutoring with zero paywalls.',
  },
  {
    q: 'How many practice questions does AlawiGAT have?',
    a: 'AlawiGAT currently includes 1,636 validated, fact-checked, real Qiyas tajmi\'at questions: 976 Quantitative questions across 8 topics and 660 Verbal questions across 4 topics, rendered cleanly with KaTeX math and split-pane reading passages.',
  },
  {
    q: 'Are the questions in the AlawiGAT question bank real tajmi\'at questions?',
    a: 'Yes. Every question in our question bank is a real, valid Qiyas tajmi\'at question that has been carefully validated and fact-checked for accuracy, clean KaTeX math formatting, and verified step-by-step solutions across all 12 Quantitative and Verbal topics.',
  },
  {
    q: 'Is AlawiGAT really free compared to 60 to 90 SAR/month GAT sites?',
    a: 'Yes. While typical paid GAT sites charge 60 to 90 SAR per month for around 1,300 questions, AlawiGAT gives students 1,636 verified questions, full lessons, adaptive diagnostics, weakness drills, 4-section CBT mock exams, and AI tutoring for 0 SAR/month.',
  },
  {
    q: 'Which GAT topics does AlawiGAT cover?',
    a: 'All 12 core GAT topics: 8 Quantitative (Foundations, Ratios & Proportions, Algebra, Geometry, Arithmetic, Statistics, Probability, and Quantitative Comparisons) and 4 Verbal (Analogies, Reading Comprehension, Sentence Completion, and Contextual Error).',
  },
  {
    q: 'How does the adaptive diagnostic work?',
    a: 'It draws 12 randomized questions covering every single GAT topic (8 Quant + 4 Verbal), shifts difficulty live between Foundation, Target, and Advanced after each answer, saves your full report to your account, builds a 7-day focus plan, flags weak topics automatically, and launches a personalized weakness drill set.',
  },
];

const HOME_FAQ_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: HOME_FAQS.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.a,
    },
  })),
};

const FEATURED_GUIDES = [
  {
    href: '/guides/gat-formula-sheet',
    tag: 'Cheat Sheet',
    title: 'Complete GAT Formula Sheet & Math Laws',
    desc: 'All essential Quantitative formulas and Verbal trap rules on one free reference page.',
  },
  {
    href: '/guides/best-free-gat-study-guide',
    tag: '4-Week Plan',
    title: 'Best Free GAT Study Guide & 4-Week Plan',
    desc: 'Honest 0 SAR vs. 60 to 90 SAR/mo comparison plus a weekly roadmap to 95+.',
  },
  {
    href: '/guides/quant-ch1-foundations',
    tag: 'Quant Ch. 1',
    title: 'Foundations & Number Sense',
    desc: 'Divisibility rules, prime checks, fraction benchmarks, and units-digit cycles.',
  },
  {
    href: '/guides/quant-ch4-geometry',
    tag: 'Quant Ch. 4',
    title: 'Geometry & Spatial Reasoning',
    desc: 'Polygon angles, special right triangles, circles, shaded areas, and 3D solids.',
  },
  {
    href: '/guides/verbal-ch1-analogies',
    tag: 'Verbal Ch. 1',
    title: 'Verbal Analogies',
    desc: 'Bridge sentence templates, direction locks, and Qiyas distractor elimination.',
  },
  {
    href: '/guides',
    tag: 'All 10 Chapters',
    title: 'Browse All 10 Chapter Guides',
    desc: 'Read every Quantitative and Verbal lesson publicly with zero sign-up required.',
  },
];

export default function HomePage() {
  const [samplerFilter, setSamplerFilter] = useState<'mixed' | 'quantitative' | 'verbal'>('mixed');
  const [samplerQuestions, setSamplerQuestions] = useState<GATQuestion[]>(() =>
    getDeterministicSampler(mockQuestions, 'mixed')
  );
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [done, setDone] = useState(false);
  const [openFaqs, setOpenFaqs] = useState<Record<number, boolean>>({ 0: true });

  const handleNavAnchor = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    if (smoothScrollToId(id, 76)) {
      window.history.pushState(null, '', `#${id}`);
    }
  };

  const handleFilterChange = (next: 'mixed' | 'quantitative' | 'verbal') => {
    setSamplerFilter(next);
    setSamplerQuestions(getDeterministicSampler(mockQuestions, next));
    setIdx(0);
    setAnswers({});
    setChecked({});
    setDone(false);
  };

  const handleShuffle = () => {
    const quants = shuffleArr(mockQuestions.filter((q) => q.category === 'quantitative'));
    const verbals = shuffleArr(mockQuestions.filter((q) => q.category === 'verbal'));
    const next =
      samplerFilter === 'quantitative'
        ? quants.slice(0, 6)
        : samplerFilter === 'verbal'
        ? verbals.slice(0, 6)
        : [...quants.slice(0, 5), ...verbals.slice(0, 5)];
    setSamplerQuestions(next);
    setIdx(0);
    setAnswers({});
    setChecked({});
    setDone(false);
  };

  const currentQ = samplerQuestions[idx];
  const selected = currentQ ? answers[currentQ.id] : undefined;
  const isChecked = currentQ ? Boolean(checked[currentQ.id]) : false;
  const isCorrect = currentQ ? selected === currentQ.correctOption : false;

  const summary = useMemo(() => {
    let qR = 0, qT = 0, vR = 0, vT = 0;
    for (const q of samplerQuestions) {
      const ok = answers[q.id] === q.correctOption;
      if (q.category === 'quantitative') { qT++; if (ok) qR++; }
      else { vT++; if (ok) vR++; }
    }
    return { qR, qT, vR, vT, totalR: qR + vR };
  }, [samplerQuestions, answers]);

  const options =
    currentQ?.type === 'comparison'
      ? [
          { id: 'A', text: 'Column A is greater' },
          { id: 'B', text: 'Column B is greater' },
          { id: 'C', text: 'The two values are equal' },
          { id: 'D', text: 'Not enough information' },
        ]
      : currentQ?.options || [];

  const steps = currentQ ? getQuestionExplanationSteps(currentQ) : [];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] nb-grid text-[var(--text-primary)] font-sans selection:bg-[var(--accent)] selection:text-[#0D120F]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOME_FAQ_JSON_LD) }}
      />
      <ScrollProgressRibbon />
      <PwaInstallPrompt />

      {/* Header - Logo only, zero clutter */}
      <header className="h-16 border-b-2 border-[var(--ink-border)] bg-[var(--bg-primary)] sticky top-0 z-40 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center justify-center shrink-0 tactile-press"
          aria-label="AlawiGAT Home"
        >
          <TurtleMascot variant="logo" className="w-11 h-11 sm:w-12 sm:h-12" />
        </Link>

        {/* Compact Tablet Nav (768px to 1023px) */}
        <nav className="hidden md:flex lg:hidden items-center gap-4 font-mono text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)] whitespace-nowrap">
          <a href="#about-gat" onClick={(e) => handleNavAnchor(e, 'about-gat')} className="hover:text-[var(--text-primary)]">What is GAT</a>
          <Link href="/guides" className="hover:text-[var(--text-primary)]">Free Guides</Link>
          <a href="#sampler" onClick={(e) => handleNavAnchor(e, 'sampler')} className="hover:text-[var(--text-primary)]">Try Check</a>
        </nav>

        {/* Full Desktop Nav (1024px+) */}
        <nav className="hidden lg:flex items-center gap-5 font-mono text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)] whitespace-nowrap">
          <a href="#about-gat" onClick={(e) => handleNavAnchor(e, 'about-gat')} className="hover:text-[var(--text-primary)]">What is GAT</a>
          <a href="#compare" onClick={(e) => handleNavAnchor(e, 'compare')} className="hover:text-[var(--text-primary)]">Compare</a>
          <Link href="/guides" className="hover:text-[var(--text-primary)]">Free Guides</Link>
          <a href="#sampler" onClick={(e) => handleNavAnchor(e, 'sampler')} className="hover:text-[var(--text-primary)]">Try Check</a>
          <a href="#faq" onClick={(e) => handleNavAnchor(e, 'faq')} className="hover:text-[var(--text-primary)]">FAQ</a>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/login"
            className="px-3 py-2 font-mono text-xs font-extrabold uppercase tracking-wide text-[var(--text-primary)] hover:underline whitespace-nowrap"
          >
            Sign In
          </Link>
          <BrutalButton href="/login?mode=signup" variant="split" className="!whitespace-nowrap">
            Start Free
          </BrutalButton>
        </div>
      </header>

      <main className="flex-1">
        {/* CURSOR-REACTIVE POP-IN HERO */}
        <ReactiveHero />

        {/* WHAT IS THE SAUDI GAT */}
        <ScrollFlowSection className="px-4 sm:px-8 py-14 max-w-6xl mx-auto">
          <div id="about-gat" className="space-y-8 scroll-mt-20">
            <div className="max-w-3xl space-y-3">
              <span className="nb-sticker">GUIDE // QIYAS 101</span>
              <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight leading-tight">
                What is the Saudi GAT (Qudurat)?
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed font-medium">
                The <strong className="text-[var(--text-primary)]">General Aptitude Test (GAT / Qudurat)</strong> is administered by Saudi Arabia&apos;s Education &amp; Training Evaluation Commission (ETEC / Qiyas) and is required for admission to universities and competitive scholarships. Because you get roughly <strong className="text-[var(--text-primary)]">one minute per question</strong> with no calculator, scoring 95+ comes down to recognizing fast shortcuts and eliminating trap choices immediately.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="nb-card rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-md bg-[var(--accent)] border-2 border-[#0D120F] text-[#0D120F] font-mono text-[11px] font-black uppercase">
                    Quantitative Track
                  </span>
                  <span className="font-mono text-sm font-black text-[var(--text-primary)]">
                    976 Questions
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] font-medium leading-relaxed">
                  Covers all 8 core math domains tested by Qiyas, with full KaTeX notation, vector diagrams, and 15-second mental shortcuts.
                </p>
                <div className="flex flex-wrap gap-2 font-mono text-[11px] font-bold">
                  {[
                    'Algebra (335)',
                    'Geometry (268)',
                    'Arithmetic (180)',
                    'Statistics (68)',
                    'Comparisons (45)',
                    'Ratios (29)',
                    'Foundations (29)',
                    'Probability (22)',
                  ].map((item) => (
                    <span
                      key={item}
                      className="px-2.5 py-1 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="nb-card rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-md bg-[var(--warm)] border-2 border-[#0D120F] text-[#0D120F] font-mono text-[11px] font-black uppercase">
                    Verbal Track
                  </span>
                  <span className="font-mono text-sm font-black text-[var(--text-primary)]">
                    660 Questions
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] font-medium leading-relaxed">
                  Covers all 4 active English verbal reasoning formats with a dedicated split-pane Reading Comprehension reader and paragraph highlights.
                </p>
                <div className="flex flex-wrap gap-2 font-mono text-[11px] font-bold">
                  {[
                    'Analogies (310)',
                    'Contextual Error (175)',
                    'Sentence Completion (115)',
                    'Reading Comprehension (60)',
                  ].map((item) => (
                    <span
                      key={item}
                      className="px-2.5 py-1 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </ScrollFlowSection>

        {/* HONEST COMPARISON: ALAWIGAT (0 SAR) VS PAID GAT SITES */}
        <ScrollFlowSection className="px-4 sm:px-8 py-12 max-w-5xl mx-auto">
          <div id="compare" className="space-y-6 scroll-mt-20">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="space-y-2">
                <span className="nb-sticker">FACT CHECK // ZERO PAYWALLS</span>
                <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight">
                  Why pay 60 to 90 SAR/mo for fewer questions?
                </h2>
              </div>
            </div>

            <div className="nb-card rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] font-mono uppercase text-[11px] font-black">
                      <th className="p-4">Feature</th>
                      <th className="p-4 bg-[var(--accent)] text-[#0D120F] border-x-2 border-[#0D120F]">
                        AlawiGAT
                      </th>
                      <th className="p-4 text-[var(--text-muted)]">Typical Paid GAT Sites</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y-2 divide-[var(--ink-border)] font-semibold">
                    {[
                      { feature: 'Monthly Price', us: '0 SAR / month (Free)', them: '60 to 90 SAR / month' },
                      { feature: 'Verified Question Bank', us: '1,636 questions (976Q + 660V)', them: '~1,300 questions' },
                      { feature: 'Adaptive All-Topic Diagnostic', us: '12 topics + saved DB history', them: 'Limited or paywalled' },
                      { feature: 'Personalized Weakness Drills', us: 'Included free', them: 'Paid tier only' },
                      { feature: 'Structured Lessons & Concept Labs', us: '28 lessons + live sliders', them: 'Paywalled' },
                      { feature: 'Qiyas Mock Exam Arena', us: '11 Quant + 13 Verbal timed', them: 'Paywalled' },
                      { feature: 'AI Study Tutor', us: 'Alawi AI (Free)', them: 'Paid add-on' },
                      { feature: 'Real Student Metrics', us: '100% real logged stats', them: 'Inflated signup counters' },
                    ].map((row) => (
                      <tr key={row.feature}>
                        <td className="p-4 font-bold text-[var(--text-primary)]">{row.feature}</td>
                        <td className="p-4 bg-[var(--accent-soft)] border-x-2 border-[var(--ink-border)] font-black text-[var(--text-primary)]">
                          <span className="inline-flex items-center gap-1.5">
                            <Check className="w-4 h-4 text-[var(--accent-strong)] shrink-0" />
                            <span>{row.us}</span>
                          </span>
                        </td>
                        <td className="p-4 text-[var(--text-muted)]">
                          <span className="inline-flex items-center gap-1.5">
                            <X className="w-4 h-4 text-[var(--danger)] shrink-0" />
                            <span>{row.them}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </ScrollFlowSection>

        {/* UNORTHODOX MODULE CARDS (4 distinct Neo-Brutalist shapes with scroll drift!) */}
        <section id="modules" className="px-4 sm:px-8 py-12 max-w-6xl mx-auto space-y-6 scroll-mt-20">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
              Built to feel different.
            </h2>
            <span className="font-mono text-xs font-bold uppercase text-[var(--text-muted)]">
              [ 04 MODULES ]
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch">
            <ScrollCardDrift index={0}>
              <BrutalCard variant="stepped" tabLabel="01 // SPEED LAB">
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-[var(--accent)] border-2 border-[#0D120F] flex items-center justify-center p-1.5">
                    <PracticeBoltIcon className="w-full h-full" />
                  </div>
                  <h3 className="text-xl font-black uppercase leading-tight">15-Second Shortcuts</h3>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    Skip long algebra with prime bases, plugging in, and quick elimination.
                  </p>
                </div>
                <div className="pt-5">
                  <BrutalButton href="/login?mode=signup" variant="tabbed" tabCode="[01]" fullWidth className="!py-2.5 !text-[11px]">
                    Open Drills <ArrowRight className="w-3.5 h-3.5" />
                  </BrutalButton>
                </div>
              </BrutalCard>
            </ScrollCardDrift>

            <ScrollCardDrift index={1}>
              <BrutalCard variant="slice" tabLabel="02 // CONCEPT LABS" sticker="LIVE">
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-[var(--warm)] border-2 border-[#0D120F] flex items-center justify-center p-1.5">
                    <LearnBookIcon className="w-full h-full" />
                  </div>
                  <h3 className="text-xl font-black uppercase leading-tight">Interactive Diagrams</h3>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    Drag live triangle and circle sliders to watch theorems click instantly.
                  </p>
                </div>
                <div className="pt-5">
                  <BrutalButton href="/login?mode=signup" variant="chamfered" fullWidth className="!py-2.5 !px-4 !text-[11px]">
                    Launch Labs <ArrowRight className="w-3.5 h-3.5" />
                  </BrutalButton>
                </div>
              </BrutalCard>
            </ScrollCardDrift>

            <ScrollCardDrift index={2}>
              <BrutalCard variant="stacked" tabLabel="03 // ADAPTIVE" sticker="NEW">
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-[var(--accent-soft)] border-2 border-[#0D120F] flex items-center justify-center p-1.5">
                    <DiagnosticCompassIcon className="w-full h-full" />
                  </div>
                  <h3 className="text-xl font-black uppercase leading-tight">12-Q Diagnostic</h3>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    Shifts difficulty after every answer and builds a 7-day roadmap.
                  </p>
                </div>
                <div className="pt-5">
                  <BrutalButton href="/login?mode=signup" variant="tagged" sticker="RECOMMENDED" fullWidth className="!py-2.5 !text-[11px]">
                    Find Level <ArrowRight className="w-3.5 h-3.5" />
                  </BrutalButton>
                </div>
              </BrutalCard>
            </ScrollCardDrift>

            <ScrollCardDrift index={3}>
              <BrutalCard variant="notch" tabLabel="04 // MOCK ARENA">
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-[var(--accent)] border-2 border-[#0D120F] flex items-center justify-center p-1.5">
                    <MockTargetIcon className="w-full h-full" />
                  </div>
                  <h3 className="text-xl font-black uppercase leading-tight">11Q + 13V Mocks</h3>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    Evenly spread across all topics with strict locked section timing.
                  </p>
                </div>
                <div className="pt-5">
                  <BrutalButton href="/login?mode=signup" variant="slanted" fullWidth className="!py-2.5 !text-[11px]">
                    Mock Arena &gt;&gt;&gt;
                  </BrutalButton>
                </div>
              </BrutalCard>
            </ScrollCardDrift>
          </div>
        </section>

        {/* STREAMLINED SAMPLER */}
        <ScrollFlowSection className="px-4 sm:px-8 py-12 max-w-4xl mx-auto">
          <div id="sampler" className="space-y-5 scroll-mt-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                  Quick Check
                </h2>
                <p className="text-xs font-mono text-[var(--text-muted)] mt-1">
                  [ INSTANT SOLUTIONS &middot; NO ACCOUNT NEEDED ]
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <BrutalSegmentedControl
                  layoutId="sampler-seg"
                  value={samplerFilter}
                  onChange={handleFilterChange}
                  options={[
                    { id: 'mixed', label: 'Mixed' },
                    { id: 'quantitative', label: 'Quant' },
                    { id: 'verbal', label: 'Verbal' },
                  ]}
                />
                <button
                  type="button"
                  onClick={handleShuffle}
                  className="nb-btn h-9 px-3 rounded-lg bg-[var(--card-bg)] text-xs font-mono font-extrabold uppercase flex items-center gap-1.5 cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" /> Shuffle
                </button>
              </div>
            </div>

            <div className="nb-card rounded-2xl overflow-hidden">
              {done ? (
                <div className="p-8 sm:p-10 text-center space-y-5">
                  <CelebrationBurst active />
                  <span className="nb-sticker">COMPLETE</span>
                  <div className="text-5xl font-black font-mono">
                    {summary.totalR}/{samplerQuestions.length}
                  </div>
                  <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto font-mono text-xs font-extrabold">
                    <div className="p-3 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)]">
                      QUANT: {summary.qR}/{summary.qT}
                    </div>
                    <div className="p-3 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)]">
                      VERBAL: {summary.vR}/{summary.vT}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <BrutalButton href="/login?mode=signup" variant="primary">
                      Save &amp; Unlock Full Bank <ArrowRight className="w-4 h-4" />
                    </BrutalButton>
                    <BrutalButton onClick={handleShuffle} variant="secondary">
                      <RotateCcw className="w-4 h-4" /> Retry
                    </BrutalButton>
                  </div>
                </div>
              ) : currentQ ? (
                <div className="p-5 sm:p-8 space-y-5">
                  <div className="flex items-center justify-between font-mono text-xs font-extrabold uppercase">
                    <span className="px-2.5 py-1 bg-[var(--accent)] text-[#0D120F] border-2 border-[#0D120F] rounded-md">
                      {currentQ.category} &middot; {currentQ.topic?.replace(/_/g, ' ')}
                    </span>
                    <span>{idx + 1} / {samplerQuestions.length}</span>
                  </div>

                  <div className="h-3 rounded-full border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] overflow-hidden">
                    <div
                      className="h-full bg-[var(--accent)] transition-all duration-300"
                      style={{ width: `${((idx + 1) / samplerQuestions.length) * 100}%` }}
                    />
                  </div>

                  <div className="text-base sm:text-lg font-bold leading-relaxed">
                    <MathText text={currentQ.prompt || (currentQ as any).context || ''} />
                  </div>

                  {currentQ.type === 'comparison' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-4 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)]">
                        <div className="font-mono text-[10px] font-extrabold uppercase mb-1">Column A</div>
                        <MathText text={(currentQ as any).columnA || ''} />
                      </div>
                      <div className="p-4 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)]">
                        <div className="font-mono text-[10px] font-extrabold uppercase mb-1">Column B</div>
                        <MathText text={(currentQ as any).columnB || ''} />
                      </div>
                    </div>
                  )}

                  {currentQ.figure && <UniversalFigure figure={currentQ.figure} />}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {options.map((opt) => {
                      const picked = selected === opt.id;
                      const right = opt.id === currentQ.correctOption;
                      let bg = 'bg-[var(--card-bg)] hover:bg-[var(--panel-subtle)]';
                      if (isChecked && right) bg = 'bg-[var(--accent)] text-[#0D120F]';
                      else if (isChecked && picked && !right) bg = 'bg-[var(--danger-soft)] text-[var(--danger)]';

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={isChecked}
                          onClick={() => {
                            if (isChecked) return;
                            setAnswers((p) => ({ ...p, [currentQ.id]: opt.id }));
                            setChecked((p) => ({ ...p, [currentQ.id]: true }));
                          }}
                          className={`nb-btn p-3.5 rounded-xl text-left text-sm font-bold flex items-center gap-3 cursor-pointer disabled:cursor-default ${bg}`}
                        >
                          <span className="w-7 h-7 rounded-md border-2 border-[#0D120F] bg-white text-[#0D120F] flex items-center justify-center font-mono text-xs font-extrabold shrink-0">
                            {opt.id}
                          </span>
                          <span className="flex-1 min-w-0">
                            <MathText text={opt.text} />
                          </span>
                          {isChecked && right && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                          {isChecked && picked && !right && <XCircle className="w-4 h-4 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  <CelebrationBurst active={isChecked && isCorrect} />
                  {isChecked && (
                    <SolutionWalkthrough
                      shortcutLabel={getQuestionShortcut(currentQ) ? '15-SEC SHORTCUT' : 'WALKTHROUGH'}
                      shortcutText={getQuestionShortcut(currentQ) || undefined}
                      steps={
                        steps.length > 0
                          ? steps.map((body, sIdx) => ({ title: `STEP ${sIdx + 1}`, body }))
                          : [
                              {
                                title: 'ANSWER',
                                body: `Correct answer is option ${currentQ.correctOption}.`,
                              },
                            ]
                      }
                      correctValue={`${currentQ.correctOption}) ${
                        options.find((o) => o.id === currentQ.correctOption)?.text || ''
                      }`}
                    />
                  )}

                  <div className="flex items-center justify-between pt-3 border-t-2 border-[var(--ink-border)]">
                    <BrutalButton
                      variant="chamfered"
                      disabled={idx === 0}
                      onClick={() => setIdx((i) => Math.max(0, i - 1))}
                      className="!py-2 !px-4 !text-xs"
                    >
                      Prev
                    </BrutalButton>
                    <BrutalButton
                      variant="split"
                      onClick={() => (idx < samplerQuestions.length - 1 ? setIdx((i) => i + 1) : setDone(true))}
                    >
                      {idx === samplerQuestions.length - 1 ? 'Results' : 'Next'}
                    </BrutalButton>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </ScrollFlowSection>

        {/* FREE PUBLIC GUIDES HUB (Crawlable internal links + zero sign-up value) */}
        <ScrollFlowSection className="px-4 sm:px-8 py-12 max-w-5xl mx-auto">
          <div id="guides" className="space-y-6 scroll-mt-20">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <span className="nb-sticker">FREE PUBLIC GUIDES // 0 SAR</span>
                <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                  Free Public GAT Study Guides
                </h2>
                <p className="text-sm text-[var(--text-muted)] font-medium max-w-xl">
                  No sign-up required. Read our formula sheet, 4-week study plan, and chapter lessons directly.
                </p>
              </div>
              <BrutalButton href="/guides" variant="chamfered" className="!bg-[var(--card-bg)] hover:!bg-[var(--panel-subtle)] !text-[var(--text-primary)] shrink-0">
                <span>All 10 Guides</span>
                <ArrowRight className="w-4 h-4" />
              </BrutalButton>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {FEATURED_GUIDES.map((guide) => (
                <Link
                  key={guide.href}
                  href={guide.href}
                  className="nb-card rounded-2xl p-5 flex flex-col justify-between gap-3 hover:bg-[var(--panel-subtle)] transition-colors group"
                >
                  <div className="space-y-2">
                    <span className="inline-block px-2 py-0.5 rounded bg-[var(--accent-soft)] border border-[var(--ink-border)] font-mono text-[10px] font-black uppercase text-[var(--accent-strong)]">
                      {guide.tag}
                    </span>
                    <h3 className="text-base font-black uppercase leading-snug text-[var(--text-primary)]">
                      {guide.title}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] font-medium leading-relaxed">
                      {guide.desc}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] font-black uppercase text-[var(--accent-strong)] inline-flex items-center gap-1">
                    Open Guide <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </ScrollFlowSection>

        {/* FAQ SECTION (Always present in SSR HTML via native <details> for zero-JS AI crawlers) */}
        <ScrollFlowSection className="px-4 sm:px-8 py-12 max-w-4xl mx-auto">
          <div id="faq" className="space-y-5 scroll-mt-20">
            <div className="space-y-2">
              <span className="nb-sticker">FAQ</span>
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="space-y-3">
              {HOME_FAQS.map((item, i) => {
                const isOpen = Boolean(openFaqs[i]);
                const panelId = `home-faq-panel-${i}`;
                return (
                  <div
                    key={item.q}
                    className="nb-card rounded-2xl overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaqs((p) => ({ ...p, [i]: !p[i] }))}
                      className="w-full p-5 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-[var(--panel-subtle)] transition-colors"
                    >
                      <span className="text-sm sm:text-base font-black text-[var(--text-primary)]">
                        {item.q}
                      </span>
                      <motion.span
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={BOUNCY_SPRING}
                        className="shrink-0 inline-flex items-center justify-center text-[var(--text-muted)]"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </motion.span>
                    </button>
                    <motion.div
                      id={panelId}
                      role="region"
                      initial={false}
                      animate={{
                        height: isOpen ? 'auto' : 0,
                        opacity: isOpen ? 1 : 0,
                      }}
                      transition={{
                        height: { duration: 0.32, ease: APPLE_EASE },
                        opacity: { duration: 0.24, ease: APPLE_EASE },
                      }}
                      className="overflow-hidden"
                    >
                      <motion.div
                        initial={false}
                        animate={{ y: isOpen ? 0 : -6 }}
                        transition={{ duration: 0.28, ease: APPLE_EASE }}
                        className="px-5 pb-5 text-sm text-[var(--text-muted)] font-medium leading-relaxed border-t-2 border-[var(--ink-border)] pt-4"
                      >
                        {item.a}
                      </motion.div>
                    </motion.div>
                  </div>
                );
              })}
            </div>
          </div>
        </ScrollFlowSection>

        {/* CREATOR SECTION - Ali Abu Harrah */}
        <ScrollFlowSection className="px-4 sm:px-8 py-12 max-w-4xl mx-auto">
          <div id="creator" className="nb-card rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 scroll-mt-20">
            <div className="space-y-2">
              <span className="nb-sticker">CREATOR</span>
              <h2 className="text-2xl font-black uppercase tracking-tight pt-1">
                Built by Ali Abu Harrah
              </h2>
              <p className="text-sm text-[var(--text-muted)] max-w-md">
                100-Quant scorer building a fast, distraction-free GAT platform. Dedicated creator story section coming soon.
              </p>
            </div>

            <BrutalButton
              href="https://github.com/vexcorez"
              target="_blank"
              rel="noopener noreferrer"
              variant="split"
              className="!bg-[var(--card-bg)] hover:!bg-[var(--panel-subtle)] !text-[var(--text-primary)]"
            >
              <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.2 1.77 1.2 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.08 0 4.41-2.7 5.39-5.26 5.67.42.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
              </svg>
              <span>GitHub</span>
            </BrutalButton>
          </div>
        </ScrollFlowSection>
      </main>

      <footer className="border-t-2 border-[var(--ink-border)] px-4 sm:px-8 py-6 mt-8 bg-[var(--bg-primary)]">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs text-[var(--text-muted)]">
          <div className="flex items-center gap-2.5">
            <TurtleMascot className="w-9 h-9" animateHover={false} />
            <span className="font-extrabold text-[var(--text-primary)]">AlawiGAT</span>
            <span>// Ali Abu Harrah</span>
          </div>
          <div className="flex items-center gap-5 font-bold uppercase">
            <a
              href="https://discord.gg/ghSpugGnY9"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[var(--text-primary)]"
            >
              <img src="/icons/discord.png" alt="Discord" className="w-5 h-5 object-contain" />
              <span>Discord</span>
            </a>
            <Link href="/guides" className="hover:text-[var(--text-primary)]">Free Guides</Link>
            <Link href="/login" className="hover:text-[var(--text-primary)]">Sign In</Link>
            <Link href="/terms" className="hover:text-[var(--text-primary)]">Terms</Link>
            <Link href="/privacy" className="hover:text-[var(--text-primary)]">Privacy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
