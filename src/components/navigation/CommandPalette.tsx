'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Zap,
  Target,
  BookmarkCheck,
  Clock,
  Triangle,
  PenTool,
  ArrowRight,
  ShieldCheck,
  BookOpen,
  X,
  Layers,
  Settings,
  Moon,
  Sun
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

export interface CommandItem {
  id: string;
  category: 'Concept Drills' | 'Interactive Tools' | 'Drill Modes' | 'System & Preferences';
  label: string;
  subtitle?: string;
  icon: React.ElementType;
  action: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isVisualizerOpen, setIsVisualizerOpen] = useState(false);
  const [visualizerTab, setVisualizerTab] = useState<'clock' | 'triangles'>('clock');
  const [osShortcut, setOsShortcut] = useState<'⌘K' | 'Ctrl+K'>('Ctrl+K');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isMac = /(Mac|iPhone|iPod|iPad)/i.test(window.navigator.platform || window.navigator.userAgent);
      setOsShortcut(isMac ? '⌘K' : 'Ctrl+K');
    }
  }, []);

  const openVisualizer = useCallback((tab: 'clock' | 'triangles') => {
    setVisualizerTab(tab);
    setIsVisualizerOpen(true);
    onClose();
  }, [onClose]);

  const { theme, toggleTheme } = useTheme();

  const commands: CommandItem[] = [
    // ── System & Preferences ──
    {
      id: 'cmd-settings',
      category: 'System & Preferences',
      label: 'Open Settings & Preferences',
      subtitle: 'AlawiGAT Neo-Brutalist theme, scratchpad defaults & privacy',
      icon: Settings,
      action: () => {
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('open-gat-settings'));
        }
        onClose();
      },
    },
    {
      id: 'cmd-theme-toggle',
      category: 'System & Preferences',
      label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
      subtitle: `Currently in ${theme} mode. Instant Neo-Brutalist theme switch.`,
      icon: theme === 'dark' ? Sun : Moon,
      action: () => {
        toggleTheme();
        onClose();
      },
    },

    // ── Concept Drills ──
    {
      id: 'cmd-drill-triangles',
      category: 'Concept Drills',
      label: 'Drill: Special Triangles (45-45-90 & 30-60-90)',
      subtitle: 'Practice right triangle side ratios & Pythagorean triples',
      icon: Triangle,
      action: () => {
        router.push('/practice?topic=geometry');
        onClose();
      },
    },
    {
      id: 'cmd-drill-exponents',
      category: 'Concept Drills',
      label: 'Drill: Exponent Base Normalization',
      subtitle: 'Practice base reduction and exponent laws',
      icon: Zap,
      action: () => {
        router.push('/practice?topic=algebra');
        onClose();
      },
    },
    {
      id: 'cmd-drill-mrule',
      category: 'Concept Drills',
      label: 'Drill: Parallel Line M-Rule & Angles',
      subtitle: 'Practice interior/exterior angle transversals',
      icon: Layers,
      action: () => {
        router.push('/practice?topic=geometry');
        onClose();
      },
    },
    {
      id: 'cmd-drill-comparison',
      category: 'Concept Drills',
      label: 'Drill: Quantitative Comparison Columns',
      subtitle: 'Practice Column A vs Column B evaluation',
      icon: Target,
      action: () => {
        router.push('/practice?topic=comparison');
        onClose();
      },
    },

    // ── Interactive Tools ──
    {
      id: 'cmd-tool-clock',
      category: 'Interactive Tools',
      label: 'Open Clock-Angle Inspector',
      subtitle: 'Interactive hour/minute hand angle calculation tool',
      icon: Clock,
      action: () => openVisualizer('clock'),
    },
    {
      id: 'cmd-tool-sandbox',
      category: 'Interactive Tools',
      label: 'Open Triangle Sandbox',
      subtitle: 'Dynamic side scaling and radical geometry inspector',
      icon: Triangle,
      action: () => openVisualizer('triangles'),
    },
    {
      id: 'cmd-tool-whiteboard',
      category: 'Interactive Tools',
      label: 'Open Whiteboard Scratchpad',
      subtitle: 'Freehand canvas for solving calculations',
      icon: PenTool,
      action: () => {
        window.dispatchEvent(new Event('open-gat-scratchpad'));
        onClose();
      },
    },

    // ── Drill Modes ──
    {
      id: 'cmd-mode-strike',
      category: 'Drill Modes',
      label: 'Launch Surgical Strike (Mistakes)',
      subtitle: 'Instant focused session on unmastered missed questions',
      icon: BookmarkCheck,
      action: () => {
        router.push('/practice?mode=vault');
        onClose();
      },
    },
    {
      id: 'cmd-mode-analytics',
      category: 'Drill Modes',
      label: 'Open Analytics Engine',
      subtitle: 'View speed vs accuracy trade-offs & cognitive variable logs',
      icon: BookmarkCheck,
      action: () => {
        router.push('/analytics');
        onClose();
      },
    },
    {
      id: 'cmd-mode-cbt',
      category: 'Drill Modes',
      label: 'Start CBT Mock Exam',
      subtitle: 'Official Qiyas timed simulation mode',
      icon: Target,
      action: () => {
        router.push('/arena');
        onClose();
      },
    },
  ];

  // Filter commands by query
  const filtered = commands.filter((cmd) => {
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      cmd.label.toLowerCase().includes(q) ||
      (cmd.subtitle && cmd.subtitle.toLowerCase().includes(q)) ||
      cmd.category.toLowerCase().includes(q)
    );
  });

  // Handle keyboard arrow navigation inside modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev < filtered.length - 1 ? prev + 1 : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : filtered.length - 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filtered[selectedIndex]) {
          filtered[selectedIndex].action();
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filtered, selectedIndex, onClose]);

  // Reset selected index when query changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/65  animate-in fade-in duration-150 select-none">
          <div className="w-full max-w-2xl bg-[var(--card-bg)] border-2 border-[var(--ink-border)] rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-150">
            
            {/* Input Search Header */}
            <div className="px-5 py-4 border-b border-2 border-[var(--ink-border)] bg-[var(--card-bg)] flex items-center gap-3">
              <Search className="w-5 h-5 text-zinc-400 shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search commands, drills, tools... (${osShortcut})`}
                className="w-full text-sm font-medium text-[var(--text-primary)] bg-transparent placeholder:text-zinc-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-xl text-zinc-400 hover:text-[var(--text-primary)] hover:bg-[var(--panel-subtle)] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Command Options List */}
            <div className="max-h-96 overflow-y-auto p-3 space-y-4">
              {filtered.length > 0 ? (
                (['System & Preferences', 'Concept Drills', 'Interactive Tools', 'Drill Modes'] as const).map((cat) => {
                  const catItems = filtered.filter((item) => item.category === cat);
                  if (catItems.length === 0) return null;

                  return (
                    <div key={cat} className="space-y-1">
                      <div className="px-3 py-1 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                        {cat}
                      </div>

                      {catItems.map((cmd) => {
                        const globalIdx = filtered.indexOf(cmd);
                        const isSelected = globalIdx === selectedIndex;
                        const Icon = cmd.icon;

                        return (
                          <button
                            key={cmd.id}
                            type="button"
                            onClick={cmd.action}
                            onMouseEnter={() => setSelectedIndex(globalIdx)}
                            className={`w-full text-left p-3 rounded-2xl flex items-center justify-between transition-all ${
                              isSelected
                                ? 'bg-[var(--accent)] text-[#0D120F] border-2 border-[#0D120F] font-black shadow-xs'
                                : 'text-[var(--text-primary)] hover:bg-[var(--panel-subtle)]'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                                  isSelected ? 'bg-[var(--card-bg)]/10 text-white' : 'bg-[var(--panel-subtle)] text-[var(--text-primary)]'
                                }`}
                              >
                                <Icon className="w-4 h-4" />
                              </div>
                              <div>
                                <div className="text-xs font-bold leading-snug">{cmd.label}</div>
                                {cmd.subtitle && (
                                  <div
                                    className={`text-[11px] leading-tight ${
                                      isSelected ? 'text-zinc-300' : 'text-[var(--text-muted)]'
                                    }`}
                                  >
                                    {cmd.subtitle}
                                  </div>
                                )}
                              </div>
                            </div>

                            <ArrowRight
                              className={`w-4 h-4 transition-transform ${
                                isSelected ? 'text-white translate-x-0.5' : 'text-zinc-300 opacity-0'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  );
                })
              ) : (
                <div className="p-8 text-center text-xs text-zinc-400 font-medium">
                  No matching commands found for "{query}".
                </div>
              )}
            </div>

            {/* Footer Shortcut Legend */}
            <div className="px-5 py-3 border-t border-[var(--ink-border)] bg-[var(--panel-subtle)] flex items-center justify-between text-[11px] text-[var(--text-muted)] font-medium">
              <div className="flex items-center gap-4">
                <span><kbd className="px-1.5 py-0.5 rounded bg-[var(--card-bg)] border-2 border-[var(--ink-border)] font-mono text-[10px] text-[var(--text-primary)]">↑↓</kbd> Navigate</span>
                <span><kbd className="px-1.5 py-0.5 rounded bg-[var(--card-bg)] border-2 border-[var(--ink-border)] font-mono text-[10px] text-[var(--text-primary)]">↵</kbd> Select</span>
                <span><kbd className="px-1.5 py-0.5 rounded bg-[var(--card-bg)] border-2 border-[var(--ink-border)] font-mono text-[10px] text-[var(--text-primary)]">ESC</kbd> Close</span>
              </div>
              <span className="font-bold text-[var(--text-primary)]">GAT Prep Engine</span>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
