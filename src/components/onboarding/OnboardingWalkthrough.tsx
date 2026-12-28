'use client';

import React, { useState, useEffect } from 'react';
import {
  Compass,
  Zap,
  BookOpen,
  PenTool,
  MessageSquare,
  ChevronRight,
  ChevronLeft,
  X,
  CheckCircle2,
  Sparkles,
  Target,
  Layers
} from 'lucide-react';
import OwlLogo from '@/components/ui/OwlLogo';

interface OnboardingWalkthroughProps {
  isOpen: boolean;
  onClose: () => void;
}

const ONBOARDING_STEPS = [
  {
    step: 1,
    title: 'Welcome to AlawiGAT',
    subtitle: 'Saudi Qiyas General Aptitude Excellence Platform',
    badge: 'Cognitive CBT Training',
    icon: Sparkles,
    color: 'from-zinc-900 to-zinc-800',
    description:
      'AlawiGAT is built to train your mental speed, pattern recognition, and test accuracy so you can hit your target score on Qiyas.',
    highlights: [
      'Comprehensive Quantitative & Verbal coverage',
      'Realistic computer-based testing (CBT) environment',
      'Instant feedback with 30-second mental shortcut rules',
    ],
  },
  {
    step: 2,
    title: 'Practice Drills & Mock Exam Arena',
    subtitle: 'Master the 30-Second Rule',
    badge: 'Drill System',
    icon: Zap,
    color: 'from-amber-600 to-amber-900',
    description:
      'Practice individual questions with timer pressure or enter the full Mock Exam Arena with timed sections and cognitive trap diagnostics.',
    highlights: [
      'Geometry figures rendered with vector precision',
      'Quantitative Comparison questions with column derivations',
      'Error categorization (Rush, Hesitation, Concept, Calculation, Trap)',
    ],
  },
  {
    step: 3,
    title: 'Foundation Library & Chapter Folders',
    subtitle: 'Structured Concept Guides',
    badge: 'Theory & Derivations',
    icon: BookOpen,
    color: 'from-emerald-600 to-emerald-900',
    description:
      'All lessons are now organized by Chapters and Sub-Topics (Geometry, Numbers & Powers, Verbal Analogies, Reading Comprehension).',
    highlights: [
      'Interactive KaTeX formulas and visual geometry proofs',
      'Take personal notes inside every lesson that save to your account',
      'Highlight key words and formulas directly on the article',
    ],
  },
  {
    step: 4,
    title: 'Portable Whiteboard & Screen Overlay',
    subtitle: 'Solve Anywhere on Screen',
    badge: 'Client-Side Scratchpad',
    icon: PenTool,
    color: 'from-cyan-600 to-cyan-900',
    description:
      'Never lose your scratch calculations. Toggle the Whiteboard anytime to write notes, sketch right triangles, or annotate questions directly.',
    highlights: [
      'Fullscreen Overlay: Draw directly on top of test questions',
      'Floating Scratchpad: Resizable draggable window for quick math',
      'Smooth Pen, Highlighter, Eraser, and Undo/Redo tools',
    ],
  },
  {
    step: 5,
    title: 'Discord Study Hub & Daily Questions',
    subtitle: 'Compete & Study With Top Scorers',
    badge: 'Community & Bot',
    icon: MessageSquare,
    color: 'from-[#5865F2] to-indigo-900',
    description:
      'Connect with other GAT students. Our Discord Bot posts daily Questions of the Day and study updates directly to the server.',
    highlights: [
      'Daily Question of the Day with community explanations',
      'Real-time leaderboards and accuracy tracking',
      'Direct curriculum updates and CBT strategy drops',
    ],
  },
];

