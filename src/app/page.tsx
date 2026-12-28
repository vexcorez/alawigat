'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, XCircle, Shuffle, RotateCcw } from 'lucide-react';
import { TurtleMascot } from '@/components/ui/OwlLogo';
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

export default function HomePage() {
  const [samplerFilter, setSamplerFilter] = useState<'mixed' | 'quantitative' | 'verbal'>('mixed');
  const [samplerQuestions, setSamplerQuestions] = useState<GATQuestion[]>(() =>
    getDeterministicSampler(mockQuestions, 'mixed')
  );
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [done, setDone] = useState(false);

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
      <ScrollProgressRibbon />
      <PwaInstallPrompt />

      {/* Header - Logo only, zero clutter */}
      <header className="h-16 border-b-2 border-[var(--ink-border)] bg-[var(--bg-primary)] sticky top-0 z-40 px-4 sm:px-8 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center justify-center shrink-0 tactile-press"
          aria-label="AlawiGAT Home"
        >
          <TurtleMascot variant="logo" className="w-12 h-12" />
        </Link>

        <nav className="hidden md:flex items-center gap-6 font-mono text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
          <a href="#modules" className="hover:text-[var(--text-primary)]">Modules</a>
          <a href="#sampler" className="hover:text-[var(--text-primary)]">Try Check</a>
          <a href="#creator" className="hover:text-[var(--text-primary)]">Creator</a>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/login"
            className="px-3.5 py-2 font-mono text-xs font-extrabold uppercase tracking-wide text-[var(--text-primary)] hover:underline whitespace-nowrap"
          >
            Sign In
          </Link>
          <BrutalButton href="/login?mode=signup" variant="split">
            Start Free
          </BrutalButton>
        </div>
      </header>

      <main className="flex-1">
        {/* HERO */}
        <section className="px-4 sm:px-8 pt-12 sm:pt-18 pb-12 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: APPLE_EASE }}
            className="nb-card-accent rounded-2xl p-7 sm:p-12 space-y-6 relative"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="nb-sticker">
                <PracticeBoltIcon className="w-4 h-4" />
                ALAWIGAT // QIYAS LAB
              </span>
              <span className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                [ 11 QUANT &middot; 13 VERBAL ]
              </span>
            </div>

            <div className="space-y-4 max-w-3xl">
              <h1 className="text-4xl sm:text-6xl font-black uppercase tracking-tight leading-[0.98]">
                Outpace the
                <br />
                Qiyas clock.
              </h1>
              <div className="inline-block nb-highlight font-extrabold text-sm sm:text-base uppercase tracking-tight">
                Solve Quant in 15 seconds flat.
              </div>
              <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-xl leading-relaxed font-medium">
                Sharp lessons, live diagram labs, 12-question adaptive diagnostics, and stratified 11Q + 13V mocks. Built by a 100-Quant scorer.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <BrutalButton href="/login?mode=signup" variant="stacked">
                <span>Start Free Account</span>
                <ArrowRight className="w-4 h-4" />
              </BrutalButton>
              <BrutalButton
                href="#sampler"
                variant="chamfered"
                className="!bg-[var(--card-bg)] hover:!bg-[var(--panel-subtle)] !text-[var(--text-primary)]"
              >
                <span>Try 10-Q Check</span>
              </BrutalButton>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-4 border-t-2 border-[var(--ink-border)] font-mono text-[11px] sm:text-xs font-extrabold uppercase">
              <div><span className="text-[var(--accent-strong)]">[ SPEED ]</span> 15s tricks</div>
              <div><span className="text-[var(--accent-strong)]">[ MOCK ]</span> 11Q + 13V</div>
              <div><span className="text-[var(--accent-strong)]">[ AI ]</span> Alawi Tutor</div>
            </div>
          </motion.div>
        </section>

        {/* UNORTHODOX MODULE CARDS (4 distinct Neo-Brutalist shapes with scroll drift!) */}
        <section id="modules" className="px-4 sm:px-8 py-12 max-w-6xl mx-auto space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
              Built to feel different.
            </h2>
            <span className="font-mono text-xs font-bold uppercase text-[var(--text-muted)]">
              [ 04 MODULES ]
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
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
          <div id="sampler" className="space-y-5">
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

        {/* CREATOR SECTION - Ali Abu Harrah */}
        <ScrollFlowSection className="px-4 sm:px-8 py-12 max-w-4xl mx-auto">
          <div id="creator" className="nb-card rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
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
            <Link href="/login" className="hover:text-[var(--text-primary)]">Sign In</Link>
            <Link href="/terms" className="hover:text-[var(--text-primary)]">Terms</Link>
            <Link href="/privacy" className="hover:text-[var(--text-primary)]">Privacy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
