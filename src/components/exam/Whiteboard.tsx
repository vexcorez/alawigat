'use client';

import React from 'react';
import { X } from 'lucide-react';
import InkScratchpad from '@/components/whiteboard/InkScratchpad';

interface WhiteboardProps {
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

export default function Whiteboard({ isOpen, onClose, className = '' }: WhiteboardProps) {
  if (!isOpen) return null;

  return (
    <div
      className={`fixed bottom-4 right-4 z-50 w-[min(94vw,600px)] h-[430px] flex flex-col rounded-xl bg-[var(--card-bg)] border-2 border-[var(--ink-border)] shadow-[6px_6px_0px_var(--shadow-ink)] overflow-hidden ${className}`}
    >
      <div className="flex items-center justify-between px-4 py-2 bg-[var(--accent)] border-b-2 border-[#0D120F] text-[#0D120F]">
        <span className="font-mono text-xs font-extrabold uppercase tracking-wide">
          Question Scratchpad
        </span>
        <button
          type="button"
          onClick={onClose}
          className="w-7 h-7 rounded-md border-2 border-[#0D120F] bg-[var(--warm)] text-[#0D120F] flex items-center justify-center cursor-pointer"
          aria-label="Close scratchpad"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="flex-1 min-h-0">
        <InkScratchpad storageKey="alawigat_practice_scratchpad_v2" />
      </div>
    </div>
  );
}
