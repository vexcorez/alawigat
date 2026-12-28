'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { LogIn, ArrowLeft } from 'lucide-react';
import { TurtleMascot } from '@/components/ui/OwlLogo';
import { BOUNCY_SPRING } from '@/components/ui/MotionPrimitives';

export default function SessionTimeoutPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-primary)] nb-grid text-[var(--text-primary)] px-4 py-12 text-center">
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={BOUNCY_SPRING}
        className="max-w-md w-full nb-card-accent rounded-2xl p-8 sm:p-10 space-y-6"
      >
        <div className="flex flex-col items-center justify-center pt-1">
          <TurtleMascot variant="timeout" className="w-40 h-40" animateHover />
          <span className="nb-sticker mt-3">SESSION // TIMED OUT</span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
            Clock ran out on your session.
          </h1>
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            For your security, your sign-in expired. Jump back in to pick up right where you left off.
          </p>
        </div>

        <Link
          href="/login"
          className="nb-btn w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] text-sm font-black uppercase"
        >
          <LogIn className="w-4 h-4" />
          <span>Sign In Again</span>
        </Link>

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
