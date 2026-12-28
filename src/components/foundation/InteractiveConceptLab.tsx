'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { SlidersHorizontal, RotateCcw, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import type { InteractiveLabType } from '@/context/LessonStore';
import { BOUNCY_SPRING } from '@/components/ui/MotionPrimitives';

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
        <div className="inline-flex p-1 rounded-xl bg-[var(--panel-subtle)] text-xs font-bold">
          {(['30_60_90', '45_45_90'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setVariant(t)}
              className={`relative px-3 py-1.5 rounded-lg z-10 transition-colors ${
                variant === t ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
              }`}
            >
              {variant === t && (
                <motion.span
                  layoutId="triangle-lab-tab"
                  transition={BOUNCY_SPRING}
                  className="absolute inset-0 rounded-lg bg-[var(--card-bg)] border border-[var(--border-subtle)] shadow-xs -z-10"
                />
              )}
              {t === '30_60_90' ? '30°-60°-90°' : '45°-45°-90°'}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-3 text-xs font-semibold text-[var(--text-muted)]">
          <span>Base leg x =</span>
          <span className="font-mono font-extrabold text-[var(--accent)] text-sm w-6 text-center">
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
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card-bg)] blueprint-surface p-4 flex items-center justify-center">
          <svg viewBox="0 0 320 195" className="w-full max-w-[290px] h-auto select-none">
            <polygon
              points={is306090 ? '64,158 258,158 64,52' : '82,158 214,158 82,26'}
              fill="var(--accent-soft)"
              stroke="var(--accent)"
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
            <text x={is306090 ? 174 : 162} y={is306090 ? 94 : 84} textAnchor="start" fontSize="14" fontWeight="800" fill="var(--accent)">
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
          <div className="p-3 rounded-xl bg-[var(--panel-subtle)] flex items-center justify-between">
            <span className="text-[var(--text-muted)] font-semibold">
              {is306090 ? 'Short leg (opp. 30°)' : 'Both legs (opp. 45°)'}
            </span>
            <span className="font-mono font-extrabold text-sm text-[var(--text-primary)]">{shortVal}</span>
          </div>
          <div className="p-3 rounded-xl bg-[var(--panel-subtle)] flex items-center justify-between">
            <span className="text-[var(--text-muted)] font-semibold">
              {is306090 ? 'Long leg (opp. 60°)' : 'Second leg'}
            </span>
            <span className="font-mono font-extrabold text-sm text-[var(--text-primary)]">
              {longVal} <span className="text-[11px] font-medium text-[var(--text-muted)]">({longApprox})</span>
            </span>
          </div>
          <div className="p-3 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/20 flex items-center justify-between">
            <span className="text-[var(--accent)] font-bold">Hypotenuse (opp. 90°)</span>
            <span className="font-mono font-extrabold text-sm text-[var(--accent)]">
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
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card-bg)] blueprint-surface p-3 flex items-center justify-center">
          <svg viewBox="0 0 280 200" className="w-full max-w-[260px] h-auto select-none">
            <circle cx={cx} cy={cy} r={r} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={2.4} />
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
          <div className="p-3.5 rounded-xl bg-[var(--warm-soft)] flex items-center justify-between">
            <span className="font-semibold text-[var(--text-primary)]">Central angle (at O)</span>
            <span className="font-mono font-extrabold text-base text-[var(--warm)]">{central}°</span>
          </div>
          <div className="p-3.5 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/20 flex items-center justify-between">
            <span className="font-semibold text-[var(--accent)]">Inscribed angle (½ × central)</span>
            <span className="font-mono font-extrabold text-base text-[var(--accent)]">{inscribed}°</span>
          </div>
          <p className="text-[var(--text-muted)] leading-relaxed pt-1">
            Both angles open to the exact same bottom arc, which also measures{' '}
            <strong className="font-mono text-[var(--text-primary)]">{central}°</strong>.
          </p>
        </div>
      </div>
    </div>
  );
}

