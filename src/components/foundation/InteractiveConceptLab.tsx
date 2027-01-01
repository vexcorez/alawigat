'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  SlidersHorizontal,
  RotateCcw,
  ArrowRight,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import type { InteractiveLabId } from '@/data/curriculum/types';
import { BOUNCY_SPRING } from '@/components/ui/MotionPrimitives';

export interface InteractiveLabMeta {
  id: InteractiveLabId;
  title: string;
  track: 'quantitative' | 'verbal';
  tag: string;
  description: string;
}

export const INTERACTIVE_LAB_CATALOG: InteractiveLabMeta[] = [
  {
    id: 'divisibility_number_lab',
    title: 'Divisibility, Primes & Factor Lab',
    track: 'quantitative',
    tag: 'FOUNDATIONS',
    description: 'Inspect any integer from 12 to 9,999: live 2-11 tests, prime factorization, factor count, and remainder ÷ 9.',
  },
  {
    id: 'fraction_benchmark_lab',
    title: 'Fraction Comparison & Bar Lab',
    track: 'quantitative',
    tag: 'FOUNDATIONS',
    description: 'Compare any two fractions visually using exact bars, decimals, percentages, and cross-multiplication.',
  },
  {
    id: 'exponent_rules',
    title: 'Exponents, Power Compare & Mod-4 Lab',
    track: 'quantitative',
    tag: 'FOUNDATIONS',
    description: 'Match prime bases, compare giant powers via GCD exponent reduction, and inspect units-digit cycles.',
  },
  {
    id: 'roots_radical_lab',
    title: 'Radicals & Root Estimation Lab',
    track: 'quantitative',
    tag: 'FOUNDATIONS',
    description: 'Extract the largest perfect square from any root and bracket its value between consecutive integers.',
  },
  {
    id: 'algebra_identity_lab',
    title: 'Algebra Identities & Reciprocal Lab',
    track: 'quantitative',
    tag: 'ALGEBRA',
    description: 'Verify difference of squares, square expansions, and the x + 1/x reciprocal trick numerically.',
  },
  {
    id: 'percent_change_lab',
    title: 'Successive & Reverse Percent Lab',
    track: 'quantitative',
    tag: 'RATIOS',
    description: 'Test stacked discounts/markups on 100 SAR and recover original prices after percentage changes.',
  },
  {
    id: 'special_triangles',
    title: 'Special Right Triangles Lab',
    track: 'quantitative',
    tag: 'GEOMETRY',
    description: 'Scale 30-60-90 and 45-45-90 right triangles and read exact radical side ratios live.',
  },
  {
    id: 'circle_angles',
    title: 'Central vs. Inscribed Angle Lab',
    track: 'quantitative',
    tag: 'GEOMETRY',
    description: 'Drag the central angle to watch the inscribed angle and intercepted arc respond immediately.',
  },
  {
    id: 'clock_angle_lab',
    title: 'Clock Hand Angle Simulator',
    track: 'quantitative',
    tag: 'APPLICATIONS',
    description: 'Set any hour and minute to see the live SVG clock hands, |30H - 5.5M|, and reflex flip.',
  },
  {
    id: 'stats_shift_lab',
    title: 'Mean, Median & Outlier Shift Lab',
    track: 'quantitative',
    tag: 'STATISTICS',
    description: 'Drag one outlier score and watch how Mean shifts while Median stays anchored.',
  },
  {
    id: 'analogy_bridge',
    title: 'Analogy Bridge & Direction Lab',
    track: 'verbal',
    tag: 'ANALOGIES',
    description: 'Practice locking relationship direction across 4 core Qiyas analogy pair types.',
  },
  {
    id: 'verbal_polarity_lab',
    title: 'Signal Word & Tone Flipper',
    track: 'verbal',
    tag: 'COMPLETION',
    description: 'Toggle between contrast and cause-effect pivots to see how sentence tone flips between positive (+) and negative (-).',
  },
];

function factorize(n: number): Array<{ p: number; exp: number }> {
  const out: Array<{ p: number; exp: number }> = [];
  let rem = Math.max(2, Math.floor(n));
  let d = 2;
  while (d * d <= rem) {
    if (rem % d === 0) {
      let exp = 0;
      while (rem % d === 0) {
        rem = Math.floor(rem / d);
        exp += 1;
      }
      out.push({ p: d, exp });
    }
    d = d === 2 ? 3 : d + 2;
  }
  if (rem > 1) out.push({ p: rem, exp: 1 });
  return out;
}

