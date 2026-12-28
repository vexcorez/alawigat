'use client';

import {
  Zap,
  CheckCircle2,
  XCircle,
  ListChecks,
  EyeOff,
  Undo2,
  Columns2,
  Scale,
} from 'lucide-react';
import type { ComparisonQuestion, OptionId, ExamMode } from '@/types/gat';
import { COMPARISON_OPTIONS } from '@/types/gat';
import MathText from '@/components/math/MathText';
import UniversalFigure from '@/components/geometry/UniversalFigure';
import { getQuestionExplanationSteps, getQuestionShortcut } from '@/lib/questionUtils';

interface ComparisonCardProps {
  question: ComparisonQuestion;
  mode: ExamMode;
  selectedOption: OptionId | null;
  eliminatedOptions: OptionId[];
  isChecked: boolean;
  isCorrect: boolean | null;
  showShortcut: boolean;
  onSelectOption: (optionId: OptionId) => void;
  onToggleEliminate: (optionId: OptionId) => void;
  onToggleShortcut: () => void;
}

export default function ComparisonCard({
  question,
  mode,
  selectedOption,
  eliminatedOptions,
  isChecked,
  isCorrect,
  showShortcut,
  onSelectOption,
  onToggleEliminate,
  onToggleShortcut,
}: ComparisonCardProps) {
  const steps = getQuestionExplanationSteps(question);
  const shortcut = getQuestionShortcut(question);
  function getOptionRowClasses(optionId: OptionId): string {
    const isEliminated = eliminatedOptions.includes(optionId);
    const isSelected = selectedOption === optionId;

    let base =
      'group relative flex items-center justify-between px-4 py-3.5 rounded-xl border-2 transition-all duration-150 text-left';

    if (isEliminated) {
      return `${base} border-slate-800 bg-slate-900/30 opacity-35 cursor-not-allowed`;
    }

    if (!isChecked || mode === 'exam') {
      if (isSelected) {
        return `${base} border-indigo-500 bg-indigo-500/15 shadow-[0_0_16px_rgba(99,102,241,0.2)] text-white`;
      }
      return `${base} border-slate-800/80 bg-[#101626]/80 hover:border-slate-700 hover:bg-[#151D33] text-slate-200 cursor-pointer`;
    }

    // Practice mode checked state
    if (optionId === question.correctOption) {
      return `${base} border-emerald-500 bg-emerald-500/15 shadow-[0_0_16px_rgba(16,185,129,0.2)] text-emerald-100`;
    }
    if (isSelected && !isCorrect) {
      return `${base} border-red-500 bg-red-500/15 shadow-[0_0_16px_rgba(239,68,68,0.2)] text-red-200`;
    }

    return `${base} border-slate-800/60 bg-slate-900/40 opacity-40`;
  }

  function getBadgeClasses(optionId: OptionId): string {
    const isEliminated = eliminatedOptions.includes(optionId);
    const isSelected = selectedOption === optionId;

    let base =
      'flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold transition-all shrink-0 font-mono';

    if (isEliminated) {
      return `${base} bg-slate-800 text-slate-500 line-through`;
    }

    if (!isChecked || mode === 'exam') {
      if (isSelected) {
        return `${base} bg-indigo-500 text-white shadow-sm`;
      }
      return `${base} bg-slate-800 text-slate-400 border border-slate-700 group-hover:text-slate-200 group-hover:border-slate-600`;
    }

    if (optionId === question.correctOption) {
      return `${base} bg-emerald-500 text-white shadow-sm`;
    }
    if (isSelected && !isCorrect) {
      return `${base} bg-red-500 text-white shadow-sm`;
    }
    return `${base} bg-slate-800 text-slate-500 border border-slate-700`;
  }

  return (
    <div className="flex-1 h-full min-h-0 flex flex-col lg:flex-row overflow-hidden">
      {/* ── Left Workspace: Context & Dual Technical Columns (48% width) ── */}
      <div className="lg:w-[48%] border-b lg:border-b-0 lg:border-r border-slate-800/80 bg-[#0C101C] p-6 lg:p-8 flex flex-col justify-center overflow-y-auto space-y-6">
        {/* Context Header */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-mono font-medium">
            <Scale className="w-3.5 h-3.5" />
            <span>Quantitative Comparison Task</span>
          </div>
          {question.context && (
            <div className="text-sm lg:text-base text-slate-300 font-normal leading-relaxed">
              <MathText text={question.context} />
            </div>
          )}
        </div>

        {/* Side-by-Side High-Contrast Column Boxes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Column A */}
          <div className="rounded-2xl border-2 border-indigo-500/40 bg-[#121829] p-5 shadow-lg flex flex-col items-center justify-center text-center min-h-[140px] relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-indigo-500 to-indigo-400" />
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-indigo-400 mb-3 font-mono">
              <Columns2 className="w-3.5 h-3.5" />
              <span>Column A</span>
            </div>
            <div className="text-2xl lg:text-3xl font-semibold text-white tracking-wide">
              <MathText text={question.columnA} />
            </div>
          </div>

          {/* Column B */}
          <div className="rounded-2xl border-2 border-cyan-500/40 bg-[#121829] p-5 shadow-lg flex flex-col items-center justify-center text-center min-h-[140px] relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-cyan-500 to-cyan-400" />
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-cyan-400 mb-3 font-mono">
              <Columns2 className="w-3.5 h-3.5" />
              <span>Column B</span>
            </div>
            <div className="text-2xl lg:text-3xl font-semibold text-white tracking-wide">
              <MathText text={question.columnB} />
            </div>
          </div>
        </div>

        {/* Optional Figure inside Comparison */}
        {question.figure && (
          <div className="rounded-xl border border-slate-800 bg-[#121829]/80 p-4 max-w-sm mx-auto w-full">
            <UniversalFigure figure={question.figure} className="max-h-[180px]" />
          </div>
        )}
      </div>

      {/* ── Right Workspace: Official Qiyas Options & CBT Eliminator ── */}
      <div className="lg:w-[52%] flex-1 flex flex-col justify-between overflow-y-auto p-6 lg:p-8 space-y-6">
        <div className="space-y-4">
          <div className="text-[11px] text-slate-400 font-mono uppercase tracking-wider px-1">
            Qiyas Standard Comparison Choices
          </div>

          <div className="space-y-3">
            {COMPARISON_OPTIONS.map((option) => {
              const isEliminated = eliminatedOptions.includes(option.id);
              const isSelected = selectedOption === option.id;

              return (
                <div
                  key={option.id}
                  className={getOptionRowClasses(option.id)}
                  onClick={() => {
                    if (!isEliminated && (!isChecked || mode === 'exam')) {
                      onSelectOption(option.id);
                    }
                  }}
                >
                  {/* Left: Badge & Text */}
                  <div className="flex items-center gap-3.5 flex-1 min-w-0 pr-3">
                    <span className={getBadgeClasses(option.id)}>
                      {option.id}
                    </span>
                    <span
                      className={`text-sm font-medium leading-snug ${
                        isEliminated
                          ? 'line-through text-slate-500'
                          : 'text-slate-200'
                      }`}
                    >
                      {option.text}
                    </span>
                  </div>

                  {/* Right: Feedback & Eliminator */}
                  <div className="flex items-center gap-2 shrink-0">
                    {/* Status Feedback in Practice mode */}
                    {isChecked && mode === 'practice' && (
                      <>
                        {option.id === question.correctOption && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        )}
                        {isSelected && !isCorrect && (
                          <XCircle className="w-5 h-5 text-red-400" />
                        )}
                      </>
                    )}

                    {/* Strikethrough / Eliminator Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleEliminate(option.id);
                      }}
                      title={
                        isEliminated
                          ? 'Restore choice'
                          : 'Eliminate / Strike choice'
                      }
                      className={`p-1.5 rounded-lg border text-xs transition-colors ${
                        isEliminated
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                          : 'bg-slate-800/80 text-slate-400 border-slate-700/60 hover:text-slate-200 hover:border-slate-600'
                      }`}
                    >
                      {isEliminated ? (
                        <Undo2 className="w-3.5 h-3.5" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Practice Mode Drawers */}
        {mode === 'practice' && isChecked && (
          <div className="pt-4 border-t border-slate-800/80 space-y-4 animate-in fade-in">
            {/* Speed Shortcut Accordion */}
            {showShortcut && shortcut && (
              <div className="rounded-xl border border-amber-500/40 bg-amber-950/20 p-4 text-xs text-amber-200/90 leading-relaxed shadow-lg">
                <div className="flex items-center gap-2 text-amber-400 font-bold mb-2">
                  <Zap className="w-4 h-4 fill-amber-400" />
                  <span>طريقة الحل السريع (Sub-30s Mental Math Rule)</span>
                </div>
                <div className="whitespace-pre-line">
                  <MathText text={shortcut} />
                </div>
              </div>
            )}

            {/* Step-by-step Proof Breakdown */}
            <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-4 text-xs text-cyan-100/90 leading-relaxed">
              <div className="flex items-center gap-2 text-cyan-400 font-bold mb-2.5">
                <ListChecks className="w-4 h-4" />
                <span>Step-by-Step Proof Breakdown</span>
              </div>
              <div className="space-y-1.5">
                {steps.map((step, idx) => (
                  <div key={idx} className="flex gap-2">
                    <span className="font-bold text-cyan-400 shrink-0">
                      {idx + 1}.
                    </span>
                    <div>
                      <MathText text={step} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
