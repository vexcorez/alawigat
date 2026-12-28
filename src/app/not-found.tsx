'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { TurtleMascot } from '@/components/ui/OwlLogo';
import { DeskIcon, DiagnosticCompassIcon } from '@/components/ui/BrandIcons';
import { BOUNCY_SPRING } from '@/components/ui/MotionPrimitives';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-primary)] blueprint-surface text-[var(--text-primary)] px-4 py-12 text-center">
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={BOUNCY_SPRING}
        className="max-w-md w-full nb-card-accent rounded-2xl p-8 sm:p-10 space-y-6"
      >
        <div className="relative flex flex-col items-center justify-center pt-1">
          <TurtleMascot variant="404" className="w-40 h-40" animateHover />
          <span className="nb-sticker mt-3">404 // OFF THE MAP</span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            The turtle wandered off the map.
          </h1>
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            That page doesn&apos;t exist or moved somewhere greener. Let&apos;s get you back to studying.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <Link
            href="/dashboard"
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold shadow-xs tactile-press"
          >
            <DeskIcon className="w-4 h-4" />
            <span>Study Desk</span>
          </Link>
          <Link
            href="/diagnostic"
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--panel-subtle)] hover:bg-[var(--border-subtle)] text-[var(--text-primary)] text-sm font-bold tactile-press"
          >
            <DiagnosticCompassIcon className="w-4 h-4" />
            <span>Diagnostic</span>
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