function gcdNum(a: number, b: number): number {
  let x = Math.abs(Math.floor(a));
  let y = Math.abs(Math.floor(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function DivisibilityNumberLab() {
  const [num, setNum] = useState(360);

  const safeNum = Math.max(12, Math.min(9999, Number.isFinite(num) ? Math.floor(num) : 360));
  const digits = String(safeNum).split('').map(Number);
  const digitSum = digits.reduce((a, b) => a + b, 0);
  const altSum = digits.reduce((acc, d, idx) => acc + (idx % 2 === 0 ? d : -d), 0);
  const factors = useMemo(() => factorize(safeNum), [safeNum]);
  const totalDivisors = factors.reduce((acc, f) => acc * (f.exp + 1), 1);
  const isPrime = factors.length === 1 && factors[0].exp === 1;
  const divisors = [2, 3, 4, 5, 6, 8, 9, 11];
  const presets = [101, 111, 210, 360, 1353, 2418];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setNum(p)}
              className={`px-2.5 py-1 rounded-lg border-2 font-mono text-xs font-black cursor-pointer transition-colors ${
                safeNum === p
                  ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F]'
                  : 'bg-[var(--panel-subtle)] border-[var(--ink-border)] text-[var(--text-primary)]'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 font-mono text-xs font-extrabold">
          <span>n =</span>
          <input
            type="number"
            min={12}
            max={9999}
            value={safeNum}
            onChange={(e) => setNum(Number(e.target.value))}
            className="w-24 px-2.5 py-1 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] font-mono font-black text-sm"
          />
        </label>
      </div>

      <input
        type="range"
        min={12}
        max={999}
        value={Math.min(999, safeNum)}
        onChange={(e) => setNum(Number(e.target.value))}
        className="w-full accent-[var(--accent)] cursor-pointer"
      />

      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
        {divisors.map((d) => {
          const ok = safeNum % d === 0;
          return (
            <div
              key={d}
              className={`p-2 rounded-xl border-2 text-center font-mono ${
                ok
                  ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F] shadow-[2px_2px_0px_#0D120F]'
                  : 'bg-[var(--panel-subtle)] border-[var(--ink-border)] text-[var(--text-muted)] opacity-65'
              }`}
            >
              <div className="text-[10px] font-bold">÷{d}</div>
              <div className="text-xs font-black">{ok ? 'YES' : 'NO'}</div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-mono">
        <div className="p-3 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)]">
          <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Digit & Alt Sum</div>
          <div className="font-black text-sm mt-0.5">
            Sum = {digitSum} (rem ÷ 9 = {safeNum % 9})
          </div>
          <div className="text-[11px] font-bold text-[var(--text-muted)]">Alt sum = {altSum}</div>
        </div>

        <div className="p-3 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)]">
          <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Prime Factorization</div>
          <div className="font-black text-sm mt-0.5 text-[var(--accent-strong)]">
            {isPrime
              ? `${safeNum} (PRIME)`
              : factors.map((f) => (f.exp > 1 ? `${f.p}^${f.exp}` : `${f.p}`)).join(' × ')}
          </div>
          <div className="text-[11px] font-bold text-[var(--text-muted)]">
            Distinct primes: {factors.length}
          </div>
        </div>

        <div className="p-3 rounded-xl border-2 border-[#0D120F] bg-[var(--warm)] text-[#0D120F]">
          <div className="text-[10px] font-bold uppercase">Total Positive Factors</div>
          <div className="font-black text-lg mt-0.5">{totalDivisors}</div>
          <div className="text-[11px] font-bold">
            ({factors.map((f) => `${f.exp}+1`).join(')(')})
          </div>
        </div>
      </div>
    </div>
  );
}

function FractionBenchmarkLab() {
  const [a, setA] = useState(5);
  const [b, setB] = useState(8);
  const [c, setC] = useState(2);
  const [d, setD] = useState(3);

  const val1 = a / b;
  const val2 = c / d;
  const leftCross = a * d;
  const rightCross = b * c;
  const winner = leftCross > rightCross ? 'Fraction A is larger' : leftCross < rightCross ? 'Fraction B is larger' : 'Both are equal';

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[
          { label: 'Fraction A', n: a, setN: setA, den: b, setDen: setB, val: val1, tone: 'bg-[var(--accent)]' },
          { label: 'Fraction B', n: c, setN: setC, den: d, setDen: setD, val: val2, tone: 'bg-[var(--warm)]' },
        ].map((item) => (
          <div key={item.label} className="p-4 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] space-y-3">
            <div className="flex items-center justify-between font-mono text-xs font-black uppercase">
              <span>{item.label}</span>
              <span>
                {item.n}/{item.den} = {(item.val * 100).toFixed(1)}%
              </span>
            </div>
            <div className="h-5 rounded-lg border-2 border-[#0D120F] bg-[var(--card-bg)] overflow-hidden">
              <div className={`h-full ${item.tone}`} style={{ width: `${Math.min(100, Math.max(0, item.val * 100))}%` }} />
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono font-bold">
              <label className="space-y-1">
                <span>Top: {item.n}</span>
                <input
                  type="range"
                  min={1}
                  max={item.den}
                  value={Math.min(item.n, item.den)}
                  onChange={(e) => item.setN(Number(e.target.value))}
                  className="w-full accent-[var(--accent)]"
                />
              </label>
              <label className="space-y-1">
                <span>Bottom: {item.den}</span>
                <input
                  type="range"
                  min={2}
                  max={16}
                  value={item.den}
                  onChange={(e) => {
                    const nextDen = Number(e.target.value);
                    item.setDen(nextDen);
                    if (item.n > nextDen) item.setN(nextDen);
                  }}
                  className="w-full accent-[var(--accent)]"
                />
              </label>
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 rounded-xl border-2 border-[#0D120F] bg-[var(--card-bg)] flex flex-wrap items-center justify-between gap-3 font-mono text-xs sm:text-sm">
        <span>
          Cross-multiply: <strong>{a} × {d} = {leftCross}</strong> vs. <strong>{b} × {c} = {rightCross}</strong>
        </span>
        <span className="px-3 py-1 rounded-lg bg-[var(--accent)] border-2 border-[#0D120F] text-[#0D120F] font-black uppercase text-xs">
          {winner}
        </span>
      </div>
    </div>
  );
}

function ExponentRulesLab() {
  const [tab, setTab] = useState<'prime' | 'compare' | 'cycle'>('prime');
  const [base, setBase] = useState<2 | 3>(2);
  const [p1, setP1] = useState(3);
  const [p2, setP2] = useState(2);

  const [mExp, setMExp] = useState(75);
  const [nExp, setNExp] = useState(100);
  const [digitBase, setDigitBase] = useState(7);
  const [digitExp, setDigitExp] = useState(2025);

  const comp = base === 2 ? 4 : 9;
  const reducedExp = p2 * 2;
  const totalExp = p1 + reducedExp;
  const result = Math.pow(base, totalExp);

  const g = gcdNum(mExp, nExp);
  const reducedA = Math.round(mExp / g);
  const reducedB = Math.round(nExp / g);
  const lhsVal = Math.pow(3, reducedA);
  const rhsVal = Math.pow(2, reducedB);

  const lastD = digitBase % 10;
  const cycle: number[] = [];
  let cur = lastD;
  for (let i = 0; i < 4; i++) {
    cycle.push(cur);
    cur = (cur * lastD) % 10;
  }
  const rem = digitExp % 4;
  const pos = rem === 0 ? 4 : rem;
  const unitsDigit = cycle[pos - 1];

  return (
    <div className="space-y-4">
      <div className="inline-flex flex-wrap gap-1.5 p-1 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] font-mono text-[11px] font-black uppercase">
        {[
          { id: 'prime', label: 'Prime Base' },
          { id: 'compare', label: 'Power Compare' },
          { id: 'cycle', label: 'Units Digit (Mod 4)' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as 'prime' | 'compare' | 'cycle')}
            className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
              tab === t.id
                ? 'bg-[var(--accent)] text-[#0D120F] border-2 border-[#0D120F]'
                : 'text-[var(--text-muted)] border-2 border-transparent'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'prime' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div className="inline-flex p-1 rounded-xl bg-[var(--panel-subtle)] border border-[var(--ink-border)] font-bold">
              {([2, 3] as const).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBase(b)}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer ${
                    base === b ? 'bg-[var(--card-bg)] text-[var(--text-primary)] font-black' : 'text-[var(--text-muted)]'
                  }`}
                >
                  Base {b} ({comp} = {b}²)
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 font-mono font-bold">
              <span>a = {p1}</span>
              <input type="range" min={1} max={4} value={p1} onChange={(e) => setP1(Number(e.target.value))} className="accent-[var(--accent)] w-20" />
            </label>
            <label className="flex items-center gap-2 font-mono font-bold">
              <span>b = {p2}</span>
              <input type="range" min={1} max={3} value={p2} onChange={(e) => setP2(Number(e.target.value))} className="accent-[var(--accent)] w-20" />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-center font-mono">
            <div className="p-3.5 rounded-xl bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)]">
              <div className="text-[10px] uppercase font-bold text-[var(--text-muted)]">Original</div>
              <div className="text-base font-black">{base}^{p1} × {comp}^{p2}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)]">
              <div className="text-[10px] uppercase font-bold text-[var(--text-muted)]">Same Base</div>
              <div className="text-base font-black text-[var(--accent-strong)]">{base}^{p1} × {base}^{reducedExp}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--accent)] border-2 border-[#0D120F] text-[#0D120F]">
              <div className="text-[10px] uppercase font-bold">Result</div>
              <div className="text-base font-black">{base}^{totalExp} = {result}</div>
            </div>
          </div>
        </div>
      )}

      {tab === 'compare' && (
        <div className="space-y-4">
          <p className="text-xs font-semibold text-[var(--text-muted)]">
            Divide both exponents by their GCD to shrink massive powers into mental math.
          </p>
          <div className="flex flex-wrap gap-4 text-xs font-mono font-bold">
            <label className="flex items-center gap-2">
              <span>3^m (m={mExp})</span>
              <input type="range" min={15} max={90} step={15} value={mExp} onChange={(e) => setMExp(Number(e.target.value))} className="accent-[var(--accent)] w-28" />
            </label>
            <label className="flex items-center gap-2">
              <span>2^n (n={nExp})</span>
              <input type="range" min={20} max={120} step={20} value={nExp} onChange={(e) => setNExp(Number(e.target.value))} className="accent-[var(--warm)] w-28" />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-center font-mono text-xs">
            <div className="p-3 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)]">
              <div className="text-[10px] uppercase text-[var(--text-muted)]">GCD({mExp}, {nExp})</div>
              <div className="text-lg font-black">{g}</div>
            </div>
            <div className="p-3 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)]">
              <div className="text-[10px] uppercase text-[var(--text-muted)]">3^{reducedA} vs 2^{reducedB}</div>
              <div className="text-base font-black">{lhsVal} vs {rhsVal}</div>
            </div>
            <div className="p-3 rounded-xl border-2 border-[#0D120F] bg-[var(--accent)] text-[#0D120F]">
              <div className="text-[10px] uppercase font-bold">Bigger Power</div>
              <div className="text-base font-black">
                {lhsVal > rhsVal ? `3^${mExp}` : lhsVal < rhsVal ? `2^${nExp}` : 'Equal'}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'cycle' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-4 text-xs font-mono font-bold">
            <label className="flex items-center gap-2">
              <span>Base digit: {digitBase}</span>
              <input type="range" min={2} max={9} value={digitBase} onChange={(e) => setDigitBase(Number(e.target.value))} className="accent-[var(--accent)] w-24" />
            </label>
            <label className="flex items-center gap-2">
              <span>Exponent:</span>
              <input
                type="number"
                min={1}
                max={9999}
                value={digitExp}
                onChange={(e) => setDigitExp(Math.max(1, Number(e.target.value) || 1))}
                className="w-24 px-2 py-1 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] font-mono font-black"
              />
            </label>
          </div>
          <div className="grid grid-cols-4 gap-2 font-mono text-center">
            {cycle.map((val, i) => {
              const active = i === pos - 1;
              return (
                <div
                  key={i}
                  className={`p-3 rounded-xl border-2 ${
                    active
                      ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F] shadow-[3px_3px_0px_#0D120F]'
                      : 'bg-[var(--panel-subtle)] border-[var(--ink-border)] text-[var(--text-muted)]'
                  }`}
                >
                  <div className="text-[10px] font-bold">r = {i + 1 === 4 ? '0 (4)' : i + 1}</div>
                  <div className="text-lg font-black">{val}</div>
                </div>
              );
            })}
          </div>
          <div className="p-3 rounded-xl bg-[var(--warm)] border-2 border-[#0D120F] text-[#0D120F] font-mono text-xs font-black">
            {digitExp} ÷ 4 gives remainder {rem} (use slot {pos}) =&gt; Units digit of {digitBase}^{digitExp} is {unitsDigit}
          </div>
        </div>
      )}
    </div>
  );
}

