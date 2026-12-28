'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BOUNCY_SPRING } from '@/components/ui/MotionPrimitives';

export type TurtleVariant =
  | 'logo'
  | 'tutor'
  | 'study'
  | 'speed'
  | '404'
  | 'error'
  | 'timeout'
  | 'trophy';

const MASCOT_SRC: Record<TurtleVariant, string> = {
  logo: '/turtle-logo.png',
  tutor: '/mascots/turtle-tutor.png',
  study: '/mascots/turtle-study.png',
  speed: '/mascots/turtle-speed.png',
  '404': '/mascots/turtle-404.png',
  error: '/mascots/turtle-error.png',
  timeout: '/mascots/turtle-timeout.png',
  trophy: '/mascots/turtle-trophy.png',
};

const MASCOT_ALT: Record<TurtleVariant, string> = {
  logo: 'AlawiGAT',
  tutor: 'AlawiGAT Tutor',
  study: 'AlawiGAT Study Turtle',
  speed: 'AlawiGAT Speedrun Turtle',
  '404': 'Lost Turtle - Page Not Found',
  error: 'Fixing Turtle - Server Error',
  timeout: 'Timeout Turtle - Session Expired',
  trophy: 'Celebrating Turtle - Trophy',
};

export interface TurtleMascotProps {
  className?: string;
  size?: number;
  variant?: TurtleVariant;
  animateHover?: boolean;
  /** Kept optional for backwards compatibility with legacy OwlLogo calls */
  invert?: boolean;
}

export function TurtleMascot({
  className = 'w-10 h-10',
  size,
  variant = 'logo',
  animateHover = true,
}: TurtleMascotProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.img
      src={MASCOT_SRC[variant]}
      alt={MASCOT_ALT[variant]}
      width={size}
      height={size}
      decoding="async"
      whileHover={
        prefersReduced || !animateHover
          ? undefined
          : { rotate: -6, scale: 1.08, y: -1 }
      }
      whileTap={prefersReduced || !animateHover ? undefined : { scale: 0.92 }}
      transition={BOUNCY_SPRING}
      className={`object-contain select-none shrink-0 ${className}`}
      draggable={false}
    />
  );
}

export default function OwlLogo(props: TurtleMascotProps) {
  return <TurtleMascot {...props} />;
}
