'use client';

import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowRight, Zap } from 'lucide-react';
import { TurtleMascot } from '@/components/ui/OwlLogo';
import { BrutalButton } from '@/components/ui/BrutalPrimitives';
import MathText from '@/components/math/MathText';
import { BOUNCY_SPRING } from '@/components/ui/MotionPrimitives';

const POP_IN_CONTAINER = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
};

const POP_IN_ITEM = {
  hidden: { opacity: 1, y: 20, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring' as const,
      stiffness: 380,
      damping: 22,
      mass: 0.75,
    },
  },
};

const HERO_STATS = [
  { value: '1,636', label: 'Verified Questions', sub: '976 Quant + 660 Verbal', tone: 'bg-[var(--accent)] text-[#0D120F]' },
  { value: '0 SAR', label: 'Free Forever', sub: 'Zero paywalls', tone: 'bg-[var(--warm)] text-[#0D120F]' },
  { value: '12 / 12', label: 'All GAT Topics', sub: '8 Quant + 4 Verbal', tone: 'bg-[var(--card-bg)] text-[var(--text-primary)]' },
  { value: '28', label: 'Structured Lessons', sub: '10 Chapters + Labs', tone: 'bg-[var(--card-bg)] text-[var(--text-primary)]' },
];

export default function ReactiveHero() {
  const sectionRef = useRef<HTMLElement | null>(null);

  // Normalized cursor coordinates (-1 to 1) driving pure GPU transforms with zero React re-renders
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 180, damping: 20, mass: 0.4 });
  const smoothY = useSpring(mouseY, { stiffness: 180, damping: 20, mass: 0.4 });

  const rotateY = useTransform(smoothX, [-1, 1], [-10, 10]);
  const rotateX = useTransform(smoothY, [-1, 1], [8, -8]);

  const cardX = useTransform(smoothX, [-1, 1], [-14, 14]);
  const cardY = useTransform(smoothY, [-1, 1], [-10, 10]);

  const badge1X = useTransform(smoothX, [-1, 1], [22, -22]);
  const badge1Y = useTransform(smoothY, [-1, 1], [16, -16]);

  const badge2X = useTransform(smoothX, [-1, 1], [-26, 26]);
  const badge2Y = useTransform(smoothY, [-1, 1], [18, -18]);

  const badge3X = useTransform(smoothX, [-1, 1], [18, -18]);
  const badge3Y = useTransform(smoothY, [-1, 1], [-18, 18]);

  const mascotX = useTransform(smoothX, [-1, 1], [-20, 20]);
  const mascotY = useTransform(smoothY, [-1, 1], [-14, 14]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) {
      return;
    }
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    mouseX.set(Math.max(-1, Math.min(1, nx)));
    mouseY.set(Math.max(-1, Math.min(1, ny)));
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative overflow-hidden border-b-2 border-[var(--ink-border)]"
      style={{ perspective: 1200 }}
    >
      {/* Subtle geometric accent strip */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[var(--accent)]/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[var(--warm)]/12 blur-3xl"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-10 sm:pt-16 pb-14 sm:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center relative">
        {/* LEFT COLUMN: Kinetic Pop-In Copy & Real Stats */}
        <motion.div
          variants={POP_IN_CONTAINER}
          initial="hidden"
          animate="visible"
          className="lg:col-span-7 space-y-6"
        >
          <motion.div variants={POP_IN_ITEM} className="inline-flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent)] border-2 border-[#0D120F] shadow-[3px_3px_0px_#0D120F] text-[#0D120F] font-mono text-[11px] font-black uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>100% Free Forever</span>
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-[var(--card-bg)] border-2 border-[var(--ink-border)] font-mono text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-primary)]">
              1,636 Verified Questions
            </span>
          </motion.div>

          <motion.div variants={POP_IN_ITEM} className="space-y-3">
            <h1 className="text-5xl sm:text-6xl xl:text-7xl font-black uppercase tracking-tight leading-[0.94]">
              Outpace the
              <br />
              <span className="inline-block bg-[var(--accent)] text-[#0D120F] px-3 py-0.5 mt-1.5 border-2 border-[#0D120F] shadow-[6px_6px_0px_#0D120F] -rotate-1">
                Qiyas Clock.
              </span>
            </h1>
          </motion.div>

          <motion.p
            variants={POP_IN_ITEM}
            className="text-base sm:text-lg text-[var(--text-muted)] max-w-xl leading-relaxed font-medium"
          >
            The free Saudi GAT (Qudurat) study platform with <strong className="text-[var(--text-primary)]">1,636 verified Quantitative &amp; Verbal questions</strong>, <strong className="text-[var(--text-primary)]">28 structured lessons</strong>, a <strong className="text-[var(--text-primary)]">12-topic adaptive diagnostic</strong>, and Alawi AI tutoring. Built by a 100-Quant scorer.
          </motion.p>

          <motion.div variants={POP_IN_ITEM} className="flex flex-wrap items-center gap-4 pt-1">
            <BrutalButton href="/login?mode=signup" variant="stacked">
              <span>Start Free Account</span>
              <ArrowRight className="w-4 h-4" />
            </BrutalButton>
            <BrutalButton
              href="#sampler"
              variant="chamfered"
              className="!bg-[var(--card-bg)] hover:!bg-[var(--panel-subtle)] !text-[var(--text-primary)]"
            >
              <span>Try 10-Q Live Check</span>
            </BrutalButton>
          </motion.div>

          {/* 4 Honest Neo-Brutalist Stat Blocks */}
          <motion.div
            variants={POP_IN_ITEM}
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4"
          >
            {HERO_STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 1, scale: 0.92, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ ...BOUNCY_SPRING, delay: 0.25 + i * 0.06 }}
                whileHover={{ y: -4, rotate: i % 2 === 0 ? -1 : 1 }}
                className={`p-3.5 rounded-xl border-2 border-[#0D120F] shadow-[4px_4px_0px_#0D120F] ${stat.tone}`}
              >
                <div className="text-xl xl:text-2xl font-black font-mono leading-none tracking-tight whitespace-nowrap">
                  {stat.value}
                </div>
                <div className="text-[11px] font-black uppercase mt-1.5 leading-tight">
                  {stat.label}
                </div>
                <div className="text-[10px] font-mono font-bold opacity-75 mt-0.5">
                  {stat.sub}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* RIGHT COLUMN: Cursor-Reactive 3D Neo-Brutalist Stage */}
        <motion.div
          initial={{ opacity: 1, scale: 0.92, y: 22, rotate: 1.5 }}
          animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.14 }}
          className="lg:col-span-5 relative flex items-center justify-center min-h-[360px] sm:min-h-[430px]"
        >
          <motion.div
            style={{ rotateX, rotateY, x: cardX, y: cardY, transformStyle: 'preserve-3d' }}
            className="relative w-full max-w-[390px]"
          >
            {/* Background offset slab */}
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-x-3 translate-y-3 rounded-2xl bg-[var(--accent)] border-2 border-[#0D120F]"
            />

            {/* Main Live 15-Sec Shortcut Card */}
            <div className="relative rounded-2xl border-2 border-[#0D120F] bg-[var(--card-bg)] shadow-[8px_8px_0px_#0D120F] overflow-hidden">
              <div className="px-4 py-3 bg-[#0D120F] text-[#F5F4EC] flex items-center justify-between font-mono text-[10px] font-black uppercase tracking-wider">
                <span className="inline-flex items-center gap-1.5 text-[var(--accent)]">
                  <Zap className="w-3.5 h-3.5 fill-current" />
                  15-Sec Shortcut Preview
                </span>
                <span>QUANT // COMPARE</span>
              </div>

              <div className="p-5 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="font-mono text-[10px] font-extrabold uppercase text-[var(--text-muted)]">
                      Real Qiyas Question
                    </div>
                    <div className="text-base sm:text-lg font-black text-[var(--text-primary)]">
                      <MathText text="Compare $3^{75}$ vs. $2^{100}$" />
                    </div>
                  </div>
                  <motion.div style={{ x: mascotX, y: mascotY }} className="shrink-0">
                    <TurtleMascot variant="speed" className="w-16 h-16" animateHover={false} />
                  </motion.div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-center">
                  <div className="p-3 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] space-y-0.5">
                    <div className="font-mono text-[9px] font-black uppercase text-[var(--text-muted)]">
                      Quantity A
                    </div>
                    <div className="text-sm font-black">
                      <MathText text="$(3^3)^{25} = 27^{25}$" />
                    </div>
                  </div>
                  <div className="p-3 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] space-y-0.5">
                    <div className="font-mono text-[9px] font-black uppercase text-[var(--text-muted)]">
                      Quantity B
                    </div>
                    <div className="text-sm font-black">
                      <MathText text="$(2^4)^{25} = 16^{25}$" />
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[var(--warm)] border-2 border-[#0D120F] text-[#0D120F] text-xs font-bold leading-snug">
                  <span className="font-mono uppercase font-black mr-1">Trick:</span>
                  <MathText text="Divide both exponents by $\gcd(75,100) = 25$." />
                </div>

                <div className="flex items-center justify-between pt-1 border-t-2 border-[var(--ink-border)]">
                  <span className="font-mono text-[10px] font-extrabold uppercase text-[var(--text-muted)]">
                    Solved in ~10s
                  </span>
                  <span className="px-3 py-1 rounded-lg bg-[var(--accent)] border-2 border-[#0D120F] text-[#0D120F] font-mono text-xs font-black uppercase">
                    A is Greater
                  </span>
                </div>
              </div>
            </div>

            {/* Floating Parallax Sticker 1 (Top-Right) */}
            <motion.div
              style={{ x: badge1X, y: badge1Y }}
              initial={{ opacity: 1, scale: 0.82, rotate: 8 }}
              animate={{ opacity: 1, scale: 1, rotate: 4 }}
              transition={{ ...BOUNCY_SPRING, delay: 0.35 }}
              className="hidden sm:flex absolute -top-5 -right-2 sm:-right-3 lg:-right-5 px-3 py-1.5 rounded-lg bg-[var(--accent)] border-2 border-[#0D120F] shadow-[4px_4px_0px_#0D120F] text-[#0D120F] font-mono text-[10px] font-black uppercase tracking-wider items-center gap-1"
            >
              <span>1,636 Live Bank</span>
            </motion.div>

            {/* Floating Parallax Sticker 2 (Bottom-Left) */}
            <motion.div
              style={{ x: badge2X, y: badge2Y }}
              initial={{ opacity: 1, scale: 0.82, rotate: -8 }}
              animate={{ opacity: 1, scale: 1, rotate: -4 }}
              transition={{ ...BOUNCY_SPRING, delay: 0.44 }}
              className="hidden sm:flex absolute -bottom-5 -left-2 sm:-left-3 lg:-left-5 px-3 py-1.5 rounded-lg bg-[var(--warm)] border-2 border-[#0D120F] shadow-[4px_4px_0px_#0D120F] text-[#0D120F] font-mono text-[10px] font-black uppercase tracking-wider"
            >
              11Q + 13V Mocks
            </motion.div>

            {/* Floating Parallax Sticker 3 (Bottom-Right) */}
            <motion.div
              style={{ x: badge3X, y: badge3Y }}
              initial={{ opacity: 1, scale: 0.82 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ ...BOUNCY_SPRING, delay: 0.52 }}
              className="hidden sm:flex absolute -bottom-6 -right-2 sm:-right-3 lg:-right-4 px-2.5 py-1.5 rounded-xl bg-[#0D120F] border-2 border-[var(--accent)] shadow-[4px_4px_0px_var(--accent)] text-[#F5F4EC] font-mono text-[10px] font-black uppercase tracking-wider items-center gap-1.5"
            >
              <TurtleMascot variant="tutor" className="w-5 h-5" animateHover={false} />
              <span>Alawi AI Tutor</span>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