function RootsRadicalLab() {
  const [n, setN] = useState(72);
  let outside = 1;
  let inside = n;
  for (let k = Math.floor(Math.sqrt(n)); k >= 2; k--) {
    if (n % (k * k) === 0) {
      outside = k;
      inside = n / (k * k);
      break;
    }
  }
  const exact = Math.sqrt(n);
  const low = Math.floor(exact);
  const high = Math.ceil(exact);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {[18, 48, 50, 72, 98, 128].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setN(p)}
              className={`px-2.5 py-1 rounded-lg border-2 font-mono text-xs font-black cursor-pointer ${
                n === p ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F]' : 'bg-[var(--panel-subtle)] border-[var(--ink-border)]'
              }`}
            >
              √{p}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 font-mono text-xs font-black">
          <span>n = {n}</span>
          <input type="range" min={2} max={200} value={n} onChange={(e) => setN(Number(e.target.value))} className="accent-[var(--accent)] w-32" />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 font-mono text-center">
        <div className="p-3.5 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)]">
          <div className="text-[10px] uppercase font-bold text-[var(--text-muted)]">Largest Square Factor</div>
          <div className="text-base font-black mt-0.5">
            {outside * outside} × {inside}
          </div>
        </div>
        <div className="p-3.5 rounded-xl border-2 border-[#0D120F] bg-[var(--accent)] text-[#0D120F]">
          <div className="text-[10px] uppercase font-bold">Simplified Form</div>
          <div className="text-lg font-black mt-0.5">
            {inside === 1 ? `${outside}` : outside === 1 ? `√${n}` : `${outside}√${inside}`}
          </div>
        </div>
        <div className="p-3.5 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--warm-soft)]">
          <div className="text-[10px] uppercase font-bold text-[var(--text-muted)]">Between Integers</div>
          <div className="text-base font-black mt-0.5">
            {low === high ? `${low} (exact)` : `${low} < √${n} < ${high} (≈ ${exact.toFixed(2)})`}
          </div>
        </div>
      </div>
    </div>
  );
}

