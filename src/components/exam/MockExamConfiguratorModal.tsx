'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Sliders, ChevronRight, Flame, Clock, Layers } from 'lucide-react';
import { TurtleMascot } from '@/components/ui/OwlLogo';
import { BrutalButton } from '@/components/ui/BrutalPrimitives';
import { BOUNCY_SPRING } from '@/components/ui/MotionPrimitives';

interface MockExamConfiguratorProps {
  isOpen: boolean;
  onClose: () => void;
}

const ALL_TOPICS = [
  { id: 'basics_and_founding', label: 'Foundations', category: 'Quant' as const },
  { id: 'ratio_and_proportions', label: 'Ratios & %', category: 'Quant' as const },
  { id: 'algebra', label: 'Algebra', category: 'Quant' as const },
  { id: 'geometry', label: 'Geometry', category: 'Quant' as const },
  { id: 'arithmetic', label: 'Word Problems', category: 'Quant' as const },
  { id: 'statistics', label: 'Statistics', category: 'Quant' as const },
  { id: 'probability', label: 'Probability', category: 'Quant' as const },
  { id: 'comparison', label: 'Comparisons', category: 'Quant' as const },
  { id: 'analogy', label: 'Analogies', category: 'Verbal' as const },
  { id: 'reading_comprehension', label: 'Reading Comp', category: 'Verbal' as const },
  { id: 'sentence_completion', label: 'Completion', category: 'Verbal' as const },
  { id: 'contextual_error', label: 'Contextual Error', category: 'Verbal' as const },
];

