'use client';

import React, { useState, useRef, useEffect } from 'react';
import { X, Maximize2, Minimize2, Move, Eye, EyeOff } from 'lucide-react';
import InkScratchpad from './InkScratchpad';

interface PortableWhiteboardProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PortableWhiteboard({ isOpen, onClose }: PortableWhiteboardProps) {
  const [mode, setMode] = useState<'window' | 'overlay'>('window');
  const [passThrough, setPassThrough] = useState(false);
  const [pos, setPos] = useState({ x: 32, y: 84 });
  const dragRef = useRef<{ dx: number; dy: number } | null>(null);

  useEffect(() => {
    const clampToViewport = () => {
      const maxX = Math.max(8, window.innerWidth - Math.min(window.innerWidth * 0.94, 640) - 8);
      const maxY = Math.max(64, window.innerHeight - 160);
      setPos((prev) => ({
        x: Math.max(8, Math.min(maxX, prev.x)),
        y: Math.max(64, Math.min(maxY, prev.y)),
      }));
    };
    clampToViewport();
    window.addEventListener('resize', clampToViewport);
    window.addEventListener('orientationchange', clampToViewport);
    return () => {
      window.removeEventListener('resize', clampToViewport);
      window.removeEventListener('orientationchange', clampToViewport);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const onHeaderDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mode === 'overlay') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };
  };

  const onHeaderMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || mode === 'overlay') return;
    setPos({
      x: Math.max(8, Math.min(window.innerWidth - 320, e.clientX - dragRef.current.dx)),
      y: Math.max(64, Math.min(window.innerHeight - 120, e.clientY - dragRef.current.dy)),
    });
  };

  const onHeaderUp = () => {
    dragRef.current = null;
  };

  if (mode === 'overlay') {
    return (
      <div className="fixed inset-0 z-50 flex flex-col pointer-events-none">
        <div className="pointer-events-auto flex items-center justify-between px-4 py-2 bg-[var(--card-bg)] border-b-2 border-[var(--ink-border)] shadow-[0_3px_0px_var(--shadow-ink)]">
          <div className="flex items-center gap-2 font-mono text-xs font-extrabold uppercase">
            <span className="w-2.5 h-2.5 bg-[var(--accent)] border border-[#0D120F]" />
            <span>Overlay Scratchpad</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPassThrough((p) => !p)}
              className="px-2.5 py-1 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] text-[11px] font-mono font-bold flex items-center gap-1 cursor-pointer"
            >
              {passThrough ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{passThrough ? 'Interact Page' : 'Draw Mode'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPassThrough(false);
                setMode('window');
              }}
              className="px-2.5 py-1 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] text-[11px] font-mono font-bold flex items-center gap-1 cursor-pointer"
            >
              <Minimize2 className="w-3.5 h-3.5" /> Window
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-7 h-7 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--danger-soft)] text-[var(--danger)] flex items-center justify-center cursor-pointer"
              aria-label="Close scratchpad"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className={`flex-1 ${passThrough ? 'pointer-events-none' : 'pointer-events-auto'}`}>
          <InkScratchpad transparent passThrough={passThrough} />
        </div>
      </div>
    );
  }

  return (
    <div
      style={{ left: pos.x, top: pos.y }}
      className="fixed z-50 w-[min(94vw,640px)] h-[min(58dvh,460px)] flex flex-col rounded-xl bg-[var(--card-bg)] border-2 border-[var(--ink-border)] shadow-[6px_6px_0px_var(--shadow-ink)] overflow-hidden"
    >
      <div
        onPointerDown={onHeaderDown}
        onPointerMove={onHeaderMove}
        onPointerUp={onHeaderUp}
        className="flex items-center justify-between px-3.5 py-2.5 bg-[var(--accent)] border-b-2 border-[#0D120F] text-[#0D120F] cursor-grab active:cursor-grabbing select-none touch-none"
      >
        <div className="flex items-center gap-2 font-mono text-xs font-extrabold uppercase tracking-wide">
          <Move className="w-3.5 h-3.5" />
          <span>Scratchpad</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMode('overlay')}
            title="Full screen overlay"
            className="w-7 h-7 rounded-md border-2 border-[#0D120F] bg-[var(--card-bg)] text-[#0D120F] flex items-center justify-center cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Close"
            className="w-7 h-7 rounded-md border-2 border-[#0D120F] bg-[var(--warm)] text-[#0D120F] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="flex-1 min-h-0">
        <InkScratchpad />
      </div>
    </div>
  );
}