function AlgebraIdentityLab() {
  const [mode, setMode] = useState<'diff' | 'reciprocal'>('diff');
  const [a, setA] = useState(7);
  const [b, setB] = useState(3);
  const [k, setK] = useState(5);

  return (
    <div className="space-y-4">
      <div className="inline-flex gap-1.5 p-1 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] font-mono text-[11px] font-black uppercase">
        <button
          type="button"
          onClick={() => setMode('diff')}
          className={`px-3 py-1.5 rounded-lg cursor-pointer ${mode === 'diff' ? 'bg-[var(--accent)] text-[#0D120F] border-2 border-[#0D120F]' : 'text-[var(--text-muted)] border-2 border-transparent'}`}
        >
          a² - b² & (a+b)²
        </button>
        <button
          type="button"
          onClick={() => setMode('reciprocal')}
          className={`px-3 py-1.5 rounded-lg cursor-pointer ${mode === 'reciprocal' ? 'bg-[var(--accent)] text-[#0D120F] border-2 border-[#0D120F]' : 'text-[var(--text-muted)] border-2 border-transparent'}`}
        >
          x + 1/x Trick
        </button>
      </div>

      {mode === 'diff' ? (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-4 text-xs font-mono font-bold">
            <label className="flex items-center gap-2">
              <span>a = {a}</span>
              <input type="range" min={1} max={15} value={a} onChange={(e) => setA(Number(e.target.value))} className="accent-[var(--accent)] w-28" />
            </label>
            <label className="flex items-center gap-2">
              <span>b = {b}</span>
              <input type="range" min={1} max={12} value={b} onChange={(e) => setB(Number(e.target.value))} className="accent-[var(--warm)] w-28" />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
            <div className="p-3.5 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] space-y-1">
              <div className="text-[10px] font-black uppercase text-[var(--accent-strong)]">Difference of Squares</div>
              <div className="font-black text-sm">{a}² - {b}² = ({a}-{b})({a}+{b}) = {a - b} × {a + b} = {a * a - b * b}</div>
            </div>
            <div className="p-3.5 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] space-y-1">
              <div className="text-[10px] font-black uppercase text-[var(--accent-strong)]">Square of Sum</div>
              <div className="font-black text-sm">({a}+{b})² = {a * a} + {2 * a * b} + {b * b} = {(a + b) * (a + b)}</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <label className="flex items-center gap-3 text-xs font-mono font-bold">
            <span>If x + 1/x =</span>
            <span className="px-2 py-0.5 rounded bg-[var(--warm)] border-2 border-[#0D120F] text-[#0D120F] font-black">{k}</span>
            <input type="range" min={2} max={15} value={k} onChange={(e) => setK(Number(e.target.value))} className="accent-[var(--accent)] w-32" />
          </label>
          <div className="p-4 rounded-xl border-2 border-[#0D120F] bg-[var(--accent)] text-[#0D120F] font-mono text-sm font-black">
            x² + 1/x² = {k}² - 2 = {k * k} - 2 = {k * k - 2}
          </div>
        </div>
      )}
    </div>
  );
}

