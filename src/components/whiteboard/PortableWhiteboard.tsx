'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  X,
  Maximize2,
  Minimize2,
  Move,
  Eye,
  EyeOff,
  PanelRight,
  PanelBottom,
  Minus,
  PenTool,
} from 'lucide-react';
import InkScratchpad from './InkScratchpad';

export type WhiteboardMode = 'window' | 'dock-right' | 'dock-bottom' | 'overlay';

interface PortableWhiteboardProps {
  isOpen: boolean;
  onClose: () => void;
  storageKey?: string;
  title?: string;
}

const MIN_W = 320;
const MIN_H = 280;

function getDefaultSize() {
  if (typeof window === 'undefined') return { w: 600, h: 450 };
  return {
    w: Math.max(MIN_W, Math.min(Math.round(window.innerWidth * 0.92), 600)),
    h: Math.max(MIN_H, Math.min(Math.round(window.innerHeight * 0.58), 450)),
  };
}

function getDefaultPos(size: { w: number; h: number }) {
  if (typeof window === 'undefined') return { x: 32, y: 84 };
  return {
    x: Math.max(8, Math.min(window.innerWidth - size.w - 16, window.innerWidth - size.w - 24)),
    y: Math.max(68, Math.min(window.innerHeight - size.h - 24, 84)),
  };
}

function clampWindow(
  pos: { x: number; y: number },
  size: { w: number; h: number }
): { pos: { x: number; y: number }; size: { w: number; h: number } } {
  if (typeof window === 'undefined') return { pos, size };
  const maxW = Math.max(MIN_W, Math.floor(window.innerWidth * 0.94));
  const maxH = Math.max(MIN_H, Math.floor(window.innerHeight * 0.85));
  const w = Math.max(MIN_W, Math.min(maxW, size.w));
  const h = Math.max(MIN_H, Math.min(maxH, size.h));
  const maxX = Math.max(8, window.innerWidth - Math.min(w, window.innerWidth - 16) - 8);
  const maxY = Math.max(64, window.innerHeight - 80);
  const x = Math.max(8, Math.min(maxX, pos.x));
  const y = Math.max(64, Math.min(maxY, pos.y));
  return { pos: { x, y }, size: { w, h } };
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"]'));
}

function readSavedMode(): WhiteboardMode {
  if (typeof window === 'undefined') return 'window';
  try {
    const saved = localStorage.getItem('alawi_wb_default_mode');
    if (saved === 'window' || saved === 'overlay' || saved === 'dock-right' || saved === 'dock-bottom') {
      return saved;
    }
  } catch {}
  return 'window';
}

