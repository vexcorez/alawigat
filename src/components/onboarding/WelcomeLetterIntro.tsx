'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, MailOpen } from 'lucide-react';
import { TurtleMascot } from '@/components/ui/OwlLogo';
import { BrutalButton } from '@/components/ui/BrutalPrimitives';
import { BOUNCY_SPRING, CelebrationBurst } from '@/components/ui/MotionPrimitives';

interface WelcomeLetterIntroProps {
  onContinue: () => void;
}

export default function WelcomeLetterIntro({ onContinue }: WelcomeLetterIntroProps) {
  const [stage, setStage] = useState<'closed' | 'opening' | 'open'>('closed');

  const handleOpen = () => {
    if (stage !== 'closed') return;
    setStage('opening');
  };

  useEffect(() => {
    if (stage !== 'opening') return;
    const timer = window.setTimeout(() => {
      setStage('open');
    }, 680);
    return () => window.clearTimeout(timer);
  }, [stage]);

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center justify-center py-4 sm:py-8">
      <AnimatePresence mode="wait">
        {stage !== 'open' ? (
          <motion.div
            key="envelope-stage"
            initial={{ opacity: 0, y: 26, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -24, scale: 0.95 }}
            transition={BOUNCY_SPRING}
            className="w-full flex flex-col items-center gap-6"
          >
            {/* Top label */}
            <motion.div
              animate={{ y: stage === 'closed' ? [0, -3, 0] : 0 }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[var(--warm)] border-2 border-[#0D120F] shadow-[3px_3px_0px_#0D120F] text-[#0D120F] font-mono text-[11px] font-black uppercase tracking-wider"
            >
              <MailOpen className="w-3.5 h-3.5" />
              <span>
                {stage === 'opening' ? 'Opening letter...' : 'A Personal Note // From Alawi'}
              </span>
            </motion.div>

            {/* 3D Interactive Sealed Envelope */}
            <div
              role="button"
              tabIndex={0}
              onClick={handleOpen}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleOpen();
                }
              }}
              aria-label="Open welcome letter from Alawi"
              className="relative w-full max-w-[440px] h-[270px] sm:h-[300px] cursor-pointer group focus:outline-none select-none"
              style={{ perspective: 1100 }}
            >
              {/* Hard Neo-Brutalist Drop Shadow Slab */}
              <div
                aria-hidden="true"
                className="absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-2xl bg-[#0D120F]"
              />

              {/* Envelope Back Body */}
              <div className="absolute inset-0 rounded-2xl border-2 border-[#0D120F] bg-[#EFE9D5] overflow-hidden">
                {/* Sliding Letter Sheet preview */}
                <motion.div
                  initial={{ y: 24 }}
                  animate={{ y: stage === 'opening' ? -105 : 22 }}
                  transition={{ duration: 0.55, delay: stage === 'opening' ? 0.16 : 0, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute left-5 right-5 top-5 bottom-4 rounded-xl border-2 border-[#0D120F] bg-[#FFFDF7] p-5 flex flex-col gap-2.5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-black uppercase text-[#00A855]">
                      AlawiGAT // Note
                    </span>
                    <span className="w-8 h-1.5 rounded-full bg-[#0D120F]/15" />
                  </div>
                  <div className="font-black text-base text-[#0D120F]">Heya!</div>
                  <div className="h-2 w-11/12 rounded-full bg-[#0D120F]/15" />
                  <div className="h-2 w-10/12 rounded-full bg-[#0D120F]/12" />
                  <div className="h-2 w-8/12 rounded-full bg-[#0D120F]/12" />
                  <div
                    className="mt-auto text-right text-2xl font-bold text-[#0D120F]"
                    style={{ fontFamily: 'var(--font-signature), cursive' }}
                  >
                    Alawi
                  </div>
                </motion.div>

                {/* Front Diagonal Envelope Pocket (Left / Right / Bottom triangles) */}
                <svg
                  viewBox="0 0 440 300"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  aria-hidden="true"
                >
                  <polygon
                    points="0,0 220,165 0,300"
                    fill="#F5F0DF"
                    stroke="#0D120F"
                    strokeWidth="2.5"
                  />
                  <polygon
                    points="440,0 220,165 440,300"
                    fill="#EAE2CA"
                    stroke="#0D120F"
                    strokeWidth="2.5"
                  />
                  <polygon
                    points="0,300 220,152 440,300"
                    fill="#FBF7EA"
                    stroke="#0D120F"
                    strokeWidth="2.5"
                  />
                </svg>

                {/* Subtle Bottom Stamp Label */}
                <div className="absolute bottom-3.5 left-0 right-0 flex justify-center pointer-events-none">
                  <span className="font-mono text-[10px] font-black uppercase tracking-widest text-[#0D120F]/60">
                    To: You &middot; Welcome to AlawiGAT
                  </span>
                </div>
              </div>

              {/* 3D Top Triangular Flap */}
              <motion.div
                initial={{ rotateX: 0 }}
                animate={{ rotateX: stage === 'opening' ? -175 : 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  transformOrigin: 'top center',
                  transformStyle: 'preserve-3d',
                  zIndex: stage === 'opening' ? 0 : 20,
                }}
                className="absolute top-0 left-0 right-0 h-[170px] pointer-events-none"
              >
                <svg
                  viewBox="0 0 440 170"
                  preserveAspectRatio="none"
                  className="w-full h-full drop-shadow-sm"
                  aria-hidden="true"
                >
                  <polygon
                    points="2,2 438,2 220,166"
                    fill="#F5F0DF"
                    stroke="#0D120F"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                </svg>
              </motion.div>

              {/* Emerald Wax Seal with Borderless Turtle Logo */}
              <motion.div
                animate={
                  stage === 'opening'
                    ? { scale: 1.35, opacity: 0, y: -24, rotate: -18 }
                    : { scale: 1, opacity: 1, y: 0, rotate: 0 }
                }
                whileHover={stage === 'closed' ? { scale: 1.08, rotate: -4 } : undefined}
                whileTap={stage === 'closed' ? { scale: 0.94 } : undefined}
                transition={BOUNCY_SPRING}
                style={{ zIndex: 30 }}
                className="absolute left-1/2 top-[132px] sm:top-[146px] -translate-x-1/2 -translate-y-1/2 w-[74px] h-[74px] rounded-full bg-[var(--accent)] border-[3px] border-[#0D120F] shadow-[4px_4px_0px_#0D120F] flex items-center justify-center p-2"
              >
                <TurtleMascot variant="logo" className="w-12 h-12" animateHover={false} />
              </motion.div>
            </div>

            {/* Tap CTA */}
            <div className="text-center space-y-3">
              <BrutalButton
                variant="stacked"
                onClick={handleOpen}
                disabled={stage !== 'closed'}
              >
                <MailOpen className="w-4 h-4" />
                <span>{stage === 'opening' ? 'Opening...' : 'Open Letter'}</span>
              </BrutalButton>
              <p className="font-mono text-[11px] font-bold uppercase text-[var(--text-muted)]">
                Tap the seal or button to read
              </p>
            </div>
          </motion.div>
        ) : (
          /* OPENED LETTER SHEET */
          <motion.article
            key="letter-opened"
            initial={{ opacity: 0, y: 44, scale: 0.92, rotate: -1 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            transition={BOUNCY_SPRING}
            className="relative w-full max-w-xl"
          >
            <CelebrationBurst active />

            {/* Stacked Paper Offset */}
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-2xl bg-[var(--accent)] border-2 border-[#0D120F]"
            />

            <div className="relative rounded-2xl border-2 border-[#0D120F] bg-[#FFFDF7] text-[#0D120F] shadow-[8px_8px_0px_#0D120F] overflow-hidden">
              {/* Letterhead */}
              <div className="px-6 py-4 bg-[#F5F0DF] border-b-2 border-[#0D120F] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <TurtleMascot variant="logo" className="w-10 h-10 shrink-0" animateHover={false} />
                  <div>
                    <div className="font-mono text-[10px] font-black uppercase tracking-widest text-[#00994D]">
                      Personal Note // From The Creator
                    </div>
                    <div className="font-black text-sm uppercase tracking-tight text-[#0D120F]">
                      Welcome to AlawiGAT
                    </div>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-[var(--warm)] border-2 border-[#0D120F] font-mono text-[10px] font-black uppercase text-[#0D120F] shrink-0">
                  Signed
                </span>
              </div>

              {/* Letter Body */}
              <div className="p-6 sm:p-9 space-y-5 text-[15px] sm:text-base leading-relaxed font-medium text-[#161D19]">
                <p className="text-2xl sm:text-3xl font-black tracking-tight text-[#0D120F]">
                  Heya!
                </p>

                <p>
                  It&apos;s me Alawi, and this is a genuine letter from me.
                </p>

                <p>
                  I want to thank you for believing in my platform and signing up. It genuinely means the world to me when students like you trust in my platform that I&apos;ve spent a while working on lmao haha.
                </p>

                <p>
                  Anyway, I genuinely wish you the best of luck with your preparations, and with AlawiGAT you will (Inshallah) get the mark that you desire!!
                </p>

                {/* Handwritten Cursive Signature */}
                <div className="pt-4 border-t-2 border-dashed border-[#0D120F]/20 flex flex-col items-start gap-1">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#0D120F]/55">
                    With gratitude,
                  </div>
                  <motion.div
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.25, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    className="relative inline-block pr-4"
                  >
                    <span
                      className="block text-5xl sm:text-6xl font-bold leading-none text-[#0D120F] -rotate-2"
                      style={{ fontFamily: 'var(--font-signature), cursive' }}
                    >
                      Alawi
                    </span>
                    <svg
                      viewBox="0 0 180 18"
                      fill="none"
                      className="w-40 sm:w-48 h-4 -mt-1"
                      aria-hidden="true"
                    >
                      <motion.path
                        d="M4 11 C 48 4, 118 4, 174 10"
                        stroke="#00E676"
                        strokeWidth="4"
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ delay: 0.4, duration: 0.65, ease: 'easeOut' }}
                      />
                    </svg>
                  </motion.div>
                  <div className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#0D120F]/70">
                    Founder, AlawiGAT
                  </div>
                </div>
              </div>

              {/* Action Footer */}
              <div className="px-6 py-4 bg-[#F5F0DF] border-t-2 border-[#0D120F] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStage('closed')}
                  className="font-mono text-[11px] font-extrabold uppercase text-[#0D120F]/65 hover:text-[#0D120F] underline cursor-pointer"
                >
                  Replay envelope
                </button>
                <BrutalButton variant="stacked" onClick={onContinue}>
                  <span>Continue to Setup</span>
                  <ArrowRight className="w-4 h-4" />
                </BrutalButton>
              </div>
            </div>
          </motion.article>
        )}
      </AnimatePresence>
    </div>
  );
}