function PercentChangeLab() {
  const [p1, setP1] = useState(20);
  const [p2, setP2] = useState(-20);

  const afterFirst = 100 * (1 + p1 / 100);
  const finalPrice = afterFirst * (1 + p2 / 100);
  const netPct = finalPrice - 100;
  const naiveSum = p1 + p2;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-5 text-xs font-mono font-bold">
        <label className="flex items-center gap-2">
          <span>Step 1: {p1 >= 0 ? `+${p1}%` : `${p1}%`}</span>
          <input type="range" min={-50} max={50} step={5} value={p1} onChange={(e) => setP1(Number(e.target.value))} className="accent-[var(--accent)] w-28" />
        </label>
        <label className="flex items-center gap-2">
          <span>Step 2: {p2 >= 0 ? `+${p2}%` : `${p2}%`}</span>
          <input type="range" min={-50} max={50} step={5} value={p2} onChange={(e) => setP2(Number(e.target.value))} className="accent-[var(--warm)] w-28" />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-center font-mono text-xs">
        <div className="p-3.5 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)]">
          <div className="text-[10px] uppercase text-[var(--text-muted)]">Start Price</div>
          <div className="text-lg font-black">100 SAR</div>
        </div>
        <div className="p-3.5 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)]">
          <div className="text-[10px] uppercase text-[var(--text-muted)]">After Step 1</div>
          <div className="text-lg font-black">{afterFirst.toFixed(1)} SAR</div>
        </div>
        <div className="p-3.5 rounded-xl border-2 border-[#0D120F] bg-[var(--accent)] text-[#0D120F]">
          <div className="text-[10px] uppercase font-bold">Final Price</div>
          <div className="text-lg font-black">{finalPrice.toFixed(2)} SAR</div>
        </div>
      </div>

      <div className="p-3 rounded-xl bg-[var(--warm)] border-2 border-[#0D120F] text-[#0D120F] text-xs font-mono font-black">
        True Net Change: {netPct >= 0 ? `+${netPct.toFixed(1)}%` : `${netPct.toFixed(1)}%`} (Formula: {p1} + {p2} + ({p1}×{p2})/100) | Naive sum trap was {naiveSum >= 0 ? `+${naiveSum}%` : `${naiveSum}%`}
      </div>
    </div>
  );
}

