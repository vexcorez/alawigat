'use client';

import React, { useState, useEffect } from 'react';
import {
  Settings,
  Moon,
  Sun,
  Check,
  X,
  PenTool,
  Compass,
  CheckCircle2,
  CheckCheck,
  ShieldCheck,
  Trash2,
  AlertTriangle,
  Database,
  Lock,
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useQuestionStore } from '@/context/QuestionStore';
import { DiscordBrandIcon } from '@/components/ui/BrandIcons';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenWalkthrough?: () => void;
}

export default function SettingsModal({
  isOpen,
  onClose,
  onOpenWalkthrough,
}: SettingsModalProps) {
  const { theme, setTheme } = useTheme();
  const { attempts, answeredCount, pinnedQuestionIds, resetAllUserData } = useQuestionStore();

  const [activeTab, setActiveTab] = useState<'appearance' | 'whiteboard' | 'privacy' | 'account'>('appearance');
  const [whiteboardDefault, setWhiteboardDefault] = useState<'overlay' | 'window'>('overlay');
  const [accentFeedback, setAccentFeedback] = useState<string | null>(null);
  const [isConfirmEraseOpen, setIsConfirmEraseOpen] = useState(false);
  const [isErasing, setIsErasing] = useState(false);

  useEffect(() => {
    try {
      const savedWb = localStorage.getItem('alawi_wb_default_mode');
      if (savedWb === 'window' || savedWb === 'overlay') {
        setWhiteboardDefault(savedWb);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isConfirmEraseOpen) setIsConfirmEraseOpen(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isConfirmEraseOpen, onClose]);

  if (!isOpen) return null;

  const handleSelectWhiteboardMode = (mode: 'overlay' | 'window') => {
    setWhiteboardDefault(mode);
    try {
      localStorage.setItem('alawi_wb_default_mode', mode);
      window.dispatchEvent(new CustomEvent('alawigat-wb-mode-change', { detail: mode }));
      setAccentFeedback(`Default scratchpad set to ${mode === 'overlay' ? 'Screen Overlay' : 'Floating Window'}`);
      setTimeout(() => setAccentFeedback(null), 2500);
    } catch {}
  };

  const handleResetWhiteboardCanvas = () => {
    try {
      localStorage.removeItem('alawigat_whiteboard_data');
      localStorage.removeItem('alawigat_ink_strokes_v1');
      localStorage.removeItem('alawigat_practice_scratchpad_v2');
      window.dispatchEvent(new Event('alawigat-scratchpad-cleared'));
      setAccentFeedback('Scratchpad cache cleared.');
      setTimeout(() => setAccentFeedback(null), 2500);
    } catch {}
  };

  const handleExecuteDataErasure = async () => {
    setIsErasing(true);
    try {
      await resetAllUserData();
      setIsConfirmEraseOpen(false);
      setAccentFeedback('All study records and local cache erased.');
      setTimeout(() => setAccentFeedback(null), 3500);
    } catch {
      setAccentFeedback('Failed to erase all data. Please try again.');
      setTimeout(() => setAccentFeedback(null), 3000);
    } finally {
      setIsErasing(false);
    }
  };

  const tabs = [
    { id: 'appearance', label: 'Appearance', icon: Sun },
    { id: 'whiteboard', label: 'Scratchpad', icon: PenTool },
    { id: 'privacy', label: 'Privacy & Data', icon: ShieldCheck },
    { id: 'account', label: 'Community & Guide', icon: Compass },
  ] as const;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/65"
    >
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative w-full max-w-2xl nb-card-accent rounded-2xl overflow-hidden flex flex-col max-h-[90vh] text-[var(--text-primary)]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 bg-[var(--panel-subtle)] border-b-2 border-[var(--ink-border)] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[var(--accent)] border-2 border-[#0D120F] text-[#0D120F] flex items-center justify-center">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 id="settings-modal-title" className="text-base font-black uppercase tracking-tight">
                Settings
              </h2>
              <p className="font-mono text-[11px] text-[var(--text-muted)] font-bold">
                Theme, scratchpad, privacy & Discord community
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg border-2 border-transparent hover:border-[var(--ink-border)] hover:bg-[var(--card-bg)] cursor-pointer"
            title="Close Settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {accentFeedback && (
          <div className="mx-5 mt-3 px-3.5 py-2 rounded-xl bg-[var(--accent)] border-2 border-[#0D120F] text-[#0D120F] text-xs font-extrabold flex items-center gap-2">
            <CheckCheck className="w-4 h-4 shrink-0" />
            <span>{accentFeedback}</span>
          </div>
        )}

        {/* Neo-Brutalist Tabs */}
        <div className="px-5 sm:px-6 pt-4 pb-3 border-b-2 border-[var(--ink-border)] flex items-center gap-2 overflow-x-auto scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-2 font-mono text-[11px] font-extrabold uppercase whitespace-nowrap cursor-pointer transition-all ${
                  active
                    ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F] shadow-[2px_2px_0px_#0D120F]'
                    : 'bg-[var(--card-bg)] border-[var(--ink-border)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {activeTab === 'appearance' && (
            <div className="space-y-4">
              <div>
                <h3 className="font-mono text-xs font-extrabold uppercase tracking-wider mb-1">
                  Interface Theme
                </h3>
                <p className="text-xs text-[var(--text-muted)] font-medium">
                  Switch between Neo-Brutalist Daylight Paper and Dark Lab mode.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    id: 'light' as const,
                    label: 'Light Mode',
                    desc: 'Warm blueprint paper with high-contrast ink borders.',
                    icon: Sun,
                    bg: 'bg-[#F5F4EC]',
                    bar: 'bg-[#0D120F]',
                    sub: 'bg-[#0D120F]/25',
                  },
                  {
                    id: 'dark' as const,
                    label: 'Dark Mode',
                    desc: 'Deep carbon lab canvas with neon emerald accents.',
                    icon: Moon,
                    bg: 'bg-[#0B0F0D]',
                    bar: 'bg-[#F4F7F4]',
                    sub: 'bg-[#10E882]/40',
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = theme === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setTheme(opt.id)}
                      className={`p-4 rounded-xl border-2 text-left cursor-pointer transition-all ${
                        active
                          ? 'border-[#0D120F] bg-[var(--accent-soft)] shadow-[4px_4px_0px_var(--shadow-accent)]'
                          : 'border-[var(--ink-border)] bg-[var(--card-bg)] hover:bg-[var(--panel-subtle)]'
                      }`}
                    >
                      <div className={`rounded-lg border-2 border-[#0D120F] ${opt.bg} p-3 mb-3 space-y-2`}>
                        <div className="flex items-center gap-1.5 pb-1.5 border-b border-current/15">
                          <div className="w-2 h-2 rounded-full bg-[#10E882]" />
                          <div className="w-2 h-2 rounded-full bg-[#FACC15]" />
                          <div className="w-2 h-2 rounded-full bg-rose-500" />
                        </div>
                        <div className="flex items-center gap-2.5">
                          <img src="/turtle-logo.png" alt="AlawiGAT" className="w-7 h-7 object-contain" />
                          <div className="space-y-1 flex-1">
                            <div className={`w-16 h-2 rounded ${opt.bar}`} />
                            <div className={`w-24 h-1.5 rounded ${opt.sub}`} />
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 font-black text-sm">
                          <Icon className="w-4 h-4" />
                          <span>{opt.label}</span>
                        </div>
                        {active && (
                          <span className="w-5 h-5 rounded-md bg-[var(--accent)] border-2 border-[#0D120F] text-[#0D120F] flex items-center justify-center">
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] font-medium mt-1">
                        {opt.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'whiteboard' && (
            <div className="space-y-5">
              <div>
                <h3 className="font-mono text-xs font-extrabold uppercase tracking-wider mb-1">
                  Default Scratchpad Mode
                </h3>
                <p className="text-xs text-[var(--text-muted)] font-medium">
                  Choose whether the scratchpad opens full-screen or as a floating window.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    id: 'overlay' as const,
                    title: 'Screen Overlay',
                    desc: 'Sketch directly on top of questions and diagrams.',
                  },
                  {
                    id: 'window' as const,
                    title: 'Floating Window',
                    desc: 'Draggable scratchpad with pen and highlighter.',
                  },
                ].map((m) => {
                  const active = whiteboardDefault === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleSelectWhiteboardMode(m.id)}
                      className={`p-4 rounded-xl border-2 text-left cursor-pointer transition-all ${
                        active
                          ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F] shadow-[3px_3px_0px_#0D120F]'
                          : 'bg-[var(--card-bg)] border-[var(--ink-border)] hover:bg-[var(--panel-subtle)]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1 font-black text-xs uppercase">
                        <span>{m.title}</span>
                        {active && <Check className="w-4 h-4 stroke-[3]" />}
                      </div>
                      <p className={`text-[11px] font-medium ${active ? 'text-[#0D120F]/80' : 'text-[var(--text-muted)]'}`}>
                        {m.desc}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="pt-4 border-t-2 border-[var(--ink-border)] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-black uppercase">Clear Local Drawing Cache</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Removes saved scratchpad strokes from this browser.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleResetWhiteboardCanvas}
                  className="nb-btn px-3.5 py-2 rounded-lg bg-[var(--card-bg)] text-xs font-extrabold uppercase cursor-pointer"
                >
                  Reset Cache
                </button>
              </div>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-5">
              <div>
                <h3 className="font-mono text-xs font-extrabold uppercase tracking-wider mb-1">
                  Privacy & Data (Saudi PDPL & GDPR)
                </h3>
                <p className="text-xs text-[var(--text-muted)] font-medium">
                  Inspect your real stored study records or erase them anytime.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { label: 'Attempts Logged', val: Object.keys(attempts || {}).length, icon: Database },
                  { label: 'Total Solved', val: answeredCount, icon: CheckCircle2 },
                  { label: 'Pinned Qs', val: pinnedQuestionIds?.length || 0, icon: Lock },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div key={stat.label} className="p-3.5 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)]">
                      <div className="flex items-center gap-1.5 font-mono text-[10px] font-extrabold uppercase text-[var(--text-muted)] mb-1">
                        <Icon className="w-3.5 h-3.5" />
                        <span>{stat.label}</span>
                      </div>
                      <div className="text-2xl font-black font-mono">{stat.val}</div>
                    </div>
                  );
                })}
              </div>

              <div className="p-4 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--accent-soft)] space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-black uppercase">
                  <ShieldCheck className="w-4 h-4 text-[var(--accent-strong)]" />
                  <span>Zero-Tracker Guarantee</span>
                </div>
                <p className="text-[11px] font-medium leading-relaxed">
                  AlawiGAT never sells study records or injects ad trackers. Your attempts are protected by PostgreSQL Row Level Security (RLS).
                </p>
              </div>

              <div className="p-4 rounded-xl border-2 border-[var(--danger)] bg-[var(--danger-soft)] space-y-3">
                <div className="flex items-center gap-2 text-xs font-black uppercase text-[var(--danger)]">
                  <Trash2 className="w-4 h-4" />
                  <span>Permanent Data Erasure</span>
                </div>
                <p className="text-[11px] font-medium leading-relaxed">
                  Permanently wipe your question attempts, accuracy history, pinned questions, and scratchpad cache.
                </p>
                <button
                  type="button"
                  onClick={() => setIsConfirmEraseOpen(true)}
                  className="nb-btn px-4 py-2 rounded-lg bg-[var(--danger)] text-white text-xs font-black uppercase inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Erase All My Data</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'account' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-black uppercase">Interactive Platform Tour</div>
                  <div className="text-[11px] text-[var(--text-muted)] font-medium">
                    Quick walkthrough of questions, formulas, and scratchpad.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (onOpenWalkthrough) onOpenWalkthrough();
                  }}
                  className="nb-btn px-3.5 py-2 rounded-lg bg-[var(--accent)] text-[#0D120F] text-xs font-black uppercase inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Start Guide</span>
                </button>
              </div>

              <div className="p-4 rounded-xl border-2 border-[#0D120F] bg-[#5865F2]/10 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <DiscordBrandIcon className="w-10 h-10" />
                  <div>
                    <div className="text-xs font-black uppercase">AlawiGAT Discord Community</div>
                    <div className="text-[11px] text-[var(--text-muted)] font-medium">
                      Daily question drills, tips & study partners.
                    </div>
                  </div>
                </div>
                <a
                  href="https://discord.gg/ghSpugGnY9"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nb-btn px-4 py-2 rounded-lg bg-[#5865F2] text-white text-xs font-black uppercase shrink-0"
                >
                  Join Discord
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3.5 bg-[var(--panel-subtle)] border-t-2 border-[var(--ink-border)] flex items-center justify-between shrink-0">
          <div className="font-mono text-[11px] font-bold text-[var(--text-muted)]">
            Saved automatically
          </div>
          <button
            type="button"
            onClick={onClose}
            className="nb-btn px-5 py-1.5 rounded-lg bg-[var(--accent)] text-[#0D120F] text-xs font-black uppercase cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>

      {isConfirmEraseOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/75">
          <div className="w-full max-w-md nb-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--danger-soft)] border-2 border-[#0D120F] flex items-center justify-center text-[var(--danger)] shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black uppercase text-base">Permanently Erase All Data?</h3>
                <p className="font-mono text-[11px] text-[var(--text-muted)]">This cannot be undone.</p>
              </div>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsConfirmEraseOpen(false)}
                disabled={isErasing}
                className="nb-btn flex-1 py-2.5 rounded-xl bg-[var(--card-bg)] text-xs font-black uppercase cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteDataErasure}
                disabled={isErasing}
                className="nb-btn flex-1 py-2.5 rounded-xl bg-[var(--danger)] text-white text-xs font-black uppercase cursor-pointer disabled:opacity-50"
              >
                {isErasing ? 'Erasing...' : 'Yes, Erase'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
