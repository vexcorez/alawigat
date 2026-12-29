'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, ChevronLeft, Calendar, Mail } from 'lucide-react';
import { TurtleMascot } from '@/components/ui/OwlLogo';
import WelcomeLetterIntro from '@/components/onboarding/WelcomeLetterIntro';
import { BOUNCY_SPRING } from '@/components/ui/MotionPrimitives';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

export default function OnboardingPage() {
  const router = useRouter();
  const [showWelcomeLetter, setShowWelcomeLetter] = useState(true);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [targetScore, setTargetScore] = useState<string>('95');

  const defaultExamDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 45);
    return d.toISOString().split('T')[0];
  }, []);

  const [examDate, setExamDate] = useState<string>(defaultExamDate);
  const [focusAreas, setFocusAreas] = useState<string[]>([
    'quant_geometry',
    'speed_hacks',
    'verbal_analogy',
  ]);
  const [saving, setSaving] = useState(false);

  const daysRemaining = useMemo(() => {
    if (!examDate) return 45;
    const target = new Date(examDate).getTime();
    const diff = Math.ceil((target - Date.now()) / (1000 * 60 * 60 * 24));
    return Math.max(1, diff);
  }, [examDate]);

  const toggleFocusArea = (id: string) => {
    setFocusAreas((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleNext = async () => {
    if (step < 3) {
      setStep((prev) => (prev + 1) as 1 | 2 | 3);
      return;
    }

    setSaving(true);
    try {
      localStorage.setItem(
        'alawigat_user_onboarding',
        JSON.stringify({
          targetScore,
          examDate,
          focusAreas,
          completed: true,
          createdAt: Date.now(),
        })
      );
    } catch {}

    try {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          await supabase
            .from('profiles')
            .update({
              target_score: parseInt(targetScore, 10) || 95,
              exam_date: examDate,
              updated_at: new Date().toISOString(),
            })
            .eq('id', user.id);
        }
      }
    } catch {}

    router.push('/diagnostic');
  };

  const setPresetDays = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    setExamDate(d.toISOString().split('T')[0]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] nb-grid text-[var(--text-primary)] font-sans selection:bg-[var(--accent)] selection:text-[#0D120F]">
      {/* Header: borderless logo + Neo-Brutalist step bar */}
      <header className="h-16 px-4 sm:px-8 flex items-center justify-between border-b-2 border-[var(--ink-border)] bg-[var(--bg-primary)] sticky top-0 z-40">
        <Link href="/" className="inline-flex items-center shrink-0 tactile-press" aria-label="AlawiGAT Home">
          <TurtleMascot variant="logo" className="w-12 h-12" />
        </Link>

        {showWelcomeLetter ? (
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--warm)] text-[#0D120F] shadow-[2px_2px_0px_var(--shadow-ink)] font-mono text-[11px] font-black uppercase">
            <Mail className="w-3.5 h-3.5" />
            <span>Welcome Letter</span>
          </div>
        ) : (
          <div className="inline-flex items-center border-2 border-[var(--ink-border)] bg-[var(--card-bg)] rounded-xl overflow-hidden shadow-[2px_2px_0px_var(--shadow-ink)] font-mono text-[11px] font-extrabold uppercase">
            {[1, 2, 3].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => s <= step && setStep(s as 1 | 2 | 3)}
                className={`px-3 sm:px-4 py-1.5 transition-colors cursor-pointer ${
                  s > 1 ? 'border-l-2 border-[var(--ink-border)]' : ''
                } ${
                  step === s
                    ? 'bg-[var(--accent)] text-[#0D120F]'
                    : step > s
                    ? 'bg-[var(--warm)] text-[#0D120F]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                Step {s}
              </button>
            ))}
          </div>
        )}
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <AnimatePresence mode="wait">
          {showWelcomeLetter ? (
            <motion.div
              key="welcome-letter"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.2 }}
              className="w-full"
            >
              <WelcomeLetterIntro onContinue={() => setShowWelcomeLetter(false)} />
            </motion.div>
          ) : (
            <motion.div
              key={`step-${step}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={BOUNCY_SPRING}
              className="w-full max-w-xl nb-card-accent rounded-2xl p-6 sm:p-9 space-y-6"
            >
          <div className="text-center space-y-2.5">
            <TurtleMascot
              variant={step === 1 ? 'study' : step === 2 ? 'speed' : 'tutor'}
              className="w-20 h-20 mx-auto"
              animateHover={false}
            />
            <div>
              <span className="nb-sticker">STEP 0{step} // 03</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
              {step === 1 && 'What is your target GAT score?'}
              {step === 2 && 'When is your Qiyas exam?'}
              {step === 3 && 'Pick your priority focus areas'}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] font-medium">
              {step === 1 && 'We tune your daily drills and pacing to match your goal.'}
              {step === 2 && 'Your desk countdown adapts directly to this date.'}
              {step === 3 && 'Select the sections you want to sharpen first.'}
            </p>
          </div>

          {step === 1 && (
            <div className="space-y-3">
              {[
                { id: '80', label: '80 to 85 Score Goal', subtitle: 'Solid baseline for standard university admissions' },
                { id: '90', label: '90 to 94 Score Goal', subtitle: 'Competitive score for engineering and sciences' },
                { id: '95', label: '95+ Elite Percentile (Top 1%)', subtitle: 'Top tier target for medicine and scholarships' },
              ].map((item) => {
                const active = targetScore === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTargetScore(item.id)}
                    className={`w-full p-4 rounded-xl border-2 text-left flex items-center justify-between gap-3 cursor-pointer transition-all ${
                      active
                        ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F] shadow-[4px_4px_0px_#0D120F]'
                        : 'bg-[var(--card-bg)] border-[var(--ink-border)] text-[var(--text-primary)] hover:bg-[var(--panel-subtle)]'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="font-black text-sm">{item.label}</div>
                      <div className={`text-xs font-medium ${active ? 'text-[#0D120F]/80' : 'text-[var(--text-muted)]'}`}>
                        {item.subtitle}
                      </div>
                    </div>
                    <span
                      className={`w-6 h-6 rounded-md border-2 border-[#0D120F] flex items-center justify-center shrink-0 ${
                        active ? 'bg-[var(--card-bg)] text-[#0D120F]' : 'bg-transparent'
                      }`}
                    >
                      {active && <Check className="w-4 h-4 stroke-[3]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="p-4 sm:p-5 rounded-xl bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] space-y-3">
                <label className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[var(--text-primary)]" />
                  <span>Choose Your Exam Date</span>
                </label>
                <input
                  type="date"
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="w-full p-3 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] text-[var(--text-primary)] font-bold text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                />
                <div className="flex items-center justify-between text-xs font-bold pt-1">
                  <span className="text-[var(--text-muted)]">Study Runway:</span>
                  <span className="font-mono font-black bg-[var(--warm)] text-[#0D120F] px-2.5 py-1 rounded-md border-2 border-[#0D120F]">
                    {daysRemaining} Days Left
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: '30 Days', days: 30 },
                  { label: '60 Days', days: 60 },
                  { label: '90 Days', days: 90 },
                ].map((preset) => (
                  <button
                    key={preset.days}
                    type="button"
                    onClick={() => setPresetDays(preset.days)}
                    className={`p-3 rounded-xl border-2 font-mono text-xs font-extrabold uppercase cursor-pointer transition-all ${
                      daysRemaining === preset.days
                        ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F] shadow-[3px_3px_0px_#0D120F]'
                        : 'bg-[var(--card-bg)] border-[var(--ink-border)] text-[var(--text-primary)] hover:bg-[var(--panel-subtle)]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-2.5">
              {[
                { id: 'quant_geometry', label: 'Geometry & Spatial Theorems', category: 'QUANT' },
                { id: 'quant_algebra', label: 'Algebraic Manipulation & Functions', category: 'QUANT' },
                { id: 'speed_hacks', label: 'Mental Math & 15-Sec Shortcuts', category: 'SPEED' },
                { id: 'verbal_analogy', label: 'Verbal Analogies & Relationships', category: 'VERBAL' },
                { id: 'verbal_reading', label: 'Reading Comprehension Speed', category: 'VERBAL' },
              ].map((item) => {
                const active = focusAreas.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleFocusArea(item.id)}
                    className={`w-full p-3.5 rounded-xl border-2 text-left flex items-center justify-between gap-3 cursor-pointer transition-all ${
                      active
                        ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F] shadow-[3px_3px_0px_#0D120F]'
                        : 'bg-[var(--card-bg)] border-[var(--ink-border)] text-[var(--text-primary)] hover:bg-[var(--panel-subtle)]'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-sm">{item.label}</div>
                      <div className={`font-mono text-[10px] font-extrabold uppercase ${active ? 'text-[#0D120F]/75' : 'text-[var(--text-muted)]'}`}>
                        [ {item.category} ]
                      </div>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-md border-2 border-[#0D120F] flex items-center justify-center shrink-0 ${
                        active ? 'bg-[var(--card-bg)] text-[#0D120F]' : ''
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t-2 border-[var(--ink-border)] gap-3">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((prev) => (prev - 1) as 1 | 2 | 3)}
                className="nb-btn px-4 py-2.5 rounded-xl bg-[var(--card-bg)] text-[var(--text-primary)] text-xs font-extrabold uppercase inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowWelcomeLetter(true)}
                className="font-mono text-[11px] font-bold uppercase text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Re-open Alawi&apos;s letter</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              disabled={saving}
              className="nb-btn px-6 py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] text-xs sm:text-sm font-black uppercase inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>
                {saving
                  ? 'Saving...'
                  : step === 3
                  ? 'Start Adaptive Diagnostic'
                  : 'Continue'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
