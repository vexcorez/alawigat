'use client';

import { X, BookOpen, Compass, Calculator } from 'lucide-react';
import MathText from '@/components/math/MathText';

interface FormulaSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function FormulaSheetModal({
  isOpen,
  onClose,
}: FormulaSheetModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65  animate-in fade-in">
      <div className="relative w-full max-w-3xl max-h-[85vh] flex flex-col bg-[var(--card-bg)] border-2 border-[var(--ink-border)] rounded-2xl shadow-2xl overflow-hidden text-[var(--text-primary)]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-2 border-[var(--ink-border)] bg-[var(--card-bg)]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[var(--panel-subtle)] text-[var(--text-primary)]">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)] tracking-tight">
                Quantitative Reference & Formula Sheet
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Geometric theorems, algebraic identities, and key shortcuts
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-[var(--text-primary)] hover:bg-[var(--panel-subtle)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-sm">
          {/* Section 1: Special Triangles */}
          <div className="rounded-2xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[var(--text-primary)]" />
              1. Special Right Triangles & Pythagorean Triples
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
              <div className="bg-[var(--card-bg)] p-4 rounded-xl border-2 border-[var(--ink-border)] shadow-xs">
                <span className="font-bold text-[var(--text-primary)] block mb-1">
                  <MathText text="$45^\circ - 45^\circ - 90^\circ$ Triangle:" />
                </span>
                <p className="text-[var(--text-muted)] mb-1">
                  <MathText text="Ratio: $1 : 1 : \sqrt{2}$" />
                </p>
                <div className="text-[var(--text-primary)] font-semibold">
                  <MathText text="$\text{Hypotenuse} = \text{Leg} \times \sqrt{2}$" />
                </div>
              </div>
              <div className="bg-[var(--card-bg)] p-4 rounded-xl border-2 border-[var(--ink-border)] shadow-xs">
                <span className="font-bold text-[var(--text-primary)] block mb-1">
                  <MathText text="$30^\circ - 60^\circ - 90^\circ$ Triangle:" />
                </span>
                <p className="text-[var(--text-muted)] mb-1">
                  <MathText text="Ratio: $1 : \sqrt{3} : 2$" />
                </p>
                <div className="text-[var(--text-primary)] font-semibold">
                  <MathText text="$\text{Hypotenuse} = 2 \times \text{Short Leg}$" />
                </div>
              </div>
              <div className="bg-[var(--card-bg)] p-4 rounded-xl border-2 border-[var(--ink-border)] shadow-xs md:col-span-2">
                <span className="font-bold text-[var(--text-primary)] block mb-1">
                  Famous Pythagorean Triples:
                </span>
                <p className="text-[var(--text-primary)] font-mono font-medium">
                  (3, 4, 5) &bull; (5, 12, 13) &bull; (8, 15, 17) &bull; (7, 24, 25)
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: Circles & Transversals */}
          <div className="rounded-2xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2">
              <Compass className="w-4 h-4 text-[var(--text-primary)]" />
              2. Circle Geometry & Transversals
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
              <div className="bg-[var(--card-bg)] p-4 rounded-xl border-2 border-[var(--ink-border)] shadow-xs">
                <span className="font-bold text-[var(--text-primary)] block mb-1">
                  Circle Area & Circumference:
                </span>
                <p className="text-[var(--text-primary)] font-semibold">
                  <MathText text="$\text{Area} = \pi r^2 \quad | \quad \text{Circumference} = 2\pi r$" />
                </p>
                <p className="text-[var(--text-muted)] mt-1">
                  <MathText text="Sum of central angles around any point $= 360^\circ$" />
                </p>
              </div>
              <div className="bg-[var(--card-bg)] p-4 rounded-xl border-2 border-[var(--ink-border)] shadow-xs">
                <span className="font-bold text-[var(--text-primary)] block mb-1">
                  Parallel Lines M-Rule:
                </span>
                <p className="text-[var(--text-primary)] font-semibold">
                  <MathText text="$\angle \text{Vertex} = \angle A + \angle B$" />
                </p>
                <p className="text-[var(--text-muted)] mt-1">
                  Sum of interior alternate angles equals vertex angle
                </p>
              </div>
            </div>
          </div>

          {/* Section 3: Exponents & Algebra */}
          <div className="rounded-2xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2">
              <Calculator className="w-4 h-4 text-[var(--text-primary)]" />
              3. Exponents & Algebraic Shortcuts
            </h3>
            <div className="space-y-3 text-xs">
              <div className="bg-[var(--card-bg)] p-4 rounded-xl border-2 border-[var(--ink-border)] shadow-xs">
                <span className="font-bold text-[var(--text-primary)] block mb-1">
                  Exponent Base Normalization:
                </span>
                <p className="text-[var(--text-primary)] font-semibold">
                  <MathText text="$8^{11} = (2^3)^{11} = 2^{33} \implies 2^{44} > 2^{33}$" />
                </p>
              </div>
              <div className="bg-[var(--card-bg)] p-4 rounded-xl border-2 border-[var(--ink-border)] shadow-xs">
                <span className="font-bold text-[var(--text-primary)] block mb-1">
                  Difference of Squares:
                </span>
                <p className="text-[var(--text-primary)] font-semibold">
                  <MathText text="$a^2 - b^2 = (a - b)(a + b)$" />
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-xs font-semibold rounded-xl nb-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] font-black transition-colors"
          >
            Close Reference Sheet
          </button>
        </div>
      </div>
    </div>
  );
}