function ExponentRulesLab() {
  const [base, setBase] = useState<2 | 3>(2);
  const [p1, setP1] = useState(3);
  const [p2, setP2] = useState(2);

  const comp = base === 2 ? 4 : 9;
  const reducedExp = p2 * 2;
  const totalExp = p1 + reducedExp;
  const result = Math.pow(base, totalExp);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 text-xs">
        <div className="inline-flex p-1 rounded-xl bg-[var(--panel-subtle)] font-bold">
          {([2, 3] as const).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBase(b)}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                base === b
                  ? 'bg-[var(--card-bg)] text-[var(--text-primary)] border border-[var(--border-subtle)] shadow-xs'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              Base {b} ({comp} = {b}²)
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 font-semibold text-[var(--text-muted)]">
          <span>a = {p1}</span>
          <input type="range" min={1} max={4} value={p1} onChange={(e) => setP1(Number(e.target.value))} className="accent-[var(--accent)] w-20" />
        </label>
        <label className="flex items-center gap-2 font-semibold text-[var(--text-muted)]">
          <span>b = {p2}</span>
          <input type="range" min={1} max={3} value={p2} onChange={(e) => setP2(Number(e.target.value))} className="accent-[var(--accent)] w-20" />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-center items-center font-mono">
        <div className="p-3.5 rounded-2xl bg-[var(--panel-subtle)] border border-[var(--border-subtle)]">
          <div className="text-[10px] font-sans uppercase font-bold text-[var(--text-muted)] mb-1">Original</div>
          <div className="text-base font-extrabold text-[var(--text-primary)]">
            {base}^{p1} × {comp}^{p2}
          </div>
        </div>
        <div className="p-3.5 rounded-2xl bg-[var(--panel-subtle)] border border-[var(--border-subtle)]">
          <div className="text-[10px] font-sans uppercase font-bold text-[var(--text-muted)] mb-1">Prime Base</div>
          <div className="text-base font-extrabold text-[var(--accent)]">
            {base}^{p1} × {base}^{reducedExp}
          </div>
        </div>
        <div className="p-3.5 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent)]/25">
          <div className="text-[10px] font-sans uppercase font-bold text-[var(--accent)] mb-1">Result</div>
          <div className="text-base font-extrabold text-[var(--accent)]">
            {base}^{totalExp} = {result}
          </div>
        </div>
      </div>
    </div>
  );
}

function AnalogyBridgeLab() {
  const [selected, setSelected] = useState<'right' | 'reversed' | null>(null);

  return (
    <div className="space-y-3 text-xs">
      <div className="p-3.5 rounded-2xl bg-[var(--panel-subtle)] flex flex-wrap items-center justify-center gap-2 font-bold text-sm">
        <span className="px-3 py-1 rounded-xl bg-[var(--card-bg)] border border-[var(--border-subtle)]">VIRUS</span>
        <ArrowRight className="w-4 h-4 text-[var(--accent)]" />
        <span className="px-3 py-1 rounded-xl bg-[var(--card-bg)] border border-[var(--border-subtle)]">ILLNESS</span>
        <span className="text-xs font-medium text-[var(--text-muted)] ml-2">(Cause &rarr; Effect)</span>
      </div>

      <p className="text-[var(--text-muted)] font-medium">
        Which option keeps the exact same direction?
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setSelected('reversed')}
          className={`p-3 rounded-xl border text-left font-semibold flex items-center justify-between tactile-press ${
            selected === 'reversed'
              ? 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300'
              : 'border-[var(--border-subtle)] bg-[var(--card-bg)] hover:bg-[var(--panel-subtle)]'
          }`}
        >
          <span>Error : Carelessness</span>
          {selected === 'reversed' && <XCircle className="w-4 h-4 shrink-0" />}
        </button>

        <button
          type="button"
          onClick={() => setSelected('right')}
          className={`p-3 rounded-xl border text-left font-semibold flex items-center justify-between tactile-press ${
            selected === 'right'
              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
              : 'border-[var(--border-subtle)] bg-[var(--card-bg)] hover:bg-[var(--panel-subtle)]'
          }`}
        >
          <span>Carelessness : Error</span>
          {selected === 'right' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
        </button>
      </div>

      {selected === 'reversed' && (
        <p className="text-rose-600 dark:text-rose-400 font-medium">
          Trap caught: Error is the effect and Carelessness is the cause, so the direction is flipped.
        </p>
      )}
      {selected === 'right' && (
        <p className="text-[var(--accent)] font-semibold">
          Correct: Carelessness causes an Error, matching Cause &rarr; Effect.
        </p>
      )}
    </div>
  );
}

export default function InteractiveConceptLab({ type }: { type: InteractiveLabType }) {
  const [resetKey, setResetKey] = useState(0);

  return (
    <section className="nb-card rounded-2xl p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--accent)]">
          <SlidersHorizontal className="w-4 h-4" />
          <span>Interactive Lab</span>
        </div>
        <button
          type="button"
          onClick={() => setResetKey((k) => k + 1)}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] tactile-press"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
      </div>

      <div key={resetKey}>
        {type === 'special_triangles' && <SpecialTrianglesLab />}
        {type === 'circle_angles' && <CircleAnglesLab />}
        {type === 'exponent_rules' && <ExponentRulesLab />}
        {type === 'analogy_bridge' && <AnalogyBridgeLab />}
      </div>
    </section>
  );
}
