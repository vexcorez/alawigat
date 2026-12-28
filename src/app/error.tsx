'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { RotateCcw, ArrowLeft } from 'lucide-react';
import { TurtleMascot } from '@/components/ui/OwlLogo';
import { DeskIcon } from '@/components/ui/BrandIcons';
import { BOUNCY_SPRING } from '@/components/ui/MotionPrimitives';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[AlawiGAT Error Boundary]', error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-primary)] nb-grid text-[var(--text-primary)] px-4 py-12 text-center">
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={BOUNCY_SPRING}
        className="max-w-md w-full nb-card-accent rounded-2xl p-8 sm:p-10 space-y-6"
      >
        <div className="flex flex-col items-center justify-center pt-1">
          <TurtleMascot variant="error" className="w-40 h-40" animateHover />
          <span className="nb-sticker mt-3">500 // UNDER REPAIR</span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
            Something broke on our end.
          </h1>
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            Our mechanic turtle is tightening the bolts. Try reloading this page or head back to your desk.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => reset()}
            className="nb-btn flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] text-sm font-black uppercase cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try Again</span>
          </button>
          <Link
            href="/dashboard"
            className="nb-btn flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[var(--card-bg)] text-[var(--text-primary)] text-sm font-black uppercase"
          >
            <DeskIcon className="w-4 h-4" />
            <span>Study Desk</span>
          </Link>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to home</span>
        </Link>
      </motion.div>
    </div>
  );
}
