'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  XCircle,
  EyeOff,
  Undo2,
  Flag,
  Bookmark,
  Share2,
  Download,
  Check,
} from 'lucide-react';
import type {
  GATQuestion,
  OptionId,
  ExamMode,
  MultipleChoiceQuestion,
  ComparisonQuestion,
} from '@/types/gat';
import { COMPARISON_OPTIONS } from '@/types/gat';
import MathText from '@/components/math/MathText';
import UniversalFigure from '@/components/geometry/UniversalFigure';
import { ShortcutLeafIcon, TutorBulbIcon } from '@/components/ui/BrandIcons';
import { BOUNCY_SPRING, CelebrationBurst } from '@/components/ui/MotionPrimitives';
import { getQuestionExplanationSteps, getQuestionShortcut } from '@/lib/questionUtils';
import { useQuestionStore } from '@/context/QuestionStore';
import SolutionWalkthrough from '@/components/exam/SolutionWalkthrough';

interface QuestionViewProps {
  question: GATQuestion;
  mode: ExamMode;
  selectedOption: OptionId | null;
  eliminatedOptions: OptionId[];
  isChecked: boolean;
  isCorrect: boolean | null;
  showShortcut: boolean;
  onSelectOption: (optionId: OptionId) => void;
  onToggleEliminate: (optionId: OptionId) => void;
  onToggleShortcut: () => void;
  onOpenReportModal?: () => void;
}