export default function OnboardingWalkthrough({ isOpen, onClose }: OnboardingWalkthroughProps) {
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [dontShowAgain, setDontShowAgain] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('alawigat_onboarding_completed');
      if (stored === 'true') {
        setDontShowAgain(true);
      }
    } catch {}
  }, []);

  if (!isOpen) return null;

  const currentStep = ONBOARDING_STEPS[currentStepIdx];
  const isFirst = currentStepIdx === 0;
  const isLast = currentStepIdx === ONBOARDING_STEPS.length - 1;

  const handleFinish = () => {
    try {
      if (dontShowAgain) {
        localStorage.setItem('alawigat_onboarding_completed', 'true');
      }
    } catch {}
    onClose();
  };

  const handleNext = () => {
    if (isLast) {
      handleFinish();
    } else {
      setCurrentStepIdx((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (!isFirst) {
      setCurrentStepIdx((prev) => prev - 1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 dark:bg-black/75  animate-in fade-in duration-200">
      <div className="bg-[var(--card-bg)] dark:bg-[#121215] rounded-2xl border-2 border-[var(--ink-border)] shadow-2xl max-w-lg w-full overflow-hidden flex flex-col animate-in zoom-in-95 duration-200 relative">
        
        {/* Top Header Banner */}
        <div className={`p-6 sm:p-8 bg-gradient-to-br ${currentStep.color} text-white relative`}>
          <div className="flex items-center justify-between mb-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--card-bg)]/10  text-[11px] font-bold text-white border border-white/20">
              <currentStep.icon className="w-3.5 h-3.5" />
              <span>{currentStep.badge}</span>
            </div>

            <button
              type="button"
              onClick={handleFinish}
              className="p-1.5 rounded-full bg-black/20 hover:bg-black/40 text-white/80 hover:text-white transition-colors"
              title="Close Tutorial"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <h3 className="text-xl sm:text-2xl font-black tracking-tight leading-tight">
            {currentStep.title}
          </h3>
          <p className="text-xs text-white/80 font-medium mt-1">
            {currentStep.subtitle}
          </p>

          {/* Step Indicators */}
          <div className="flex items-center gap-1.5 mt-6">
            {ONBOARDING_STEPS.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentStepIdx(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === currentStepIdx
                    ? 'w-8 bg-[var(--card-bg)]'
                    : idx < currentStepIdx
                    ? 'w-3 bg-[var(--card-bg)]/60'
                    : 'w-3 bg-[var(--card-bg)]/20'
                }`}
                title={`Step ${idx + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Body Content */}
        <div className="p-6 sm:p-8 space-y-6 text-[var(--text-primary)]">
          <p className="text-sm text-[var(--text-muted)] dark:text-zinc-300 leading-relaxed font-normal">
            {currentStep.description}
          </p>

          <div className="space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-[var(--text-muted)]">
              Key Features
            </div>
            {currentStep.highlights.map((h, i) => (
              <div key={i} className="flex items-start gap-2.5 text-xs text-[var(--text-primary)]">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span className="font-medium leading-relaxed">{h}</span>
              </div>
            ))}
          </div>

          {/* Don't show again toggle */}
          <label className="flex items-center gap-2 pt-2 text-xs text-[var(--text-muted)] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
              className="rounded border-zinc-300 text-[var(--text-primary)] focus:ring-zinc-900"
            />
            <span>Don't show this walkthrough automatically on launch</span>
          </label>
        </div>

        {/* Footer Navigation */}
        <div className="px-6 sm:px-8 py-4 bg-[var(--panel-subtle)] dark:bg-[var(--card-bg)]/[0.03] border-t border-b-2 border-[var(--ink-border)] flex items-center justify-between">
          <button
            type="button"
            onClick={handlePrev}
            disabled={isFirst}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors ${
              isFirst
                ? 'opacity-30 cursor-not-allowed text-zinc-400'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] dark:hover:text-white hover:bg-zinc-200/60 dark:hover:bg-[var(--card-bg)]/10'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <div className="text-xs font-semibold text-zinc-400 dark:text-[var(--text-muted)]">
            {currentStepIdx + 1} of {ONBOARDING_STEPS.length}
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="px-5 py-2.5 rounded-xl bg-zinc-900 dark:bg-[var(--card-bg)] hover:bg-zinc-800 dark:hover:bg-[var(--panel-subtle)] text-white dark:text-[var(--text-primary)] text-xs font-bold flex items-center gap-1.5 transition-all active:scale-[0.98] shadow-xs"
          >
            <span>{isLast ? "Let's Get Started!" : 'Next Step'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
}