function SpecialTrianglesLab() {
  const [variant, setVariant] = useState<'45_45_90' | '30_60_90'>('30_60_90');
  const [leg, setLeg] = useState(5);

  const is306090 = variant === '30_60_90';
  const shortVal = leg;
  const longVal = is306090 ? `${leg}√3` : `${leg}`;
  const longApprox = is306090 ? (leg * Math.sqrt(3)).toFixed(1) : `${leg}`;
  const hypVal = is306090 ? `${leg * 2}` : `${leg}√2`;
  const hypApprox = is306090 ? `${leg * 2}` : (leg * Math.sqrt(2)).toFixed(1);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] text-xs font-bold">
          {(['30_60_90', '45_45_90'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setVariant(t)}
              className={`relative px-3 py-1.5 rounded-lg z-10 transition-colors cursor-pointer ${
                variant === t ? 'text-[#0D120F]' : 'text-[var(--text-muted)]'
              }`}
            >
              {variant === t && (
                <motion.span
                  layoutId="triangle-lab-tab"
                  transition={BOUNCY_SPRING}
                  className="absolute inset-0 rounded-lg bg-[var(--accent)] border-2 border-[#0D120F] -z-10"
                />
              )}
              {t === '30_60_90' ? '30°-60°-90°' : '45°-45°-90°'}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-3 text-xs font-semibold text-[var(--text-muted)]">
          <span>Base leg x =</span>
          <span className="font-mono font-extrabold text-[var(--accent-strong)] text-sm w-6 text-center">
            {leg}
          </span>
          <input
            type="range"
            min={1}
            max={12}
            value={leg}
            onChange={(e) => setLeg(Number(e.target.value))}
            className="accent-[var(--accent)] w-28 sm:w-36 cursor-pointer"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
        <div className="rounded-2xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] blueprint-surface p-4 flex items-center justify-center">
          <svg viewBox="0 0 320 195" className="w-full max-w-[290px] h-auto select-none">
            <polygon
              points={is306090 ? '64,158 258,158 64,52' : '82,158 214,158 82,26'}
              fill="var(--accent-soft)"
              stroke="var(--accent-strong)"
              strokeWidth={2.5}
              strokeLinejoin="round"
            />
            <polyline
              points={is306090 ? '64,142 80,142 80,158' : '82,142 98,142 98,158'}
              fill="none"
              stroke="var(--warm)"
              strokeWidth={2}
            />
            <text x={is306090 ? 161 : 148} y={178} textAnchor="middle" fontSize="13" fontWeight="800" fill="var(--text-primary)">
              {longVal} {is306090 ? `≈ ${longApprox}` : ''}
            </text>
            <text x={is306090 ? 50 : 68} y={is306090 ? 108 : 96} textAnchor="end" fontSize="13" fontWeight="800" fill="var(--text-primary)">
              {shortVal}
            </text>
            <text x={is306090 ? 174 : 162} y={is306090 ? 94 : 84} textAnchor="start" fontSize="14" fontWeight="800" fill="var(--accent-strong)">
              {hypVal} {!is306090 ? `≈ ${hypApprox}` : ''}
            </text>
            <text x={is306090 ? 222 : 185} y={146} textAnchor="end" fontSize="11" fontWeight="700" fill="var(--warm)">
              {is306090 ? '30°' : '45°'}
            </text>
            <text x={is306090 ? 74 : 92} y={is306090 ? 84 : 62} fontSize="11" fontWeight="700" fill="var(--warm)">
              {is306090 ? '60°' : '45°'}
            </text>
          </svg>
        </div>

        <div className="space-y-2.5 text-xs">
          <div className="p-3 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] flex items-center justify-between">
            <span className="text-[var(--text-muted)] font-semibold">
              {is306090 ? 'Short leg (opp. 30°)' : 'Both legs (opp. 45°)'}
            </span>
            <span className="font-mono font-extrabold text-sm text-[var(--text-primary)]">{shortVal}</span>
          </div>
          <div className="p-3 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] flex items-center justify-between">
            <span className="text-[var(--text-muted)] font-semibold">
              {is306090 ? 'Long leg (opp. 60°)' : 'Second leg'}
            </span>
            <span className="font-mono font-extrabold text-sm text-[var(--text-primary)]">
              {longVal} <span className="text-[11px] font-medium text-[var(--text-muted)]">({longApprox})</span>
            </span>
          </div>
          <div className="p-3 rounded-xl bg-[var(--accent)] border-2 border-[#0D120F] text-[#0D120F] flex items-center justify-between">
            <span className="font-bold">Hypotenuse (opp. 90°)</span>
            <span className="font-mono font-extrabold text-sm">
              {hypVal} {!is306090 && <span className="text-[11px] font-medium">({hypApprox})</span>}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function CircleAnglesLab() {
  const [central, setCentral] = useState(80);
  const inscribed = central / 2;
  const cx = 140;
  const cy = 100;
  const r = 74;
  const halfRad = ((central / 2) * Math.PI) / 180;
  const pA = { x: cx - r * Math.sin(halfRad), y: cy + r * Math.cos(halfRad) };
  const pB = { x: cx + r * Math.sin(halfRad), y: cy + r * Math.cos(halfRad) };
  const pTop = { x: cx, y: cy - r };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-bold text-[var(--text-primary)]">
          Drag the central angle to watch the inscribed angle respond
        </span>
        <label className="flex items-center gap-3 text-xs font-semibold text-[var(--text-muted)]">
          <span>Central =</span>
          <span className="font-mono font-extrabold text-[var(--warm)] text-sm w-10 text-right">
            {central}°
          </span>
          <input
            type="range"
            min={20}
            max={160}
            step={2}
            value={central}
            onChange={(e) => setCentral(Number(e.target.value))}
            className="accent-[var(--warm)] w-32 sm:w-40 cursor-pointer"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
        <div className="rounded-2xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] blueprint-surface p-3 flex items-center justify-center">
          <svg viewBox="0 0 280 200" className="w-full max-w-[260px] h-auto select-none">
            <circle cx={cx} cy={cy} r={r} fill="var(--accent-soft)" stroke="var(--accent-strong)" strokeWidth={2.4} />
            <line x1={cx} y1={cy} x2={pA.x} y2={pA.y} stroke="var(--warm)" strokeWidth={2.2} />
            <line x1={cx} y1={cy} x2={pB.x} y2={pB.y} stroke="var(--warm)" strokeWidth={2.2} />
            <line x1={pTop.x} y1={pTop.y} x2={pA.x} y2={pA.y} stroke="var(--text-primary)" strokeWidth={2} />
            <line x1={pTop.x} y1={pTop.y} x2={pB.x} y2={pB.y} stroke="var(--text-primary)" strokeWidth={2} />
            <circle cx={cx} cy={cy} r={3.5} fill="var(--warm)" />
            <circle cx={pTop.x} cy={pTop.y} r={3.5} fill="var(--text-primary)" />
            <text x={cx} y={cy + 28} textAnchor="middle" fontSize="13" fontWeight="800" fill="var(--warm)">
              {central}°
            </text>
            <text x={pTop.x} y={pTop.y + 28} textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--text-primary)">
              {inscribed}°
            </text>
          </svg>
        </div>

        <div className="space-y-2.5 text-xs">
          <div className="p-3.5 rounded-xl border-2 border-[#0D120F] bg-[var(--warm)] text-[#0D120F] flex items-center justify-between">
            <span className="font-bold">Central angle (at O)</span>
            <span className="font-mono font-black text-base">{central}°</span>
          </div>
          <div className="p-3.5 rounded-xl border-2 border-[#0D120F] bg-[var(--accent)] text-[#0D120F] flex items-center justify-between">
            <span className="font-bold">Inscribed angle (½ × central)</span>
            <span className="font-mono font-black text-base">{inscribed}°</span>
          </div>
          <p className="text-[var(--text-muted)] leading-relaxed pt-1 font-medium">
            Both angles open to the exact same bottom arc, which also measures{' '}
            <strong className="font-mono text-[var(--text-primary)]">{central}°</strong>.
          </p>
        </div>
      </div>
    </div>
  );
}