export default function QuestionView({
  question,
  mode,
  selectedOption,
  eliminatedOptions,
  isChecked,
  isCorrect,
  onSelectOption,
  onToggleEliminate,
  onOpenReportModal,
}: QuestionViewProps) {
  const isComparison = question.type === 'comparison';
  const comparisonQ = isComparison ? (question as ComparisonQuestion) : null;
  const mcQ = !isComparison ? (question as MultipleChoiceQuestion) : null;
  const options = isComparison ? COMPARISON_OPTIONS : mcQ?.options ?? [];
  const derivationSteps = getQuestionExplanationSteps(question);
  const speedShortcut = getQuestionShortcut(question);

  const { togglePinQuestion, isQuestionPinned } = useQuestionStore();
  const isPinned = isQuestionPinned(question.id);

  const [isCopied, setIsCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [rcMobileTab, setRcMobileTab] = useState<'passage' | 'question'>('passage');
  const [rcFontSize, setRcFontSize] = useState<'sm' | 'base' | 'lg'>('base');
  const [highlightedPara, setHighlightedPara] = useState<number | null>(null);

  const hasPassage = Boolean(question.readingPassage && question.readingPassage.trim().length > 0);
  const passageParagraphs = hasPassage
    ? (question.readingPassage || '')
        .split(/\n{2,}|\r\n\r\n/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];
  const rcTextClass =
    rcFontSize === 'sm'
      ? 'text-[13.5px] leading-relaxed'
      : rcFontSize === 'lg'
      ? 'text-[17px] leading-[1.85]'
      : 'text-[15px] leading-[1.75]';

  const handleShareLink = async () => {
    if (typeof window === 'undefined') return;
    const url = `${window.location.origin}/practice?q=${encodeURIComponent(question.id)}`;
    try {
      await navigator.clipboard.writeText(url);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch {
      window.prompt('Copy Question Link:', url);
    }
  };

  const handleExportImage = () => {
    setIsExporting(true);
    try {
      const canvas = document.createElement('canvas');
      const width = 1200;
      const height = 900;
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setIsExporting(false);
        return;
      }

      // Botanical moss & parchment export card
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0, '#101A15');
      bgGrad.addColorStop(1, '#1B2D24');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = 'rgba(34, 197, 126, 0.28)';
      ctx.lineWidth = 3;
      ctx.strokeRect(24, 24, width - 48, height - 48);

      ctx.fillStyle = '#F3F5F2';
      ctx.font = 'bold 32px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('AlawiGAT • Practice Question', 64, 95);

      ctx.fillStyle = 'rgba(34, 197, 126, 0.16)';
      ctx.fillRect(64, 125, 310, 40);
      ctx.strokeStyle = 'rgba(34, 197, 126, 0.35)';
      ctx.lineWidth = 1;
      ctx.strokeRect(64, 125, 310, 40);

      ctx.fillStyle = '#6EE7B7';
      ctx.font = 'bold 18px -apple-system, BlinkMacSystemFont, sans-serif';
      const catText = `${(question.category || 'Quantitative').toUpperCase()} • ${(question.difficulty || 'Target').toUpperCase()}`;
      ctx.fillText(catText, 80, 151);

      const rawPrompt = (question.prompt || comparisonQ?.context || '').replace(/\$([^\$]+)\$/g, '$1');
      ctx.fillStyle = '#F3F5F2';
      ctx.font = '500 28px -apple-system, BlinkMacSystemFont, sans-serif';

      const words = rawPrompt.split(' ');
      let currentLine = '';
      let currentY = 230;
      const maxLineWidth = width - 128;
      const lineHeight = 42;

      for (let i = 0; i < words.length; i++) {
        const testLine = currentLine + words[i] + ' ';
        if (ctx.measureText(testLine).width > maxLineWidth && i > 0) {
          ctx.fillText(currentLine, 64, currentY);
          currentLine = words[i] + ' ';
          currentY += lineHeight;
        } else {
          currentLine = testLine;
        }
      }
      ctx.fillText(currentLine, 64, currentY);

      const optStartY = Math.max(currentY + 50, 420);
      const boxWidth = (width - 160) / 2;
      const boxHeight = 85;
      options.slice(0, 4).forEach((opt, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const bx = 64 + col * (boxWidth + 32);
        const by = optStartY + row * (boxHeight + 20);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.fillRect(bx, by, boxWidth, boxHeight);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(bx, by, boxWidth, boxHeight);

        ctx.fillStyle = '#1B6B46';
        ctx.fillRect(bx + 16, by + 18, 44, 48);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 22px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillText(opt.id, bx + 30, by + 50);

        ctx.fillStyle = '#F3F5F2';
        ctx.font = '22px -apple-system, BlinkMacSystemFont, sans-serif';
        const cleanOpt = opt.text.replace(/\$([^\$]+)\$/g, '$1');
        ctx.fillText(cleanOpt.slice(0, 38), bx + 76, by + 50);
      });

      ctx.fillStyle = '#9CA69E';
      ctx.font = '18px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('AlawiGAT • Ali Abu Harrah', 64, height - 55);

      const downloadLink = document.createElement('a');
      downloadLink.download = `GAT-Question-${question.id}.png`;
      downloadLink.href = canvas.toDataURL('image/png');
      downloadLink.click();
    } catch (err) {
      console.warn('Error generating question image', err);
    } finally {
      setIsExporting(false);
    }
  };

  function getOptionRowStyles(optionId: OptionId): string {
    const isEliminated = eliminatedOptions.includes(optionId);
    const isSelected = selectedOption === optionId;

    const base =
      'group relative flex items-center justify-between px-4 sm:px-5 py-3.5 min-h-[54px] rounded-xl border-2 transition-all text-left';

    if (isEliminated) {
      return `${base} border-[var(--ink-border)]/40 bg-[var(--panel-subtle)] opacity-45 cursor-not-allowed`;
    }

    if (!isChecked || mode === 'exam') {
      if (isSelected) {
        return `${base} border-[#0D120F] bg-[var(--accent)] text-[#0D120F] shadow-[4px_4px_0px_#0D120F] font-bold`;
      }
      return `${base} border-[var(--ink-border)] bg-[var(--card-bg)] shadow-[3px_3px_0px_var(--shadow-ink)] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[5px_5px_0px_var(--shadow-ink)] text-[var(--text-primary)] cursor-pointer`;
    }

    if (optionId === question.correctOption) {
      return `${base} border-[#0D120F] bg-[var(--accent)] text-[#0D120F] shadow-[4px_4px_0px_#0D120F] font-bold`;
    }
    if (isSelected && !isCorrect) {
      return `${base} border-[#0D120F] bg-[var(--danger-soft)] text-[var(--danger)] shadow-[3px_3px_0px_#0D120F] font-bold`;
    }

    return `${base} border-[var(--ink-border)]/40 bg-[var(--card-bg)] opacity-50`;
  }

  function getBadgeStyles(optionId: OptionId): string {
    const isEliminated = eliminatedOptions.includes(optionId);
    const isSelected = selectedOption === optionId;

    const base =
      'flex items-center justify-center w-8 h-8 rounded-xl text-xs font-mono font-extrabold transition-colors shrink-0';

    if (isEliminated) {
      return `${base} bg-[var(--border-subtle)] text-[var(--text-muted)] line-through`;
    }

    if (!isChecked || mode === 'exam') {
      if (isSelected) {
        return `${base} bg-[var(--accent)] text-white`;
      }
      return `${base} bg-[var(--panel-subtle)] text-[var(--text-primary)] group-hover:bg-[var(--accent-soft)] group-hover:text-[var(--accent)]`;
    }

    if (optionId === question.correctOption) {
      return `${base} bg-[var(--accent)] text-white`;
    }
    if (isSelected && !isCorrect) {
      return `${base} bg-[var(--danger)] text-white`;
    }
    return `${base} bg-[var(--panel-subtle)] text-[var(--text-muted)]`;
  }

  const correctOptionText = options.find((o) => o.id === question.correctOption)?.text || '';

  return (
    <div className="flex-1 h-full min-h-0 flex flex-col lg:flex-row lg:overflow-hidden bg-[var(--card-bg)] text-[var(--text-primary)] font-sans">
      {/* Phone-only Tab Switcher for Reading Comprehension (tablets show passage + question together) */}
      {hasPassage && (
        <div className="md:hidden flex items-center gap-2 px-4 py-2.5 border-b-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] shrink-0">
          <button
            type="button"
            onClick={() => setRcMobileTab('passage')}
            className={`flex-1 py-2 rounded-lg border-2 font-mono text-xs font-extrabold uppercase cursor-pointer transition-all ${
              rcMobileTab === 'passage'
                ? 'bg-[var(--warm)] border-[#0D120F] text-[#0D120F] shadow-[2px_2px_0px_#0D120F]'
                : 'bg-[var(--card-bg)] border-[var(--ink-border)] text-[var(--text-muted)]'
            }`}
          >
            Passage ({passageParagraphs.length}P)
          </button>
          <button
            type="button"
            onClick={() => setRcMobileTab('question')}
            className={`flex-1 py-2 rounded-lg border-2 font-mono text-xs font-extrabold uppercase cursor-pointer transition-all ${
              rcMobileTab === 'question'
                ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F] shadow-[2px_2px_0px_#0D120F]'
                : 'bg-[var(--card-bg)] border-[var(--ink-border)] text-[var(--text-muted)]'
            }`}
          >
            Question
          </button>
        </div>
      )}

      {/* Left Pane: Dedicated Reading Passage OR Prompt & Diagram */}
      <div
        className={`${
          hasPassage
            ? `md:flex lg:w-[54%] md:max-h-[42vh] lg:max-h-none ${rcMobileTab === 'question' ? 'hidden md:flex' : 'flex'}`
            : 'lg:w-[50%] flex'
        } border-b-2 lg:border-b-0 lg:border-r-2 border-[var(--ink-border)] bg-[var(--bg-primary)] p-5 sm:p-6 lg:p-8 flex-col justify-start items-center overflow-y-auto space-y-5`}
      >
        {/* Tags & Actions (hidden on left pane when reading mode moves them to question pane) */}
        {!hasPassage && (
          <div className="w-full flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-md border-2 border-[#0D120F] bg-[var(--accent)] text-[#0D120F] font-mono text-xs font-extrabold uppercase tracking-wider">
                {question.category === 'quantitative' ? 'Quantitative' : 'Verbal'}
              </span>
              <span className="px-2.5 py-1 rounded-md border-2 border-[var(--ink-border)] bg-[var(--card-bg)] text-[var(--text-muted)] font-mono text-xs font-bold capitalize">
                {question.topic?.replace(/_/g, ' ') || question.difficulty || 'Target'}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => togglePinQuestion(question.id)}
                title={isPinned ? 'Remove from Pinned' : 'Pin question'}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-extrabold border-2 tactile-press cursor-pointer ${
                  isPinned
                    ? 'bg-[var(--accent)] text-[#0D120F] border-[#0D120F]'
                    : 'bg-[var(--card-bg)] border-[var(--ink-border)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isPinned ? 'fill-current' : ''}`} />
                <span className="hidden sm:inline">{isPinned ? 'Pinned' : 'Pin'}</span>
              </button>

              <button
                type="button"
                onClick={handleShareLink}
                title="Share question link"
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-extrabold border-2 bg-[var(--card-bg)] border-[var(--ink-border)] text-[var(--text-muted)] hover:text-[var(--text-primary)] tactile-press cursor-pointer"
              >
                {isCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[var(--accent-strong)]" />
                    <span className="text-[var(--accent-strong)]">Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Share</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleExportImage}
                disabled={isExporting}
                title="Download question card as PNG"
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-extrabold border-2 bg-[var(--card-bg)] border-[var(--ink-border)] text-[var(--text-muted)] hover:text-[var(--text-primary)] tactile-press disabled:opacity-50 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isExporting ? 'Saving...' : 'Image'}</span>
              </button>

              {onOpenReportModal && (
                <button
                  type="button"
                  onClick={onOpenReportModal}
                  title="Report question issue"
                  className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-bold border-2 border-transparent hover:border-[var(--danger)] text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)] transition-colors cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {hasPassage ? (
          <div className="w-full space-y-4">
            {/* Dedicated Reading Passage Header Bar */}
            <div className="nb-card rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="nb-sticker">READING PASSAGE</span>
                <span className="font-mono text-[11px] font-bold text-[var(--text-muted)] uppercase">
                  {passageParagraphs.length} {passageParagraphs.length === 1 ? 'Paragraph' : 'Paragraphs'}
                </span>
              </div>

              <div className="flex items-center gap-1 border-2 border-[var(--ink-border)] rounded-lg overflow-hidden bg-[var(--panel-subtle)] font-mono text-[11px] font-extrabold">
                {(['sm', 'base', 'lg'] as const).map((sz, i) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setRcFontSize(sz)}
                    className={`px-2.5 py-1 cursor-pointer transition-colors ${
                      i > 0 ? 'border-l-2 border-[var(--ink-border)]' : ''
                    } ${
                      rcFontSize === sz
                        ? 'bg-[var(--accent)] text-[#0D120F]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                    title={`Font size: ${sz}`}
                  >
                    {sz === 'sm' ? 'A-' : sz === 'base' ? 'A' : 'A+'}
                  </button>
                ))}
              </div>
            </div>

            <div className="nb-card rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="font-mono text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                [ Click any paragraph to highlight it while checking answers ]
              </div>
              {passageParagraphs.map((para, pIdx) => {
                const isLit = highlightedPara === pIdx;
                return (
                  <div
                    key={pIdx}
                    role="button"
                    tabIndex={0}
                    onClick={() => setHighlightedPara(isLit ? null : pIdx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setHighlightedPara(isLit ? null : pIdx);
                      }
                    }}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-colors ${
                      isLit
                        ? 'bg-[var(--warm-soft)] border-[#0D120F] text-[#0D120F]'
                        : 'bg-[var(--card-bg)] border-transparent hover:bg-[var(--panel-subtle)] hover:border-[var(--ink-border)] text-[var(--text-primary)]'
                    }`}
                  >
                    <span
                      className={`px-1.5 py-0.5 rounded border-2 border-[#0D120F] font-mono text-[10px] font-black shrink-0 mt-1 ${
                        isLit ? 'bg-[var(--warm)] text-[#0D120F]' : 'bg-[var(--panel-subtle)] text-[var(--text-primary)]'
                      }`}
                    >
                      P{pIdx + 1}
                    </span>
                    <p className={`${rcTextClass} font-medium whitespace-pre-line flex-1 min-w-0`}>
                      <MathText text={para} />
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <>
            <div className="w-full text-lg sm:text-[19px] text-[var(--text-primary)] font-semibold leading-relaxed">
              <MathText text={question.prompt || (comparisonQ ? comparisonQ.context : '')} />
            </div>

            {question.figure && (
              <div className="w-full max-w-lg space-y-2">
                <div className="flex items-center justify-between px-1 font-mono text-[11px] font-bold uppercase text-[var(--text-muted)]">
                  <span>Figure</span>
                  <span>Not drawn to scale</span>
                </div>
                <UniversalFigure figure={question.figure} className="min-h-[190px]" />
              </div>
            )}

            {isComparison && comparisonQ && (
              <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="nb-card rounded-2xl p-5 text-center">
                  <div className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[var(--accent-strong)] mb-2">
                    Column A
                  </div>
                  <div className="text-xl font-extrabold text-[var(--text-primary)]">
                    <MathText text={comparisonQ.columnA} />
                  </div>
                </div>
                <div className="nb-card rounded-2xl p-5 text-center">
                  <div className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[var(--warm)] mb-2">
                    Column B
                  </div>
                  <div className="text-xl font-extrabold text-[var(--text-primary)]">
                    <MathText text={comparisonQ.columnB} />
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Right Pane: Question (when Reading Mode), Choices & Walkthrough */}
      <div
        className={`${
          hasPassage
            ? `md:flex lg:w-[46%] ${rcMobileTab === 'passage' ? 'hidden md:flex' : 'flex'}`
            : 'lg:w-[50%] flex'
        } flex-1 flex-col justify-between overflow-y-auto p-5 sm:p-6 lg:p-8 space-y-5 bg-[var(--card-bg)]`}
      >
        <div className="space-y-4">
          {hasPassage && (
            <div className="space-y-3 pb-4 border-b-2 border-[var(--ink-border)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md border-2 border-[#0D120F] bg-[var(--accent)] text-[#0D120F] font-mono text-[11px] font-extrabold uppercase">
                    Verbal
                  </span>
                  <span className="px-2 py-0.5 rounded-md border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] font-mono text-[11px] font-bold">
                    Reading Comprehension
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => togglePinQuestion(question.id)}
                    className={`p-1.5 rounded-lg border-2 cursor-pointer ${
                      isPinned
                        ? 'bg-[var(--accent)] text-[#0D120F] border-[#0D120F]'
                        : 'bg-[var(--card-bg)] border-[var(--ink-border)] text-[var(--text-muted)]'
                    }`}
                    title={isPinned ? 'Unpin' : 'Pin'}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${isPinned ? 'fill-current' : ''}`} />
                  </button>
                  {onOpenReportModal && (
                    <button
                      type="button"
                      onClick={onOpenReportModal}
                      className="p-1.5 rounded-lg border-2 border-[var(--ink-border)] text-[var(--text-muted)] hover:text-[var(--danger)] cursor-pointer"
                      title="Report question"
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
              <div className="text-base sm:text-lg font-extrabold leading-snug text-[var(--text-primary)]">
                <MathText text={question.prompt || ''} />
              </div>
            </div>
          )}
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)] px-1">
            <span>Choose your answer</span>
            <span className="font-normal">Eye icon strikes out traps</span>
          </div>

          <CelebrationBurst active={mode === 'practice' && isChecked && Boolean(isCorrect)} />

          <div className="space-y-2.5">
            {options.map((option) => {
              const isEliminated = eliminatedOptions.includes(option.id);
              const isSelected = selectedOption === option.id;

              return (
                <motion.div
                  key={option.id}
                  whileHover={isEliminated ? undefined : { scale: 1.012, y: -1 }}
                  whileTap={isEliminated ? undefined : { scale: 0.985 }}
                  transition={BOUNCY_SPRING}
                  className={getOptionRowStyles(option.id)}
                  onClick={() => {
                    if (!isEliminated && (!isChecked || mode === 'exam')) {
                      onSelectOption(option.id);
                    }
                  }}
                >
                  <div className="flex items-center gap-3.5 flex-1 min-w-0 pr-3">
                    <span className={getBadgeStyles(option.id)}>{option.id}</span>
                    <span
                      className={`text-base ${
                        isEliminated
                          ? 'line-through text-[var(--text-muted)]'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      <MathText text={option.text} />
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isChecked && mode === 'practice' && (
                      <>
                        {option.id === question.correctOption && (
                          <CheckCircle2 className="w-5 h-5 text-[var(--accent)]" />
                        )}
                        {isSelected && !isCorrect && (
                          <XCircle className="w-5 h-5 text-[var(--danger)]" />
                        )}
                      </>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleEliminate(option.id);
                      }}
                      title={isEliminated ? 'Restore choice' : 'Strike choice'}
                      className={`w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-xl border text-xs transition-colors tactile-press shrink-0 ${
                        isEliminated
                          ? 'bg-[var(--panel-subtle)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                          : 'bg-[var(--bg-primary)] text-[var(--text-muted)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {isEliminated ? (
                        <Undo2 className="w-3.5 h-3.5" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {mode === 'practice' && isChecked && (
            <SolutionWalkthrough
              shortcutLabel={speedShortcut ? '15-SEC SHORTCUT' : 'WALKTHROUGH'}
              shortcutText={speedShortcut || undefined}
              steps={
                derivationSteps.length > 0
                  ? derivationSteps.map((body, idx) => ({
                      title: `STEP ${idx + 1}`,
                      body,
                    }))
                  : [
                      {
                        title: 'ANSWER',
                        body: `Walkthrough coming soon. Correct answer is option ${question.correctOption}.`,
                      },
                    ]
              }
              correctValue={`${question.correctOption}) ${correctOptionText}`}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
