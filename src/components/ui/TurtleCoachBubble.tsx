'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TurtleMascot } from '@/components/ui/OwlLogo';
import { BOUNCY_SPRING } from '@/components/ui/MotionPrimitives';

const TIPS = [
  '100-Quant rule: Always check if you can plug in 100 or 2 instead of writing algebra.',
  'Double a power of 2? Just add 1 to its exponent. Half of 2¹⁰ is 2⁹, never 2⁵.',
  'In Verbal analogies, lock the direction first-Qiyas loves reversed trap pairs.',
  'Spotted a right triangle with legs 12 and 16? Scale 3-4-5 by 4 → hypotenuse is 20.',
  'Square diagonal = d? Its area is simply d² ÷ 2. Zero square roots needed.',
  'Price up 10%, then down 10%? Always drops by p²/100 = 1% net.',
  'Slow and steady beats panic guessing: aim for 60 seconds per question.',
];

export default function TurtleCoachBubble({
  label = 'Tap turtle for a quick tip',
  className = '',
}: {
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);

  const handleTap = () => {
    if (!open) {
      setOpen(true);
    } else {
      setTipIndex((i) => (i + 1) % TIPS.length);
    }
  };

  return (
    <div className={`relative inline-flex items-center gap-3 ${className}`}>
      <button
        type="button"
        onClick={handleTap}
        className="group relative flex items-center gap-2.5 pr-3.5 pl-1.5 py-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--card-bg)] hover:border-[var(--accent)]/40 shadow-xs tactile-press text-left"
        title="Click for a study tip"
      >
        <TurtleMascot className="w-10 h-10" animateHover />
        <div className="min-w-0">
          <div className="text-[11px] font-bold text-[var(--accent)] leading-none">
            {open ? 'Tap for another tip' : label}
          </div>
          <div className="text-[10px] text-[var(--text-muted)] mt-1 font-medium">
            Steady pace &middot; sharp tricks
          </div>
        </div>
      </button>

      <AnimatePresence mode="wait">
        {open && (
          <motion.div
            key={tipIndex}
            initial={{ opacity: 0, x: -6, scale: 0.94 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -4, scale: 0.95 }}
            transition={BOUNCY_SPRING}
            onClick={() => setOpen(false)}
            className="hidden sm:block max-w-xs px-3.5 py-2.5 rounded-2xl border border-[var(--accent)]/25 bg-[var(--accent-soft)] text-xs font-medium text-[var(--text-primary)] leading-snug cursor-pointer shadow-xs"
            role="status"
          >
            {TIPS[tipIndex]}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