export const MockExamConfiguratorModal: React.FC<MockExamConfiguratorProps> = ({
  isOpen,
  onClose,
}) => {
  const router = useRouter();
  const [sections, setSections] = useState<number>(4);
  const [timePerSection, setTimePerSection] = useState<number>(25);
  const [difficulty, setDifficulty] = useState<'balanced' | 'foundation' | 'advanced'>('balanced');
  const [selectedTopics, setSelectedTopics] = useState<string[]>(ALL_TOPICS.map((t) => t.id));

  const toggleTopic = (id: string) => {
    if (selectedTopics.includes(id)) {
      if (selectedTopics.length > 1) {
        setSelectedTopics(selectedTopics.filter((t) => t !== id));
      }
    } else {
      setSelectedTopics([...selectedTopics, id]);
    }
  };

  const selectGroup = (group: 'all' | 'Quant' | 'Verbal') => {
    if (group === 'all') setSelectedTopics(ALL_TOPICS.map((t) => t.id));
    else setSelectedTopics(ALL_TOPICS.filter((t) => t.category === group).map((t) => t.id));
  };

  const handleStartExam = () => {
    const params = new URLSearchParams({
      mode: 'custom',
      sections: String(sections),
      time: String(timePerSection),
      difficulty,
      topics: selectedTopics.join(','),
      session: Date.now().toString(),
    });
    router.push(`/arena?${params.toString()}`);
    onClose();
  };

  const totalQs = sections * 24;
  const totalMins = sections * timePerSection;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={BOUNCY_SPRING}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl bg-[var(--card-bg)] border-2 border-[#0D120F] rounded-2xl shadow-[8px_8px_0px_#0D120F] overflow-hidden flex flex-col max-h-[90vh] text-[var(--text-primary)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b-2 border-[var(--ink-border)] bg-[var(--panel-subtle)]">
              <div className="flex items-center gap-3">
                <TurtleMascot variant="study" className="w-11 h-11 shrink-0" animateHover={false} />
                <div>
                  <h2 className="text-lg font-black uppercase tracking-tight">
                    Custom Mock Builder
                  </h2>
                  <p className="font-mono text-[11px] font-bold text-[var(--text-muted)]">
                    Every section = 11 Quant + 13 Verbal (24 Qs)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] hover:bg-[var(--accent-soft)] flex items-center justify-center cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* 1. Number of Sections */}
              <div className="space-y-2.5">
                <label className="font-mono text-xs font-black uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[var(--accent-strong)]" />
                  1. Number of Sections
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { count: 1, tag: 'Sprint' },
                    { count: 2, tag: 'Half Mock' },
                    { count: 3, tag: 'Extended' },
                    { count: 4, tag: 'Official' },
                  ].map((item) => {
                    const active = sections === item.count;
                    return (
                      <button
                        key={item.count}
                        type="button"
                        onClick={() => setSections(item.count)}
                        className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F] shadow-[4px_4px_0px_#0D120F]'
                            : 'bg-[var(--card-bg)] border-[var(--ink-border)] hover:bg-[var(--panel-subtle)]'
                        }`}
                      >
                        <div className="font-mono text-[10px] font-black uppercase opacity-80">
                          {item.tag}
                        </div>
                        <div className="text-base font-black leading-tight mt-0.5">
                          {item.count} {item.count === 1 ? 'Section' : 'Sections'}
                        </div>
                        <div className="font-mono text-[10px] font-bold mt-1">
                          {item.count * 24} Qs total
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Time per Section */}
              <div className="space-y-2.5">
                <label className="font-mono text-xs font-black uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[var(--warm)]" />
                  2. Time per Section
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { mins: 15, desc: 'Speedrun' },
                    { mins: 20, desc: 'Tight pace' },
                    { mins: 25, desc: 'Official' },
                    { mins: 30, desc: 'Relaxed' },
                  ].map((item) => {
                    const active = timePerSection === item.mins;
                    return (
                      <button
                        key={item.mins}
                        type="button"
                        onClick={() => setTimePerSection(item.mins)}
                        className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-[var(--warm)] border-[#0D120F] text-[#0D120F] shadow-[3px_3px_0px_#0D120F]'
                            : 'bg-[var(--card-bg)] border-[var(--ink-border)] hover:bg-[var(--panel-subtle)]'
                        }`}
                      >
                        <div className="text-sm font-black font-mono">{item.mins} min</div>
                        <div className="text-[10px] font-bold opacity-80">{item.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Difficulty */}
              <div className="space-y-2.5">
                <label className="font-mono text-xs font-black uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-rose-500" />
                  3. Difficulty Weight
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    { id: 'foundation' as const, label: 'Foundation', desc: 'Core warm-up items' },
                    { id: 'balanced' as const, label: 'Real Qiyas Mix', desc: 'Exam-day spread' },
                    { id: 'advanced' as const, label: '95+ Challenge', desc: 'Harder multi-step pool' },
                  ].map((item) => {
                    const active = difficulty === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setDifficulty(item.id)}
                        className={`p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F] shadow-[3px_3px_0px_#0D120F]'
                            : 'bg-[var(--card-bg)] border-[var(--ink-border)] hover:bg-[var(--panel-subtle)]'
                        }`}
                      >
                        <div className="text-xs font-black uppercase">{item.label}</div>
                        <div className="text-[11px] opacity-80 mt-0.5 font-medium">{item.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. All 12 GAT Topics */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="font-mono text-xs font-black uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-[var(--accent-strong)]" />
                    4. Topics ({selectedTopics.length}/12)
                  </label>
                  <div className="flex items-center gap-1.5 font-mono text-[10px] font-black uppercase">
                    {(['all', 'Quant', 'Verbal'] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => selectGroup(g)}
                        className="px-2 py-1 rounded border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] hover:bg-[var(--accent-soft)] cursor-pointer"
                      >
                        {g === 'all' ? 'All 12' : `${g} Only`}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ALL_TOPICS.map((topic) => {
                    const isChecked = selectedTopics.includes(topic.id);
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => toggleTopic(topic.id)}
                        className={`flex items-center justify-between p-2.5 rounded-xl border-2 text-xs text-left cursor-pointer transition-all ${
                          isChecked
                            ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--text-primary)] font-black'
                            : 'bg-[var(--card-bg)] border-[var(--ink-border)] text-[var(--text-muted)] font-semibold'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="truncate">{topic.label}</div>
                          <div className="font-mono text-[9px] uppercase opacity-75">
                            {topic.category}
                          </div>
                        </div>
                        <span
                          className={`w-4 h-4 rounded border border-[#0D120F] flex items-center justify-center shrink-0 ${
                            isChecked ? 'bg-[var(--accent)] text-[#0D120F]' : 'bg-[var(--card-bg)]'
                          }`}
                        >
                          {isChecked && <Check className="w-3 h-3" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-t-2 border-[var(--ink-border)] bg-[var(--panel-subtle)]">
              <div className="font-mono text-xs font-extrabold">
                <span className="text-[var(--accent-strong)]">{sections} Sec</span>
                {' · '}
                <span>{totalQs} Qs</span>
                {' · '}
                <span>{totalMins} min</span>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] text-xs font-black uppercase cursor-pointer"
                >
                  Cancel
                </button>
                <BrutalButton variant="split" onClick={handleStartExam}>
                  <span>Launch Custom Mock</span>
                  <ChevronRight className="w-4 h-4" />
                </BrutalButton>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
