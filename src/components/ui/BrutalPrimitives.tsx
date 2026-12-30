'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { BOUNCY_SPRING } from '@/components/ui/MotionPrimitives';

export type BrutalCardVariant = 'default' | 'stepped' | 'slice' | 'stacked' | 'notch';

interface BrutalCardProps {
  children: React.ReactNode;
  variant?: BrutalCardVariant;
  tabLabel?: string;
  sticker?: string;
  accentShadow?: boolean;
  fullHeight?: boolean;
  className?: string;
}

/**
 * Unorthodox Neo-Brutalist card forms inspired by Ali's reference system:
 * stepped folder tab, slice top bar, stacked deck, and badge notch.
 */
export function BrutalCard({
  children,
  variant = 'default',
  tabLabel,
  sticker,
  accentShadow = true,
  fullHeight = true,
  className = '',
}: BrutalCardProps) {
  const shadowClass = accentShadow
    ? 'shadow-[6px_6px_0px_var(--shadow-accent)]'
    : 'shadow-[6px_6px_0px_var(--shadow-ink)]';

  if (variant === 'stacked') {
    return (
      <div className={`relative ${fullHeight ? 'h-full' : ''}`}>
        <div
          aria-hidden="true"
          className="absolute inset-0 translate-x-[6px] translate-y-[6px] rounded-xl bg-[var(--accent)] border-2 border-[#0D120F]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 translate-x-[3px] translate-y-[3px] rounded-xl bg-[var(--card-bg)] border-2 border-[var(--ink-border)]"
        />
        <div
          className={`relative ${fullHeight ? 'h-full' : ''} rounded-xl bg-[var(--card-bg)] border-2 border-[var(--ink-border)] p-6 flex flex-col justify-between ${className}`}
        >
          {sticker && (
            <span className="nb-sticker absolute -top-3.5 left-4 z-10">{sticker}</span>
          )}
          {tabLabel && (
            <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-4">
              {tabLabel}
            </div>
          )}
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${fullHeight ? 'h-full' : ''} flex flex-col ${className}`}>
      {variant === 'stepped' && tabLabel && (
        <div className="self-start px-3.5 py-1.5 rounded-t-xl border-2 border-b-0 border-[var(--ink-border)] bg-[var(--card-bg)] font-mono text-[11px] font-extrabold uppercase tracking-wider text-[var(--accent-strong)] relative z-10 -mb-[2px]">
          {tabLabel}
        </div>
      )}

      {sticker && (
        <span className="nb-sticker absolute -top-3 right-3 z-20">{sticker}</span>
      )}

      <div
        className={`relative ${fullHeight ? 'flex-1' : ''} flex flex-col justify-between bg-[var(--card-bg)] border-2 border-[var(--ink-border)] ${shadowClass} ${
          variant === 'stepped'
            ? 'rounded-b-xl rounded-tr-xl'
            : variant === 'notch'
            ? 'rounded-2xl'
            : 'rounded-xl'
        } overflow-hidden`}
      >
        {variant === 'slice' && (
          <div className="h-3 bg-[var(--accent)] border-b-2 border-[#0D120F]" />
        )}

        {variant === 'notch' && tabLabel && (
          <div className="px-5 py-2.5 bg-[var(--panel-subtle)] border-b-2 border-[var(--ink-border)] font-mono text-[11px] font-extrabold uppercase tracking-wider flex items-center justify-between">
            <span>{tabLabel}</span>
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent)] border border-[#0D120F]" />
          </div>
        )}

        <div className={`p-6 ${fullHeight ? 'flex-1' : ''} flex flex-col justify-between`}>
          {variant !== 'stepped' && variant !== 'notch' && tabLabel && (
            <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-4">
              {tabLabel}
            </div>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}

export type BrutalButtonVariant =
  | 'primary'
  | 'secondary'
  | 'stacked'
  | 'chamfered'
  | 'tabbed'
  | 'notched'
  | 'slanted'
  | 'split'
  | 'tagged'
  | 'pill-notch';

interface BrutalButtonProps {
  children: React.ReactNode;
  variant?: BrutalButtonVariant;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  /** Floating tilted yellow badge (for 'tagged' or 'split') */
  sticker?: string;
  /** Stepped top-left folder tab label (for 'tabbed', e.g. "[01]") */
  tabCode?: string;
  /** Optional trailing icon for 'split' button right cell */
  splitIcon?: React.ReactNode;
  /** Full width toggle for card CTAs */
  fullWidth?: boolean;
  className?: string;
}

/**
 * Complete 10-variant Neo-Brutalist button system inspired by Ali's button sheet:
 * - stacked: 3D multi-layer green stack for primary major CTAs
 * - chamfered: 8-sided cut octagon with uniform 2px border for secondary/exploration
 * - tabbed: stepped folder-tab button for Learn & Module launches
 * - notched: ticket-cut inward corners for Unlock / Verbal / special modes
 * - slanted: skewed parallelogram for Speedrun / Quick-Drill jumps
 * - split: dual-stage divided action | arrow button for transitions
 * - tagged: tactile button with tilted yellow sticker for recommended actions
 * - pill-notch: dark chamfered capsule with bright emerald inner frame for Alawi AI & Speed Labs
 * - primary / secondary: compact utility buttons
 */
export function BrutalButton({
  children,
  variant = 'primary',
  href,
  target,
  rel,
  onClick,
  type = 'button',
  disabled = false,
  sticker,
  tabCode,
  splitIcon,
  fullWidth = false,
  className = '',
}: BrutalButtonProps) {
  const widthClass = fullWidth ? 'w-full' : '';

  const renderElement = (innerContent: React.ReactNode, wrapperClass = '') => {
    const cls = `${wrapperClass} ${widthClass}`.trim();
    if (href) {
      if (target === '_blank' || href.startsWith('http')) {
        return (
          <a href={href} target={target} rel={rel || 'noopener noreferrer'} className={cls}>
            {innerContent}
          </a>
        );
      }
      return (
        <Link href={href} className={cls}>
          {innerContent}
        </Link>
      );
    }
    return (
      <button
        type={type}
        onClick={onClick}
        disabled={disabled}
        className={`${cls} disabled:opacity-45 disabled:pointer-events-none`}
      >
        {innerContent}
      </button>
    );
  };

  if (variant === 'stacked') {
    return renderElement(
      <span className={`relative inline-flex group ${widthClass}`}>
        <span
          aria-hidden="true"
          className="absolute inset-0 translate-x-[5px] translate-y-[5px] rounded-xl bg-[var(--accent-strong)] border-2 border-[#0D120F] transition-transform group-hover:translate-x-[6px] group-hover:translate-y-[6px] group-active:translate-x-[2px] group-active:translate-y-[2px]"
        />
        <span
          className={`relative px-6 py-3.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] border-2 border-[#0D120F] text-[#0D120F] font-extrabold uppercase tracking-wide text-xs sm:text-[13px] inline-flex items-center justify-center gap-2 transition-transform group-hover:-translate-x-[1px] group-hover:-translate-y-[1px] group-active:translate-x-[3px] group-active:translate-y-[3px] ${widthClass} ${className}`}
        >
          {children}
        </span>
      </span>,
      'inline-flex cursor-pointer'
    );
  }

  if (variant === 'chamfered') {
    return renderElement(
      <span className={`nb-chamfer-wrap inline-flex ${widthClass}`}>
        <span className={`nb-chamfer bg-[var(--ink-border)] p-[2px] inline-flex ${widthClass}`}>
          <span
            className={`nb-chamfer-inner bg-[var(--card-bg)] hover:bg-[var(--panel-subtle)] text-[var(--text-primary)] font-extrabold uppercase tracking-wide text-xs sm:text-[13px] px-6 py-3.5 inline-flex items-center justify-center gap-2 transition-colors ${widthClass} ${className}`}
          >
            {children}
          </span>
        </span>
      </span>,
      'inline-flex cursor-pointer'
    );
  }

  if (variant === 'tabbed') {
    return renderElement(
      <span className={`relative inline-flex flex-col items-start group ${widthClass}`}>
        <span className="px-2.5 py-0.5 rounded-t-md bg-[var(--accent)] border-2 border-b-0 border-[#0D120F] font-mono text-[10px] font-black text-[#0D120F] uppercase tracking-wider relative z-10 -mb-[2px]">
          {tabCode || '[01]'}
        </span>
        <span
          className={`nb-btn px-5 py-3 rounded-b-xl rounded-tr-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] font-extrabold uppercase tracking-wide text-xs inline-flex items-center justify-center gap-2 ${widthClass} ${className}`}
        >
          {children}
        </span>
      </span>,
      'inline-flex cursor-pointer'
    );
  }

  if (variant === 'notched') {
    return renderElement(
      <span className={`nb-chamfer-wrap inline-flex ${widthClass}`}>
        <span className={`nb-notched-outer bg-[#0D120F] p-[2px] inline-flex ${widthClass}`}>
          <span
            className={`nb-notched-inner bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] font-extrabold uppercase tracking-wide text-xs sm:text-[13px] px-6 py-3 inline-flex items-center justify-center gap-2 transition-colors ${widthClass} ${className}`}
          >
            {children}
          </span>
        </span>
      </span>,
      'inline-flex cursor-pointer'
    );
  }

  if (variant === 'slanted') {
    return renderElement(
      <span
        className={`nb-slanted inline-flex items-center justify-center bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] font-extrabold uppercase tracking-wide text-xs px-5 py-3 ${widthClass} ${className}`}
      >
        <span className="nb-unskew">{children}</span>
      </span>,
      'inline-flex cursor-pointer'
    );
  }

  if (variant === 'split') {
    return renderElement(
      <span className={`relative inline-flex ${widthClass}`}>
        {sticker && (
          <span className="nb-sticker absolute -top-3.5 left-2.5 z-10 text-[9px] py-0.5 px-1.5">
            {sticker}
          </span>
        )}
        <span
          className={`nb-btn rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] font-extrabold uppercase tracking-wide text-xs inline-flex items-stretch overflow-hidden ${widthClass} ${className}`}
        >
          <span className="flex-1 px-4 py-2.5 inline-flex items-center justify-center gap-2 whitespace-nowrap">
            {children}
          </span>
          <span className="px-3 py-2.5 border-l-2 border-[#0D120F] bg-[var(--accent-strong)]/20 inline-flex items-center justify-center">
            {splitIcon || <ArrowRight className="w-4 h-4 stroke-[2.5]" />}
          </span>
        </span>
      </span>,
      'inline-flex cursor-pointer'
    );
  }

  if (variant === 'tagged') {
    return renderElement(
      <span className={`relative inline-flex pt-4 ${widthClass}`}>
        <span className="nb-sticker absolute top-0 left-2 z-10 text-[9px] py-0.5 px-2 leading-tight">
          {sticker || 'RECOMMENDED'}
        </span>
        <span
          className={`nb-btn px-5 py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] font-extrabold uppercase tracking-wide text-xs sm:text-[13px] inline-flex items-center justify-center gap-2 ${widthClass} ${className}`}
        >
          {children}
        </span>
      </span>,
      'inline-flex cursor-pointer'
    );
  }

  if (variant === 'pill-notch') {
    return renderElement(
      <span className={`nb-pill-notch-wrap inline-flex ${widthClass}`}>
        <span className={`nb-chamfer bg-[#0D120F] p-[3px] inline-flex ${widthClass}`}>
          <span className={`nb-chamfer-inner bg-[#10E882] p-[2px] inline-flex ${widthClass}`}>
            <span
              className={`nb-chamfer-inner bg-[#0D120F] hover:bg-[#162019] text-[#F4F7F4] font-extrabold uppercase tracking-wide text-xs px-5 py-2.5 inline-flex items-center justify-center gap-2.5 transition-colors ${widthClass} ${className}`}
            >
              {children}
            </span>
          </span>
        </span>
      </span>,
      'inline-flex cursor-pointer'
    );
  }

  const baseClass =
    variant === 'secondary'
      ? 'nb-btn bg-[var(--card-bg)] hover:bg-[var(--panel-subtle)] text-[var(--text-primary)] font-extrabold uppercase tracking-wide text-xs sm:text-[13px] px-5 py-3 rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45'
      : 'nb-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] font-extrabold uppercase tracking-wide text-xs sm:text-[13px] px-5 py-3 rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45';

  return renderElement(
    <span className="relative inline-flex items-center justify-center gap-2">
      {sticker && (
        <span className="nb-sticker absolute -top-6 -left-3 text-[9px] py-0.5 px-1.5">
          {sticker}
        </span>
      )}
      {children}
    </span>,
    `${baseClass} ${className}`
  );
}

/** Neo-Brutalist segmented control (e.g. QUANT | VERBAL | MIXED) */
export function BrutalSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  layoutId,
}: {
  options: Array<{ id: T; label: string }>;
  value: T;
  onChange: (val: T) => void;
  layoutId: string;
}) {
  return (
    <div className="inline-flex border-2 border-[var(--ink-border)] bg-[var(--card-bg)] rounded-xl overflow-hidden shadow-[3px_3px_0px_var(--shadow-ink)]">
      {options.map((opt, idx) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`relative px-4 py-2 font-mono text-xs font-extrabold uppercase tracking-wide cursor-pointer z-10 transition-colors ${
              idx > 0 ? 'border-l-2 border-[var(--ink-border)]' : ''
            } ${active ? 'text-[#0D120F]' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={BOUNCY_SPRING}
                className="absolute inset-0 bg-[var(--accent)] -z-10"
              />
            )}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
