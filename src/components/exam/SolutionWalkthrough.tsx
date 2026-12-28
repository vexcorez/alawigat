'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';
import MathText from '@/components/math/MathText';
import { TurtleMascot } from '@/components/ui/OwlLogo';
import { APPLE_EASE } from '@/components/ui/MotionPrimitives';

export interface WalkthroughStep {
  title: string;
  body: string;
}

interface SolutionWalkthroughProps {
  shortcutLabel?: string;
  shortcutText?: string;
  steps: WalkthroughStep[];
  correctLabel?: string;
  correctValue?: string;
  className?: string;
}

/**
 * Neo-Brutalist Solution Walkthrough card:
 * Header with tutor turtle + 15-SEC SHORTCUT pill,
 * yellow FAST EXAM-DAY TRICK callout,
 * 2-column numbered emerald step cards (01, 02, ...),
 * and bottom CORRECT ANSWER bar.
 */
export default function SolutionWalkthrough({
  shortcutLabel = '15-SEC SHORTCUT',
  shortcutText,
  steps,
  correctLabel = 'CORRECT ANSWER:',
  correctValue,
  className = '',
}: SolutionWalkthroughProps) {
  const cleanSteps = steps.length > 0 ? steps : [];

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: APPLE_EASE }}
      className={`rounded-2xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] shadow-[6px_6px_0px_var(--shadow-ink)] overflow-hidden ${className}`}
    >
      {/* Top Header */}
      <div className="px-5 py-4 bg-[var(--panel-subtle)] border-b-2 border-[var(--ink-border)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <TurtleMascot variant="tutor" className="w-11 h-11 shrink-0" animateHover={false} />
          <h3 className="text-base sm:text-lg font-black uppercase tracking-tight leading-none text-[var(--text-primary)]">
            Solution
            <br className="hidden sm:block" /> Walkthrough
          </h3>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--warm)] border-2 border-[#0D120F] shadow-[2px_2px_0px_#0D120F] text-[#0D120F] font-mono text-[11px] font-extrabold uppercase tracking-wide shrink-0">
          <Zap className="w-3.5 h-3.5 fill-current" />
          <span>{shortcutLabel}</span>
        </span>
      </div>

      {/* Yellow Fast Exam-Day Trick Callout */}
      {shortcutText && shortcutText.trim().length > 0 && (
        <div className="p-4 sm:p-5 bg-[var(--bg-primary)] border-b-2 border-[var(--ink-border)]">
          <div className="rounded-xl bg-[var(--warm)] border-2 border-[#0D120F] shadow-[4px_4px_0px_#0D120F] p-4 sm:p-5 text-[#0D120F] space-y-1.5">
            <div className="flex items-center gap-1.5 font-mono text-xs font-extrabold uppercase tracking-wider">
              <Zap className="w-4 h-4 fill-current" />
              <span>Fast Exam-Day Trick</span>
            </div>
            <div className="text-sm sm:text-base font-bold leading-relaxed">
              <MathText text={shortcutText} />
            </div>
          </div>
        </div>
      )}

      {/* 2-Column Numbered Step Grid */}
      {cleanSteps.length > 0 && (
        <div
          className={`grid grid-cols-1 ${
            cleanSteps.length > 1 ? 'md:grid-cols-2' : ''
          } divide-y-2 md:divide-y-0 md:divide-x-2 divide-[var(--ink-border)] border-b-2 border-[var(--ink-border)]`}
        >
          {cleanSteps.map((step, idx) => {
            const num = String(idx + 1).padStart(2, '0');
            const isSecondRow = idx >= 2;
            return (
              <div
                key={`${num}-${step.title}`}
                className={`p-5 bg-[var(--card-bg)] space-y-3 ${
                  isSecondRow ? 'border-t-2 border-[var(--ink-border)]' : ''
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-[var(--accent)] border-2 border-[#0D120F] text-[#0D120F] font-mono text-xs font-black shrink-0">
                    {num}
                  </span>
                  <span className="font-mono text-xs sm:text-[13px] font-black uppercase tracking-wide text-[var(--text-primary)] truncate">
                    // {step.title}
                  </span>
                </div>
                <div className="text-sm text-[var(--text-primary)] leading-relaxed font-medium overflow-x-auto">
                  <MathText text={step.body} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Correct Answer Bar */}
      {correctValue && (
        <div className="px-5 py-4 bg-[var(--panel-subtle)] flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
            {correctLabel}
          </span>
          <span className="inline-flex items-center px-4 py-2 rounded-xl bg-[var(--accent)] border-2 border-[#0D120F] shadow-[3px_3px_0px_#0D120F] text-[#0D120F] font-black text-sm sm:text-base">
            <MathText text={correctValue} />
          </span>
        </div>
      )}
    </motion.section>
  );
}