function ClockAngleLab() {
  const [hour, setHour] = useState(3);
  const [minute, setMinute] = useState(30);

  const hourAngle = (hour % 12) * 30 + minute * 0.5;
  const minAngle = minute * 6;
  const rawDiff = Math.abs(hourAngle - minAngle);
  const smallerAngle = rawDiff > 180 ? 360 - rawDiff : rawDiff;

  const toXY = (deg: number, len: number) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x: 100 + len * Math.cos(rad), y: 100 + len * Math.sin(rad) };
  };
  const hEnd = toXY(hourAngle, 46);
  const mEnd = toXY(minAngle, 66);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-5 text-xs font-mono font-bold">
        <label className="flex items-center gap-2">
          <span>Hour: {hour}</span>
          <input type="range" min={1} max={12} value={hour} onChange={(e) => setHour(Number(e.target.value))} className="accent-[var(--accent)] w-24" />
        </label>
        <label className="flex items-center gap-2">
          <span>Minute: {String(minute).padStart(2, '0')}</span>
          <input type="range" min={0} max={55} step={5} value={minute} onChange={(e) => setMinute(Number(e.target.value))} className="accent-[var(--warm)] w-28" />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
        <div className="rounded-2xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] blueprint-surface p-3 flex items-center justify-center">
          <svg viewBox="0 0 200 200" className="w-44 h-44 select-none">
            <circle cx={100} cy={100} r={82} fill="var(--panel-subtle)" stroke="var(--ink-border)" strokeWidth={3} />
            {[12, 3, 6, 9].map((lbl, idx) => {
              const p = toXY(idx * 90, 68);
              return (
                <text key={lbl} x={p.x} y={p.y + 4} textAnchor="middle" fontSize="11" fontWeight="900" fill="var(--text-muted)">
                  {lbl}
                </text>
              );
            })}
            <line x1={100} y1={100} x2={hEnd.x} y2={hEnd.y} stroke="var(--text-primary)" strokeWidth={5} strokeLinecap="round" />
            <line x1={100} y1={100} x2={mEnd.x} y2={mEnd.y} stroke="var(--accent-strong)" strokeWidth={3} strokeLinecap="round" />
            <circle cx={100} cy={100} r={5} fill="var(--warm)" stroke="#0D120F" strokeWidth={2} />
          </svg>
        </div>

        <div className="space-y-2.5 text-xs font-mono">
          <div className="p-3 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)]">
            <div className="text-[10px] uppercase text-[var(--text-muted)]">Time</div>
            <div className="text-lg font-black">{hour}:{String(minute).padStart(2, '0')}</div>
          </div>
          <div className="p-3 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)]">
            <div className="text-[10px] uppercase text-[var(--text-muted)]">|30H - 5.5M|</div>
            <div className="text-sm font-black">|{30 * hour} - {5.5 * minute}| = {rawDiff}°</div>
          </div>
          <div className="p-3 rounded-xl border-2 border-[#0D120F] bg-[var(--accent)] text-[#0D120F]">
            <div className="text-[10px] uppercase font-bold">Smallest Angle</div>
            <div className="text-lg font-black">{smallerAngle}°</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatsShiftLab() {
  const [outlier, setOutlier] = useState(20);
  const baseScores = [10, 12, 14, 16, outlier];
  const sorted = [...baseScores].sort((x, y) => x - y);
  const mean = baseScores.reduce((a, b) => a + b, 0) / baseScores.length;
  const median = sorted[2];
  const baseMean = (10 + 12 + 14 + 16 + 20) / 5;

  return (
    <div className="space-y-4">
      <label className="flex flex-wrap items-center gap-3 text-xs font-mono font-bold">
        <span>Drag 5th value (outlier):</span>
        <span className="px-2 py-0.5 rounded bg-[var(--warm)] border-2 border-[#0D120F] text-[#0D120F] font-black">{outlier}</span>
        <input type="range" min={10} max={100} value={outlier} onChange={(e) => setOutlier(Number(e.target.value))} className="accent-[var(--accent)] w-44 cursor-pointer" />
      </label>

      <div className="flex flex-wrap gap-2 font-mono text-xs font-black">
        {sorted.map((val, idx) => (
          <span
            key={`${idx}-${val}`}
            className={`px-3 py-2 rounded-xl border-2 border-[#0D120F] ${
              idx === 2 ? 'bg-[var(--warm)] text-[#0D120F]' : val === outlier ? 'bg-[var(--accent)] text-[#0D120F]' : 'bg-[var(--panel-subtle)]'
            }`}
          >
            {val}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 font-mono text-center text-xs">
        <div className="p-3 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)]">
          <div className="text-[10px] uppercase text-[var(--text-muted)]">Mean</div>
          <div className="text-lg font-black">{mean.toFixed(1)}</div>
        </div>
        <div className="p-3 rounded-xl border-2 border-[#0D120F] bg-[var(--warm)] text-[#0D120F]">
          <div className="text-[10px] uppercase font-bold">Median (Unchanged!)</div>
          <div className="text-lg font-black">{median}</div>
        </div>
        <div className="p-3 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--accent-soft)]">
          <div className="text-[10px] uppercase text-[var(--text-muted)]">Shift vs 20</div>
          <div className="text-sm font-black">{(mean - baseMean >= 0 ? '+' : '')}{(mean - baseMean).toFixed(1)} (= {(outlier - 20)}/5)</div>
        </div>
      </div>
    </div>
  );
}

const ANALOGY_SETS = [
  { label: 'Cause -> Effect', a: 'VIRUS', b: 'ILLNESS', right: 'Carelessness : Error', wrong: 'Error : Carelessness', why: 'Carelessness causes an Error, matching Cause -> Effect.' },
  { label: 'Part -> Whole', a: 'PAGE', b: 'BOOK', right: 'Spoke : Wheel', wrong: 'Wheel : Spoke', why: 'A spoke is part of a wheel, matching Part -> Whole.' },
  { label: 'Tool -> Function', a: 'SCALPEL', b: 'CUT', right: 'Compass : Navigate', wrong: 'Map : Paper', why: 'A compass is used to navigate, matching Tool -> Function.' },
  { label: 'Degree / Intensity', a: 'WARM', b: 'SCORCHING', right: 'Damp : Soaked', wrong: 'Cold : Hot', why: 'Soaked is an extreme degree of damp, not an antonym.' },
];

function AnalogyBridgeLab() {
  const [pairIdx, setPairIdx] = useState(0);
  const [selected, setSelected] = useState<'right' | 'wrong' | null>(null);
  const pair = ANALOGY_SETS[pairIdx];

  return (
    <div className="space-y-3 text-xs">
      <div className="flex flex-wrap gap-1.5">
        {ANALOGY_SETS.map((item, i) => (
          <button
            key={item.label}
            type="button"
            onClick={() => {
              setPairIdx(i);
              setSelected(null);
            }}
            className={`px-2.5 py-1 rounded-lg border-2 font-mono text-[10px] font-black uppercase cursor-pointer ${
              pairIdx === i ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F]' : 'bg-[var(--panel-subtle)] border-[var(--ink-border)]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="p-3.5 rounded-2xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] flex flex-wrap items-center justify-center gap-2 font-bold text-sm">
        <span className="px-3 py-1 rounded-xl bg-[var(--card-bg)] border-2 border-[var(--ink-border)]">{pair.a}</span>
        <ArrowRight className="w-4 h-4 text-[var(--accent-strong)]" />
        <span className="px-3 py-1 rounded-xl bg-[var(--card-bg)] border-2 border-[var(--ink-border)]">{pair.b}</span>
        <span className="text-xs font-mono font-bold text-[var(--text-muted)] ml-2">({pair.label})</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setSelected('wrong')}
          className={`p-3 rounded-xl border-2 text-left font-bold flex items-center justify-between cursor-pointer ${
            selected === 'wrong'
              ? 'border-[#0D120F] bg-rose-500 text-white'
              : 'border-[var(--ink-border)] bg-[var(--card-bg)] hover:bg-[var(--panel-subtle)]'
          }`}
        >
          <span>{pair.wrong}</span>
          {selected === 'wrong' && <XCircle className="w-4 h-4 shrink-0" />}
        </button>

        <button
          type="button"
          onClick={() => setSelected('right')}
          className={`p-3 rounded-xl border-2 text-left font-bold flex items-center justify-between cursor-pointer ${
            selected === 'right'
              ? 'border-[#0D120F] bg-[var(--accent)] text-[#0D120F]'
              : 'border-[var(--ink-border)] bg-[var(--card-bg)] hover:bg-[var(--panel-subtle)]'
          }`}
        >
          <span>{pair.right}</span>
          {selected === 'right' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
        </button>
      </div>

      {selected === 'wrong' && (
        <p className="text-rose-600 dark:text-rose-400 font-bold">
          Trap caught: direction or relationship type does not match {pair.label}.
        </p>
      )}
      {selected === 'right' && (
        <p className="text-[var(--accent-strong)] font-bold">Correct: {pair.why}</p>
      )}
    </div>
  );
}

function VerbalPolarityLab() {
  const [pivot, setPivot] = useState<'contrast' | 'cause'>('contrast');

  return (
    <div className="space-y-3 text-xs sm:text-sm">
      <div className="inline-flex gap-1.5 p-1 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] font-mono text-[11px] font-black uppercase">
        <button
          type="button"
          onClick={() => setPivot('contrast')}
          className={`px-3 py-1.5 rounded-lg cursor-pointer ${pivot === 'contrast' ? 'bg-[var(--warm)] text-[#0D120F] border-2 border-[#0D120F]' : 'text-[var(--text-muted)] border-2 border-transparent'}`}
        >
          Contrast (Although / Despite)
        </button>
        <button
          type="button"
          onClick={() => setPivot('cause')}
          className={`px-3 py-1.5 rounded-lg cursor-pointer ${pivot === 'cause' ? 'bg-[var(--accent)] text-[#0D120F] border-2 border-[#0D120F]' : 'text-[var(--text-muted)] border-2 border-transparent'}`}
        >
          Cause / Effect (Because / Therefore)
        </button>
      </div>

      <div className="p-4 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] space-y-2 leading-relaxed">
        <p className="font-bold">
          {pivot === 'contrast' ? (
            <>
              <span className="px-1.5 py-0.5 rounded bg-[var(--warm)] text-[#0D120F] font-mono text-xs mr-1">Although</span>
              the team faced <span className="underline">severe delays (-)</span>, their final presentation was{' '}
              <span className="px-2 py-0.5 rounded bg-[var(--accent)] text-[#0D120F] font-black">remarkably polished (+)</span>.
            </>
          ) : (
            <>
              <span className="px-1.5 py-0.5 rounded bg-[var(--accent)] text-[#0D120F] font-mono text-xs mr-1">Because</span>
              the team faced <span className="underline">severe delays (-)</span>, their final presentation was{' '}
              <span className="px-2 py-0.5 rounded bg-rose-500 text-white font-black">rushed and incomplete (-)</span>.
            </>
          )}
        </p>
        <p className="text-xs font-mono font-bold text-[var(--text-muted)]">
          Rule: {pivot === 'contrast' ? 'Contrast pivots FLIP the tone (- becomes +).' : 'Cause/effect pivots KEEP the tone (- stays -).'}
        </p>
      </div>
    </div>
  );
}

export default function InteractiveConceptLab({ type }: { type: InteractiveLabId }) {
  const [resetKey, setResetKey] = useState(0);
  const meta = INTERACTIVE_LAB_CATALOG.find((l) => l.id === type);

  return (
    <section id="section-lab" className="nb-card rounded-2xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--accent-strong)]">
          <SlidersHorizontal className="w-4 h-4" />
          <span>Interactive Lab{meta ? ` // ${meta.title}` : ''}</span>
        </div>
        <button
          type="button"
          onClick={() => setResetKey((k) => k + 1)}
          className="inline-flex items-center gap-1 text-[11px] font-mono font-bold uppercase text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer tactile-press"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
      </div>

      <div key={resetKey}>
        {type === 'divisibility_number_lab' && <DivisibilityNumberLab />}
        {type === 'fraction_benchmark_lab' && <FractionBenchmarkLab />}
        {type === 'exponent_rules' && <ExponentRulesLab />}
        {type === 'roots_radical_lab' && <RootsRadicalLab />}
        {type === 'algebra_identity_lab' && <AlgebraIdentityLab />}
        {type === 'percent_change_lab' && <PercentChangeLab />}
        {type === 'special_triangles' && <SpecialTrianglesLab />}
        {type === 'circle_angles' && <CircleAnglesLab />}
        {type === 'clock_angle_lab' && <ClockAngleLab />}
        {type === 'stats_shift_lab' && <StatsShiftLab />}
        {type === 'analogy_bridge' && <AnalogyBridgeLab />}
        {type === 'verbal_polarity_lab' && <VerbalPolarityLab />}
      </div>
    </section>
  );
}
