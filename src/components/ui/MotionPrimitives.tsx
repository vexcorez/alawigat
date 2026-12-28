'use client';

import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type HTMLMotionProps,
} from 'framer-motion';

export const APPLE_EASE = [0.22, 1, 0.36, 1] as const;

export const BOUNCY_SPRING = {
  type: 'spring' as const,
  stiffness: 460,
  damping: 28,
  mass: 0.7,
};

export const SNAPPY_SPRING = {
  type: 'spring' as const,
  stiffness: 520,
  damping: 32,
};

export const GENTLE_SPRING = {
  type: 'spring' as const,
  stiffness: 320,
  damping: 28,
};

/** Ultra-light GPU scroll-progress bar along the top edge */
export function ScrollProgressRibbon() {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();

  if (prefersReduced) return null;

  return (
    <motion.div
      style={{ scaleX: scrollYProgress }}
      aria-hidden="true"
      className="fixed top-0 inset-x-0 h-[4px] origin-left z-50 bg-[var(--accent)] border-b border-[#0D120F] pointer-events-none"
    />
  );
}

/**
 * Pure GPU-composited scroll-linked section (no nested useSpring loop -> 60fps smooth).
 * Elements visibly glide up and settle as the user scrolls.
 */
export function ScrollFlowSection({
  children,
  className = '',
  shift = 32,
}: {
  children: React.ReactNode;
  className?: string;
  shift?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 0.35, 1], [shift, 0, -shift * 0.35]);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }}>{children}</motion.div>
    </div>
  );
}

/**
 * Scroll-linked individual card drift so cards feel alive as you scroll.
 * Scroll transforms live on the outer motion.div; hover/tap live on the inner
 * motion.div so Framer Motion never fights or resets transforms on hover.
 */
export function ScrollCardDrift({
  children,
  className = '',
  index = 0,
}: {
  children: React.ReactNode;
  className?: string;
  index?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const direction = index % 2 === 0 ? -1 : 1;
  const y = useTransform(scrollYProgress, [0, 0.45, 1], [22 + (index % 3) * 6, 0, -10]);
  const rotate = useTransform(scrollYProgress, [0, 0.45, 1], [direction * 1.1, 0, -direction * 0.4]);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y, rotate }} className="h-full">
        <motion.div
          whileHover={{ y: -5, rotate: direction * -0.5 }}
          whileTap={{ y: 2, scale: 0.985 }}
          transition={BOUNCY_SPRING}
          className="h-full"
        >
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}

/** Smooth Apple-curved viewport reveal card */
export function ScrollRevealCard({
  children,
  className = '',
  delay = 0,
  hoverLift = true,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  hoverLift?: boolean;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      whileHover={prefersReduced || !hoverLift ? undefined : { y: -3 }}
      whileTap={prefersReduced ? undefined : { scale: 0.985 }}
      transition={{ duration: 0.42, ease: APPLE_EASE, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface BouncyCardProps extends HTMLMotionProps<'div'> {
  hoverLift?: boolean;
}

export function BouncyCard({
  children,
  className = '',
  hoverLift = true,
  ...props
}: BouncyCardProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      whileHover={prefersReduced || !hoverLift ? undefined : { y: -3 }}
      whileTap={prefersReduced ? undefined : { scale: 0.985 }}
      transition={BOUNCY_SPRING}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

interface BouncyButtonProps extends HTMLMotionProps<'button'> {
  children: React.ReactNode;
}

export function BouncyButton({
  children,
  className = '',
  ...props
}: BouncyButtonProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.button
      whileHover={prefersReduced ? undefined : { y: -2 }}
      whileTap={prefersReduced ? undefined : { y: 2, scale: 0.97 }}
      transition={BOUNCY_SPRING}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  );
}

interface FadeSlideInProps extends HTMLMotionProps<'div'> {
  delay?: number;
  offsetY?: number;
}

export function FadeSlideIn({
  children,
  className = '',
  delay = 0,
  offsetY = 14,
  ...props
}: FadeSlideInProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: offsetY }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, ease: APPLE_EASE, delay }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function StaggerContainer({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? 'show' : 'hidden'}
      animate="show"
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: prefersReduced ? 0 : 0.05 } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      variants={
        prefersReduced
          ? { hidden: { opacity: 1 }, show: { opacity: 1 } }
          : {
              hidden: { opacity: 0, y: 14 },
              show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: APPLE_EASE } },
            }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}

const BURST_PARTICLES = [
  { x: -62, y: -50, r: -40, color: 'var(--accent)' },
  { x: 56, y: -56, r: 35, color: 'var(--warm)' },
  { x: -80, y: -12, r: -65, color: 'var(--warm)' },
  { x: 78, y: -16, r: 58, color: 'var(--accent)' },
  { x: -32, y: -74, r: -25, color: 'var(--accent)' },
  { x: 30, y: -72, r: 42, color: 'var(--warm)' },
  { x: -46, y: 16, r: -52, color: 'var(--accent)' },
  { x: 48, y: 18, r: 48, color: 'var(--warm)' },
];

export function CelebrationBurst({ active }: { active: boolean }) {
  const prefersReduced = useReducedMotion();
  if (!active || prefersReduced) return null;

  return (
    <div className="pointer-events-none relative flex items-center justify-center h-0" aria-hidden="true">
      {BURST_PARTICLES.map((p, idx) => (
        <motion.span
          key={idx}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.5, rotate: 0 }}
          animate={{ x: p.x, y: p.y, opacity: 0, scale: 1.1, rotate: p.r }}
          transition={{ duration: 0.65, ease: APPLE_EASE, delay: idx * 0.015 }}
          className="absolute w-2.5 h-2.5 border border-[#0D120F]"
          style={{ backgroundColor: p.color }}
        />
      ))}
    </div>
  );
}