export default function PortableWhiteboard({
  isOpen,
  onClose,
  storageKey = 'alawigat_ink_strokes_v1',
  title = 'Scratchpad',
}: PortableWhiteboardProps) {
  const [mode, setMode] = useState<WhiteboardMode>('window');
  const [minimized, setMinimized] = useState(false);
  const [passThrough, setPassThrough] = useState(false);
  const [size, setSize] = useState<{ w: number; h: number }>({ w: 600, h: 450 });
  const [pos, setPos] = useState<{ x: number; y: number }>({ x: 32, y: 84 });

  const initializedRef = useRef(false);
  const dragRef = useRef<{ pointerId: number; dx: number; dy: number } | null>(null);
  const resizeRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startW: number;
    startH: number;
  } | null>(null);

  // Initialize default size, position, and saved mode when opened
  useEffect(() => {
    if (!isOpen) return;
    setMinimized(false);
    setPassThrough(false);
    if (!initializedRef.current) {
      initializedRef.current = true;
      const defaultSize = getDefaultSize();
      const defaultPos = getDefaultPos(defaultSize);
      const clamped = clampWindow(defaultPos, defaultSize);
      setSize(clamped.size);
      setPos(clamped.pos);
    } else {
      setPos((prevPos) => {
        const next = clampWindow(prevPos, size);
        return next.pos;
      });
    }
    setMode(readSavedMode());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Listen for live default mode changes from SettingsModal
  useEffect(() => {
    const onModeChange = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail === 'window' || detail === 'overlay' || detail === 'dock-right' || detail === 'dock-bottom') {
        setMode(detail);
        setPassThrough(false);
        setMinimized(false);
      }
    };
    window.addEventListener('alawigat-wb-mode-change', onModeChange);
    return () => window.removeEventListener('alawigat-wb-mode-change', onModeChange);
  }, []);

  // Clamp window on viewport resize or tablet rotation
  useEffect(() => {
    if (!isOpen) return;
    const onViewportChange = () => {
      setSize((prevSize) => {
        let nextSize = prevSize;
        setPos((prevPos) => {
          const clamped = clampWindow(prevPos, prevSize);
          nextSize = clamped.size;
          return clamped.pos;
        });
        return nextSize;
      });
    };
    window.addEventListener('resize', onViewportChange);
    window.addEventListener('orientationchange', onViewportChange);
    return () => {
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('orientationchange', onViewportChange);
    };
  }, [isOpen]);

  // Close on Escape (skipping when focus is inside inputs/textareas)
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isEditableElement(e.target)) {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const stopPropagation = useCallback((e: React.PointerEvent) => {
    e.stopPropagation();
  }, []);

  if (!isOpen) return null;

  // Compact minimized pill in bottom-right without losing position, size, mode, or ink
  if (minimized) {
    return (
      <div className="fixed right-4 bottom-4 z-50 flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-[var(--accent)] border-2 border-[#0D120F] text-[#0D120F] shadow-[4px_4px_0px_#0D120F]">
        <button
          type="button"
          onClick={() => setMinimized(false)}
          className="flex items-center gap-1.5 font-mono text-xs font-extrabold uppercase tracking-wide cursor-pointer pr-1"
          aria-label="Expand scratchpad"
        >
          <PenTool className="w-3.5 h-3.5" />
          <span>{title}</span>
          <Maximize2 className="w-3.5 h-3.5 ml-0.5" />
        </button>
        <button
          type="button"
          onClick={onClose}
          title="Close scratchpad"
          aria-label="Close scratchpad"
          className="w-7 h-7 rounded-md border-2 border-[#0D120F] bg-[var(--warm)] text-[#0D120F] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  const onHeaderDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mode !== 'window') return;
    // Never steal pointer capture from header buttons or interactive controls
    if ((e.target as HTMLElement).closest('button, a, input, [data-no-drag]')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    dragRef.current = { pointerId: e.pointerId, dx: e.clientX - pos.x, dy: e.clientY - pos.y };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
  };

  const onHeaderMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || dragRef.current.pointerId !== e.pointerId || mode !== 'window') return;
    const clamped = clampWindow(
      { x: e.clientX - dragRef.current.dx, y: e.clientY - dragRef.current.dy },
      size
    );
    setPos(clamped.pos);
  };

  const onHeaderEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || dragRef.current.pointerId !== e.pointerId) return;
    dragRef.current = null;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {}
  };

  const onResizeDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mode !== 'window') return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.stopPropagation();
    e.preventDefault();
    resizeRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startW: size.w,
      startH: size.h,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
  };

  const onResizeMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!resizeRef.current || resizeRef.current.pointerId !== e.pointerId || mode !== 'window') return;
    const nextW = resizeRef.current.startW + (e.clientX - resizeRef.current.startX);
    const nextH = resizeRef.current.startH + (e.clientY - resizeRef.current.startY);
    const clamped = clampWindow(pos, { w: nextW, h: nextH });
    setSize(clamped.size);
    setPos(clamped.pos);
  };

  const onResizeEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!resizeRef.current || resizeRef.current.pointerId !== e.pointerId) return;
    resizeRef.current = null;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {}
  };

  const switchMode = (nextMode: WhiteboardMode) => {
    setPassThrough(false);
    setMode(nextMode);
  };

  const closeButton = (
    <button
      type="button"
      onClick={onClose}
      title="Close scratchpad (Esc)"
      aria-label="Close scratchpad"
      className="w-8 h-8 rounded-md border-2 border-[#0D120F] bg-[var(--warm)] text-[#0D120F] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] flex items-center justify-center cursor-pointer shrink-0"
    >
      <X className="w-4 h-4 stroke-[2.5]" />
    </button>
  );

  // Full-screen transparent overlay annotation mode
  if (mode === 'overlay') {
    return (
      <div className="fixed inset-0 z-50 flex flex-col pointer-events-none">
        <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2 bg-[var(--card-bg)] border-b-2 border-[var(--ink-border)] shadow-[0_3px_0px_var(--shadow-ink)]">
          <div className="flex items-center gap-2 font-mono text-xs font-extrabold uppercase">
            <span className="w-2.5 h-2.5 bg-[var(--accent)] border border-[#0D120F]" />
            <span>Overlay {title}</span>
          </div>
          <div className="flex items-center gap-1.5" onPointerDown={stopPropagation}>
            <button
              type="button"
              onClick={() => setPassThrough((p) => !p)}
              className="h-8 px-2.5 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] text-[11px] font-mono font-bold flex items-center gap-1 cursor-pointer"
            >
              {passThrough ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{passThrough ? 'Interact Page' : 'Draw Mode'}</span>
            </button>
            <button
              type="button"
              onClick={() => switchMode('window')}
              className="h-8 px-2.5 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] text-[11px] font-mono font-bold flex items-center gap-1 cursor-pointer"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Window</span>
            </button>
            <button
              type="button"
              onClick={() => setMinimized(true)}
              title="Minimize"
              aria-label="Minimize scratchpad"
              className="w-8 h-8 rounded-md border-2 border-[var(--ink-border)] bg-[var(--card-bg)] text-[var(--text-primary)] flex items-center justify-center cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            {closeButton}
          </div>
        </div>
        <div className={`flex-1 min-h-0 ${passThrough ? 'pointer-events-none' : 'pointer-events-auto'}`}>
          <InkScratchpad storageKey={storageKey} transparent passThrough={passThrough} />
        </div>
      </div>
    );
  }

  // Shared panel layout styles for floating window, right dock, and bottom dock
  let containerClass = '';
  let containerStyle: React.CSSProperties | undefined;

  if (mode === 'window') {
    containerClass =
      'fixed z-50 flex flex-col rounded-xl bg-[var(--card-bg)] border-2 border-[var(--ink-border)] shadow-[6px_6px_0px_var(--shadow-ink)] overflow-hidden';
    containerStyle = { left: pos.x, top: pos.y, width: size.w, height: size.h };
  } else if (mode === 'dock-right') {
    containerClass =
      'fixed top-16 right-0 bottom-0 z-50 w-[min(92vw,440px)] flex flex-col bg-[var(--card-bg)] border-l-2 border-t-2 border-[var(--ink-border)] shadow-[-4px_0_0px_var(--shadow-ink)] overflow-hidden';
  } else {
    containerClass =
      'fixed inset-x-2 sm:inset-x-4 bottom-2 z-50 h-[min(46dvh,380px)] flex flex-col rounded-xl bg-[var(--card-bg)] border-2 border-[var(--ink-border)] shadow-[4px_4px_0px_var(--shadow-ink)] overflow-hidden';
  }

  return (
    <div style={containerStyle} className={containerClass}>
      {/* Draggable Neo-Brutalist Header */}
      <div
        onPointerDown={onHeaderDown}
        onPointerMove={onHeaderMove}
        onPointerUp={onHeaderEnd}
        onPointerCancel={onHeaderEnd}
        className={`flex items-center justify-between gap-2 px-3 py-2 bg-[var(--accent)] border-b-2 border-[#0D120F] text-[#0D120F] select-none shrink-0 ${
          mode === 'window' ? 'cursor-grab active:cursor-grabbing touch-none' : ''
        }`}
      >
        <div className="flex items-center gap-2 font-mono text-xs font-extrabold uppercase tracking-wide min-w-0">
          <Move className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{title}</span>
        </div>

        <div className="flex items-center gap-1 shrink-0" onPointerDown={stopPropagation}>
          <button
            type="button"
            onClick={() => switchMode('window')}
            title="Floating Window"
            aria-label="Floating window mode"
            aria-pressed={mode === 'window'}
            className={`w-8 h-8 rounded-md border-2 border-[#0D120F] flex items-center justify-center cursor-pointer ${
              mode === 'window' ? 'bg-[#0D120F] text-[var(--accent)]' : 'bg-[var(--card-bg)] text-[#0D120F]'
            }`}
          >
            <Move className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => switchMode('dock-right')}
            title="Dock Right"
            aria-label="Dock scratchpad to right"
            aria-pressed={mode === 'dock-right'}
            className={`w-8 h-8 rounded-md border-2 border-[#0D120F] flex items-center justify-center cursor-pointer ${
              mode === 'dock-right' ? 'bg-[#0D120F] text-[var(--accent)]' : 'bg-[var(--card-bg)] text-[#0D120F]'
            }`}
          >
            <PanelRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => switchMode('dock-bottom')}
            title="Dock Bottom"
            aria-label="Dock scratchpad to bottom"
            aria-pressed={mode === 'dock-bottom'}
            className={`w-8 h-8 rounded-md border-2 border-[#0D120F] flex items-center justify-center cursor-pointer ${
              mode === 'dock-bottom' ? 'bg-[#0D120F] text-[var(--accent)]' : 'bg-[var(--card-bg)] text-[#0D120F]'
            }`}
          >
            <PanelBottom className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => switchMode('overlay')}
            title="Full screen overlay"
            aria-label="Full screen overlay mode"
            className="w-8 h-8 rounded-md border-2 border-[#0D120F] bg-[var(--card-bg)] text-[#0D120F] flex items-center justify-center cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setMinimized(true)}
            title="Minimize"
            aria-label="Minimize scratchpad"
            className="w-8 h-8 rounded-md border-2 border-[#0D120F] bg-[var(--card-bg)] text-[#0D120F] flex items-center justify-center cursor-pointer"
          >
            <Minus className="w-4 h-4" />
          </button>
          {closeButton}
        </div>
      </div>

      {/* Canvas Body */}
      <div className="flex-1 min-h-0">
        <InkScratchpad storageKey={storageKey} />
      </div>

      {/* Bottom-right corner resize handle in floating window mode */}
      {mode === 'window' && (
        <div
          role="separator"
          aria-label="Resize scratchpad"
          onPointerDown={onResizeDown}
          onPointerMove={onResizeMove}
          onPointerUp={onResizeEnd}
          onPointerCancel={onResizeEnd}
          className="absolute right-0 bottom-0 w-5 h-5 cursor-nwse-resize touch-none flex items-end justify-end p-0.5 select-none"
          title="Drag to resize"
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            className="text-[var(--ink-border)] opacity-70"
            aria-hidden="true"
          >
            <path d="M11 3L3 11M11 7L7 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      )}
    </div>
  );
}
