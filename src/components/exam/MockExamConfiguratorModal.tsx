'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Sliders, ChevronRight, Flame } from 'lucide-react';
import { MockTargetIcon, TimerHourglassIcon, LearnBookIcon, ShieldLockIcon } from '@/components/ui/BrandIcons';
import { BOUNCY_SPRING } from '@/components/ui/MotionPrimitives';

interface MockExamConfiguratorProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MockExamConfiguratorModal: React.FC<MockExamConfiguratorProps> = ({
  isOpen,
  onClose,
}) => {
  const router = useRouter();
  const [simulationPreset, setSimulationPreset] = useState<'official' | 'lightweight' | 'custom'>('official');
  const [difficulty, setDifficulty] = useState<'balanced' | 'foundation' | 'hard'>('balanced');
  const [questionCount, setQuestionCount] = useState<number>(24);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState<number>(50);
  const [selectedTopics, setSelectedTopics] = useState<string[]>([
    'geom',
    'algebra',
    'speed_ratio',
    'analogy',
    'context_comp',
    'reading',
  ]);

  const toggleTopic = (id: string) => {
    if (selectedTopics.includes(id)) {
      if (selectedTopics.length > 1) {
        setSelectedTopics(selectedTopics.filter((t) => t !== id));
      }
    } else {
      setSelectedTopics([...selectedTopics, id]);
    }
  };

  const handleSelectPreset = (mode: 'official' | 'lightweight' | 'custom') => {
    setSimulationPreset(mode);
    if (mode === 'official' || mode === 'lightweight') {
      setQuestionCount(24);
      setTimeLimitMinutes(50);
      setDifficulty('balanced');
    }
  };

  const handleStartExam = () => {
    const params = new URLSearchParams({
      mode: simulationPreset,
      difficulty,
      count: questionCount.toString(),
      time: timeLimitMinutes.toString(),
      topics: selectedTopics.join(','),
      session: Date.now().toString(),
    });
    router.push(`/arena?${params.toString()}`);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 "
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={BOUNCY_SPRING}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl bg-[var(--card-bg)] border border-[var(--border-subtle)] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-[var(--text-primary)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/70">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
                  <ShieldLockIcon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold tracking-tight">Mock Exam Setup</h2>
                  <p className="text-xs text-[var(--text-muted)]">11 Quantitative &middot; 13 Verbal stratified draw</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-[var(--panel-subtle)] hover:bg-[var(--border-subtle)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] tactile-press"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Presets */}
              <div className="space-y-3">
                <label className="text-xs font-extrabold tracking-wider text-[var(--text-muted)] uppercase flex items-center gap-2">
                  <Sliders className="w-3.5 h-3.5 text-[var(--accent)]" />
                  1. Format
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[
                    {
                      id: 'official' as const,
                      title: 'Standard Qiyas Exam',
                      desc: '11 Quant (Sec 1) · 13 Verbal (Sec 2), non-reversible sections.',
                      meta: '50 min · 24 Qs',
                    },
                    {
                      id: 'lightweight' as const,
                      title: 'Balanced Checkup',
                      desc: 'Even round-robin draw across every lesson topic.',
                      meta: '50 min · 24 Qs',
                    },
                    {
                      id: 'custom' as const,
                      title: 'Custom Focus',
                      desc: 'Filter difficulty and pick specific topics to emphasize.',
                      meta: 'Tailored',
                    },
                  ].map((p) => {
                    const active = simulationPreset === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleSelectPreset(p.id)}
                        className={`p-4 rounded-2xl border-2 text-left transition-all tactile-press flex flex-col justify-between gap-3 ${
                          active
                            ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--text-primary)]'
                            : 'bg-[var(--bg-primary)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent)]/40'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-sm font-extrabold">{p.title}</span>
                            {active && (
                              <span className="w-5 h-5 rounded-full bg-[var(--accent)] text-white flex items-center justify-center shrink-0">
                                <Check className="w-3 h-3" />
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[var(--text-muted)] leading-relaxed">{p.desc}</p>
                        </div>
                        <div className="flex items-center gap-2 text-[11px] font-mono font-bold text-[var(--accent)] pt-2 border-t border-[var(--border-subtle)]">
                          <TimerHourglassIcon className="w-3.5 h-3.5" />
                          <span>{p.meta}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Difficulty */}
              <div className="space-y-3">
                <label className="text-xs font-extrabold tracking-wider text-[var(--text-muted)] uppercase flex items-center gap-2">
                  <Flame className="w-3.5 h-3.5 text-[var(--warm)]" />
                  2. Difficulty
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    { id: 'foundation' as const, label: 'Foundation', desc: 'Core concepts & warm-up' },
                    { id: 'balanced' as const, label: 'Real Qiyas Mix', desc: 'Balanced exam-day spread' },
                    { id: 'hard' as const, label: '95+ Challenge', desc: 'Hard multi-step questions' },
                  ].map((item) => {
                    const active = difficulty === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setDifficulty(item.id)}
                        className={`p-3.5 rounded-2xl border-2 text-left tactile-press ${
                          active
                            ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                            : 'bg-[var(--bg-primary)] border-[var(--border-subtle)] hover:border-[var(--accent)]/40'
                        }`}
                      >
                        <div className="text-xs font-extrabold">{item.label}</div>
                        <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{item.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Topics */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-extrabold tracking-wider text-[var(--text-muted)] uppercase flex items-center gap-2">
                    <LearnBookIcon className="w-3.5 h-3.5 text-[var(--accent)]" />
                    3. Topics Included
                  </label>
                  <span className="text-xs font-mono text-[var(--text-muted)]">{selectedTopics.length} selected</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {[
                    { id: 'geom', label: 'Geometry & Angles', category: 'Quant' },
                    { id: 'algebra', label: 'Algebra & Powers', category: 'Quant' },
                    { id: 'speed_ratio', label: 'Ratios & Speed', category: 'Quant' },
                    { id: 'analogy', label: 'Analogies', category: 'Verbal' },
                    { id: 'context_comp', label: 'Completion', category: 'Verbal' },
                    { id: 'reading', label: 'Reading', category: 'Verbal' },
                  ].map((topic) => {
                    const isChecked = selectedTopics.includes(topic.id);
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => toggleTopic(topic.id)}
                        className={`flex items-center justify-between p-3 rounded-2xl border text-xs text-left tactile-press ${
                          isChecked
                            ? 'bg-[var(--accent-soft)] border-[var(--accent)]/40 text-[var(--text-primary)] font-bold'
                            : 'bg-[var(--bg-primary)] border-[var(--border-subtle)] text-[var(--text-muted)]'
                        }`}
                      >
                        <div>
                          <div className="font-bold">{topic.label}</div>
                          <div className="text-[10px] text-[var(--text-muted)]">{topic.category}</div>
                        </div>
                        <div
                          className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 ${
                            isChecked ? 'bg-[var(--accent)] text-white' : 'border border-[var(--border-subtle)]'
                          }`}
                        >
                          {isChecked && <Check className="w-3 h-3" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-t border-[var(--border-subtle)] bg-[var(--bg-primary)]/70">
              <div className="text-xs text-[var(--text-muted)] flex items-center gap-2">
                <MockTargetIcon className="w-4 h-4 text-[var(--accent)]" />
                <span>
                  <strong className="text-[var(--text-primary)]">24 Qs</strong> (11 Q &middot; 13 V) in{' '}
                  <strong className="text-[var(--text-primary)]">{timeLimitMinutes} min</strong>
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleStartExam}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-extrabold shadow-sm tactile-press"
                >
                  <span>Begin Exam</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
