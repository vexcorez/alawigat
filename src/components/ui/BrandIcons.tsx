import React from 'react';

interface IconProps {
  className?: string;
}

/**
 * Custom Neo-Brutalist icon pack from D:\Chrome Downloads\alawigat logos\icon pack
 */
function PackIcon({ src, alt, className = 'w-6 h-6' }: { src: string; alt: string; className?: string }) {
  return (
    <img
      src={src}
      alt={alt}
      className={`inline-block align-middle object-contain select-none shrink-0 ${className}`}
      draggable={false}
      decoding="async"
    />
  );
}

export function DeskIcon({ className = 'w-6 h-6' }: IconProps) {
  return <PackIcon src="/icons/desk.png" alt="" className={className} />;
}

export function PracticeBoltIcon({ className = 'w-6 h-6' }: IconProps) {
  return <PackIcon src="/icons/drill.png" alt="" className={className} />;
}

export function LearnBookIcon({ className = 'w-6 h-6' }: IconProps) {
  return <PackIcon src="/icons/learn.png" alt="" className={className} />;
}

export function MockTargetIcon({ className = 'w-6 h-6' }: IconProps) {
  return <PackIcon src="/icons/mock.png" alt="" className={className} />;
}

export function DiagnosticCompassIcon({ className = 'w-6 h-6' }: IconProps) {
  return <PackIcon src="/icons/diagnostic.png" alt="" className={className} />;
}

export function StatsChartIcon({ className = 'w-6 h-6' }: IconProps) {
  return <PackIcon src="/icons/stats.png" alt="" className={className} />;
}

export function DiscordBrandIcon({ className = 'w-6 h-6' }: IconProps) {
  return <PackIcon src="/icons/discord.png" alt="Discord" className={className} />;
}

export function TutorBulbIcon({ className = 'w-6 h-6' }: IconProps) {
  return <PackIcon src="/icons/learn.png" alt="" className={className} />;
}

export function TimerHourglassIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="13" r="8" fill="var(--warm-soft)" stroke="currentColor" strokeWidth="2.2" />
      <path d="M12 8.5v4.8l3 2M9 2.5h6M12 2.5v2.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" />
    </svg>
  );
}

export function ShortcutLeafIcon({ className = 'w-5 h-5' }: IconProps) {
  return <PackIcon src="/icons/drill.png" alt="" className={className} />;
}

export function ShieldLockIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M12 2.5l8 3v6c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10v-6l8-3Z" fill="var(--accent-soft)" stroke="currentColor" strokeWidth="2.2" />
      <path d="M8.8 12l2.3 2.3 4.5-4.7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" />
    </svg>
  );
}

export function TrophyShellIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M6 4h12v7a6 6 0 0 1-12 0V4Z" fill="var(--warm)" stroke="currentColor" strokeWidth="2.2" />
      <path d="M6 6H3v3a3 3 0 0 0 3 3M18 6h3v3a3 3 0 0 1-3 3M12 17v4M8 21h8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" />
    </svg>
  );
}

export function SketchPenIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M4 20l4.5-1 11-11-3.5-3.5-11 11L4 20Z" fill="var(--warm)" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="miter" />
      <path d="M13 7l3.5 3.5" stroke="currentColor" strokeWidth="2.1" />
    </svg>
  );
}
