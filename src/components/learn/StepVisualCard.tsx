import React from 'react';
import type { StepVisual, StepVisualTone } from '@/data/curriculum/types';

function toneBadgeClass(tone: StepVisualTone = 'neutral'): string {
  if (tone === 'accent') return 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F]';
  if (tone === 'warm') return 'bg-[var(--warm)] border-[#0D120F] text-[#0D120F]';
  if (tone === 'danger') return 'bg-[var(--danger-soft)] border-[var(--danger)] text-[var(--danger)]';
  return 'bg-[var(--card-bg)] border-[var(--ink-border)] text-[var(--text-primary)]';
}

function toneFill(tone: StepVisualTone = 'neutral'): string {
  if (tone === 'accent') return 'var(--accent)';
  if (tone === 'warm') return 'var(--warm)';
  if (tone === 'danger') return '#EF4444';
  return 'var(--card-bg)';
}

function VisualShell({
  title,
  caption,
  children,
}: {
  title: string;
  caption?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] overflow-hidden">
      <div className="px-4 py-2 border-b-2 border-[var(--ink-border)] bg-[var(--card-bg)] flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-black uppercase tracking-wider text-[var(--accent-strong)]">
          [ Visual Diagram ]
        </span>
        <span className="text-xs font-extrabold text-[var(--text-primary)]">{title}</span>
      </div>
      <div className="p-4 space-y-2.5">
        {children}
        {caption && (
          <p className="text-[11px] font-medium text-[var(--text-muted)] text-center pt-1">
            {caption}
          </p>
        )}
      </div>
    </div>
  );
}

function NumberLineVisual({ visual }: { visual: Extract<StepVisual, { kind: 'number_line' }> }) {
  const width = 560;
  const padX = 42;
  const axisY = 66;
  const span = Math.max(0.001, visual.max - visual.min);
  const toX = (v: number) => padX + ((v - visual.min) / span) * (width - padX * 2);

  return (
    <VisualShell title={visual.title} caption={visual.caption}>
      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${width} 112`} className="w-full max-w-[560px] mx-auto block" role="img" aria-label={visual.title}>
          <line x1={padX - 18} y1={axisY} x2={width - padX + 18} y2={axisY} stroke="var(--ink-border)" strokeWidth="2.5" strokeLinecap="round" />
          <polygon points={`${padX - 24},${axisY} ${padX - 14},${axisY - 5} ${padX - 14},${axisY + 5}`} fill="var(--ink-border)" />
          <polygon points={`${width - padX + 24},${axisY} ${width - padX + 14},${axisY - 5} ${width - padX + 14},${axisY + 5}`} fill="var(--ink-border)" />

          {visual.spans?.map((sp, i) => {
            const x1 = toX(sp.from);
            const x2 = toX(sp.to);
            const mid = (x1 + x2) / 2;
            const yArc = 32 - (i % 2) * 10;
            return (
              <g key={i}>
                <path
                  d={`M ${x1} ${axisY - 6} Q ${mid} ${yArc - 10} ${x2} ${axisY - 6}`}
                  fill="none"
                  stroke="var(--accent-strong)"
                  strokeWidth="2.5"
                  strokeDasharray="4 3"
                />
                <rect x={mid - 44} y={yArc - 12} width="88" height="20" rx="6" fill="var(--accent)" stroke="#0D120F" strokeWidth="1.5" />
                <text x={mid} y={yArc + 2} textAnchor="middle" fontSize="10" fontWeight="800" fill="#0D120F" fontFamily="monospace">
                  {sp.label}
                </text>
              </g>
            );
          })}

          {visual.points.map((pt, i) => {
            const cx = toX(pt.value);
            return (
              <g key={i}>
                <circle cx={cx} cy={axisY} r="7" fill={toneFill(pt.highlight)} stroke="#0D120F" strokeWidth="2" />
                <text x={cx} y={axisY + 26} textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--text-primary)" fontFamily="monospace">
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </VisualShell>
  );
}

function FactorSplitVisual({ visual }: { visual: Extract<StepVisual, { kind: 'factor_split' }> }) {
  return (
    <VisualShell title={visual.title} caption={visual.caption}>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {visual.splits.map((s, idx) => {
          const isValid = s.valid !== false;
          return (
            <div
              key={idx}
              className={`rounded-xl border-2 p-3 text-center space-y-2 ${
                isValid
                  ? 'bg-[var(--card-bg)] border-[var(--ink-border)]'
                  : 'bg-[var(--danger-soft)] border-[var(--danger)]'
              }`}
            >
              <div className="inline-flex items-center justify-center px-3 py-1 rounded-lg border-2 border-[#0D120F] bg-[var(--accent)] text-[#0D120F] font-mono text-sm font-black">
                {s.top}
              </div>
              <div className="font-mono text-xs text-[var(--text-muted)] font-bold">
                &#8601; &nbsp;&nbsp; &#8600;
              </div>
              <div className="flex items-center justify-center gap-2">
                <span className="px-2.5 py-1 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] font-mono text-xs font-black text-[var(--text-primary)]">
                  {s.left}
                </span>
                <span className="font-mono text-xs font-black text-[var(--text-muted)]">x</span>
                <span className="px-2.5 py-1 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] font-mono text-xs font-black text-[var(--text-primary)]">
                  {s.right}
                </span>
              </div>
              <div className={`text-[11px] font-bold ${isValid ? 'text-[var(--accent-strong)]' : 'text-[var(--danger)]'}`}>
                {s.note}
              </div>
            </div>
          );
        })}
      </div>
    </VisualShell>
  );
}

function PowerCycleVisual({ visual }: { visual: Extract<StepVisual, { kind: 'power_cycle' }> }) {
  return (
    <VisualShell title={visual.title} caption={visual.caption}>
      <div className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-4 items-center">
        <div className="mx-auto">
          <svg viewBox="0 0 160 160" className="w-36 h-36 block" role="img" aria-label="Units digit cycle">
            <circle cx="80" cy="80" r="54" fill="none" stroke="var(--ink-border)" strokeWidth="2.5" strokeDasharray="6 4" />
            <text x="80" y="76" textAnchor="middle" fontSize="10" fontWeight="900" fill="var(--text-muted)" fontFamily="monospace">
              CYCLE
            </text>
            <text x="80" y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="var(--accent-strong)" fontFamily="monospace">
              ÷ 4 rem
            </text>
            {visual.cycle.slice(0, 4).map((digit, i) => {
              const positions = [
                { x: 80, y: 26 },
                { x: 134, y: 80 },
                { x: 80, y: 134 },
                { x: 26, y: 80 },
              ];
              const p = positions[i];
              return (
                <g key={i}>
                  <circle cx={p.x} cy={p.y} r="17" fill={i === 0 ? 'var(--accent)' : 'var(--warm)'} stroke="#0D120F" strokeWidth="2" />
                  <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize="12" fontWeight="900" fill="#0D120F" fontFamily="monospace">
                    {digit}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {visual.powers.map((pw, idx) => (
            <div key={idx} className="rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] px-3 py-2 flex items-center justify-between gap-2 font-mono text-xs">
              <span className="font-bold text-[var(--text-muted)]">{pw.label}</span>
              <span className="font-black text-[var(--text-primary)]">{pw.value}</span>
            </div>
          ))}
        </div>
      </div>
    </VisualShell>
  );
}

function ParallelAnglesVisual({ visual }: { visual: Extract<StepVisual, { kind: 'parallel_angles' }> }) {
  return (
    <VisualShell title={visual.title} caption={visual.caption}>
      <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-4 items-center">
        <svg viewBox="0 0 240 160" className="w-full max-w-[240px] mx-auto block" role="img" aria-label="Parallel lines and transversal">
          <line x1="16" y1="48" x2="224" y2="48" stroke="var(--ink-border)" strokeWidth="3" />
          <line x1="16" y1="112" x2="224" y2="112" stroke="var(--ink-border)" strokeWidth="3" />
          <line x1="70" y1="140" x2="174" y2="20" stroke="var(--accent-strong)" strokeWidth="3" />
          <polygon points="196,44 206,48 196,52" fill="var(--ink-border)" />
          <polygon points="196,108 206,112 196,116" fill="var(--ink-border)" />
          <circle cx="150" cy="48" r="14" fill="var(--accent)" opacity="0.35" />
          <text x="164" y="42" fontSize="11" fontWeight="900" fill="var(--text-primary)" fontFamily="monospace">a</text>
          <text x="128" y="42" fontSize="11" fontWeight="900" fill="var(--text-muted)" fontFamily="monospace">b</text>
          <text x="108" y="106" fontSize="11" fontWeight="900" fill="var(--text-primary)" fontFamily="monospace">a</text>
          <text x="72" y="106" fontSize="11" fontWeight="900" fill="var(--text-muted)" fontFamily="monospace">b</text>
          <text x="15" y="40" fontSize="9" fontWeight="800" fill="var(--text-muted)" fontFamily="monospace">L1</text>
          <text x="15" y="104" fontSize="9" fontWeight="800" fill="var(--text-muted)" fontFamily="monospace">L2</text>
          <text x="112" y="148" fontSize="9" fontWeight="900" fill="var(--accent-strong)" fontFamily="monospace">a + b = 180°</text>
        </svg>

        <div className="space-y-2">
          {visual.highlights.map((h, i) => (
            <div key={i} className="rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] p-2.5 flex items-start gap-2.5">
              <span className="px-2 py-0.5 rounded bg-[var(--accent)] border border-[#0D120F] text-[#0D120F] font-mono text-[10px] font-black uppercase shrink-0">
                {h.tag}
              </span>
              <div className="text-xs leading-snug">
                <div className="font-black text-[var(--text-primary)]">{h.rule}</div>
                <div className="text-[var(--text-muted)] font-medium">{h.detail}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </VisualShell>
  );
}

function TriangleGeometryVisual({ visual }: { visual: Extract<StepVisual, { kind: 'triangle_geometry' }> }) {
  if (visual.variant === 'pythagorean_triples') {
    const triples = [
      { sides: '3 : 4 : 5', scaled: '6-8-10, 9-12-15, 12-16-20' },
      { sides: '5 : 12 : 13', scaled: '10-24-26' },
      { sides: '8 : 15 : 17', scaled: '16-30-34' },
      { sides: '7 : 24 : 25', scaled: '14-48-50' },
    ];
    return (
      <VisualShell title={visual.title} caption={visual.caption}>
        <div className="grid grid-cols-1 md:grid-cols-[190px_1fr] gap-4 items-center">
          <svg viewBox="0 0 180 135" className="w-full max-w-[180px] mx-auto block" role="img" aria-label="Right triangle">
            <polygon points="28,108 148,108 28,28" fill="var(--accent)" fillOpacity="0.18" stroke="var(--ink-border)" strokeWidth="3" strokeLinejoin="round" />
            <polyline points="28,94 42,94 42,108" fill="none" stroke="var(--ink-border)" strokeWidth="2" />
            <text x="14" y="72" fontSize="12" fontWeight="900" fill="var(--text-primary)" fontFamily="monospace">a</text>
            <text x="86" y="124" fontSize="12" fontWeight="900" fill="var(--text-primary)" fontFamily="monospace">b</text>
            <text x="98" y="60" fontSize="12" fontWeight="900" fill="var(--accent-strong)" fontFamily="monospace">c (hyp)</text>
          </svg>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {triples.map((t) => (
              <div key={t.sides} className="rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] px-3 py-2">
                <div className="font-mono text-xs font-black text-[var(--accent-strong)]">{t.sides}</div>
                <div className="text-[11px] font-medium text-[var(--text-muted)]">Multiples: {t.scaled}</div>
              </div>
            ))}
          </div>
        </div>
      </VisualShell>
    );
  }

  return (
    <VisualShell title={visual.title} caption={visual.caption}>
      <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-4 items-center">
        <svg viewBox="0 0 240 135" className="w-full max-w-[240px] mx-auto block" role="img" aria-label="Exterior angle and triangle sides">
          <polygon points="36,105 156,105 104,26" fill="var(--accent)" fillOpacity="0.18" stroke="var(--ink-border)" strokeWidth="3" strokeLinejoin="round" />
          <line x1="156" y1="105" x2="218" y2="105" stroke="var(--ink-border)" strokeWidth="3" />
          <path d="M 176 105 A 20 20 0 0 0 144 88" fill="var(--warm)" fillOpacity="0.7" stroke="#0D120F" strokeWidth="1.5" />
          <text x="58" y="96" fontSize="11" fontWeight="900" fill="var(--text-primary)" fontFamily="monospace">x</text>
          <text x="100" y="52" fontSize="11" fontWeight="900" fill="var(--text-primary)" fontFamily="monospace">y</text>
          <text x="166" y="88" fontSize="11" fontWeight="900" fill="#0D120F" fontFamily="monospace">x+y</text>
          <text x="64" y="62" fontSize="10" fontWeight="800" fill="var(--text-muted)" fontFamily="monospace">a</text>
          <text x="136" y="62" fontSize="10" fontWeight="800" fill="var(--text-muted)" fontFamily="monospace">b</text>
          <text x="94" y="122" fontSize="10" fontWeight="800" fill="var(--accent-strong)" fontFamily="monospace">c</text>
        </svg>
        <div className="space-y-2 text-xs">
          <div className="rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] p-2.5 font-bold">
            Exterior angle equals the sum of the two opposite interior angles (x + y).
          </div>
          <div className="rounded-lg border-2 border-[var(--ink-border)] bg-[var(--warm)] text-[#0D120F] p-2.5 font-bold">
            Side c must sit strictly between |a - b| and a + b. Equal ends never form a triangle.
          </div>
        </div>
      </div>
    </VisualShell>
  );
}

function CircleGeometryVisual({ visual }: { visual: Extract<StepVisual, { kind: 'circle_geometry' }> }) {
  return (
    <VisualShell title={visual.title} caption={visual.caption}>
      <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-4 items-center">
        <svg viewBox="0 0 180 150" className="w-44 h-36 mx-auto block" role="img" aria-label="Circle center inscribed angle and chord">
          <circle cx="90" cy="75" r="54" fill="var(--accent)" fillOpacity="0.12" stroke="var(--ink-border)" strokeWidth="3" />
          <line x1="90" y1="75" x2="144" y2="75" stroke="var(--accent-strong)" strokeWidth="2.5" />
          <circle cx="90" cy="75" r="4" fill="#0D120F" />
          <polygon points="36,75 144,75 90,21" fill="none" stroke="var(--warm)" strokeWidth="2.5" />
          <polyline points="83,28 90,35 97,28" fill="none" stroke="#0D120F" strokeWidth="1.5" />
          <text x="112" y="70" fontSize="10" fontWeight="900" fill="var(--accent-strong)" fontFamily="monospace">r</text>
          <text x="77" y="15" fontSize="9" fontWeight="900" fill="var(--text-primary)" fontFamily="monospace">90°</text>
          <text x="68" y="92" fontSize="9" fontWeight="800" fill="var(--text-muted)" fontFamily="monospace">diameter d=2r</text>
        </svg>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          <div className="rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] p-2.5">
            <div className="font-mono text-[10px] font-black uppercase text-[var(--accent-strong)]">Diameter Rule</div>
            <div className="font-bold text-[var(--text-primary)]">Angle on a diameter is always 90°.</div>
          </div>
          <div className="rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] p-2.5">
            <div className="font-mono text-[10px] font-black uppercase text-[var(--accent-strong)]">Inscribed vs Central</div>
            <div className="font-bold text-[var(--text-primary)]">Central = 2 x Inscribed on the same arc.</div>
          </div>
          <div className="rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] p-2.5 sm:col-span-2">
            <div className="font-mono text-[10px] font-black uppercase text-[var(--accent-strong)]">Inscribed Quad</div>
            <div className="font-bold text-[var(--text-primary)]">Opposite angles always add up to 180°.</div>
          </div>
        </div>
      </div>
    </VisualShell>
  );
}

function MotionVectorsVisual({ visual }: { visual: Extract<StepVisual, { kind: 'motion_vectors' }> }) {
  return (
    <VisualShell title={visual.title} caption={visual.caption}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] p-3 space-y-2">
          <div className="font-mono text-[10px] font-black uppercase text-[var(--accent-strong)]">
            Opposite Directions (Add)
          </div>
          <svg viewBox="0 0 220 44" className="w-full h-11 block" role="img" aria-label="Opposite motion vectors">
            <line x1="16" y1="22" x2="96" y2="22" stroke="var(--accent-strong)" strokeWidth="4" strokeLinecap="round" />
            <polygon points="104,22 92,15 92,29" fill="var(--accent-strong)" />
            <line x1="204" y1="22" x2="124" y2="22" stroke="var(--ink-border)" strokeWidth="4" strokeLinecap="round" />
            <polygon points="116,22 128,15 128,29" fill="var(--ink-border)" />
            <text x="52" y="13" textAnchor="middle" fontSize="10" fontWeight="900" fill="var(--accent-strong)" fontFamily="monospace">v1</text>
            <text x="168" y="13" textAnchor="middle" fontSize="10" fontWeight="900" fill="var(--text-primary)" fontFamily="monospace">v2</text>
          </svg>
          <div className="font-mono text-xs font-black text-center px-2 py-1 rounded bg-[var(--accent)] border border-[#0D120F] text-[#0D120F]">
            Gap shrinks at v1 + v2
          </div>
        </div>

        <div className="rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] p-3 space-y-2">
          <div className="font-mono text-[10px] font-black uppercase text-[var(--text-muted)]">
            Same Direction (Subtract)
          </div>
          <svg viewBox="0 0 220 44" className="w-full h-11 block" role="img" aria-label="Same direction motion vectors">
            <line x1="16" y1="14" x2="146" y2="14" stroke="var(--accent-strong)" strokeWidth="4" strokeLinecap="round" />
            <polygon points="154,14 142,8 142,20" fill="var(--accent-strong)" />
            <line x1="56" y1="32" x2="132" y2="32" stroke="var(--ink-border)" strokeWidth="4" strokeLinecap="round" />
            <polygon points="140,32 128,26 128,38" fill="var(--ink-border)" />
            <text x="166" y="17" fontSize="10" fontWeight="900" fill="var(--accent-strong)" fontFamily="monospace">v1</text>
            <text x="152" y="35" fontSize="10" fontWeight="900" fill="var(--text-primary)" fontFamily="monospace">v2</text>
          </svg>
          <div className="font-mono text-xs font-black text-center px-2 py-1 rounded bg-[var(--warm)] border border-[#0D120F] text-[#0D120F]">
            Catch-up rate = |v1 - v2|
          </div>
        </div>
      </div>
    </VisualShell>
  );
}

function ReverseFlowVisual({ visual }: { visual: Extract<StepVisual, { kind: 'reverse_flow' }> }) {
  return (
    <VisualShell title={visual.title} caption={visual.caption}>
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[10px] font-black uppercase text-[var(--text-muted)] w-16">Forward:</span>
          {visual.forward.map((st, i) => (
            <React.Fragment key={i}>
              <span className="px-2.5 py-1 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] font-mono text-xs font-bold">
                {st}
              </span>
              {i < visual.forward.length - 1 && <span className="font-mono text-xs font-black text-[var(--text-muted)]">-&gt;</span>}
            </React.Fragment>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[10px] font-black uppercase text-[var(--accent-strong)] w-16">Reverse:</span>
          {visual.reverse.map((st, i) => (
            <React.Fragment key={i}>
              <span className="px-2.5 py-1 rounded-lg border-2 border-[#0D120F] bg-[var(--accent)] text-[#0D120F] font-mono text-xs font-black">
                {st}
              </span>
              {i < visual.reverse.length - 1 && <span className="font-mono text-xs font-black text-[var(--accent-strong)]">-&gt;</span>}
            </React.Fragment>
          ))}
        </div>
        {visual.anchorNote && (
          <div className="rounded-lg border-2 border-[#0D120F] bg-[var(--warm)] text-[#0D120F] px-3 py-2 text-xs font-bold">
            {visual.anchorNote}
          </div>
        )}
      </div>
    </VisualShell>
  );
}

function BalanceCancelVisual({ visual }: { visual: Extract<StepVisual, { kind: 'balance_cancel' }> }) {
  return (
    <VisualShell title={visual.title} caption={visual.caption}>
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-2.5 items-center text-center">
        <div className="rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] p-3 space-y-1">
          <div className="font-mono text-[10px] font-black uppercase text-[var(--text-muted)]">Column A</div>
          <div className="font-mono text-xs line-through opacity-60">{visual.leftBefore}</div>
          <div className="font-mono text-sm font-black text-[var(--accent-strong)]">{visual.leftAfter}</div>
        </div>
        <div className="px-2.5 py-1 rounded-lg border-2 border-[#0D120F] bg-[var(--warm)] text-[#0D120F] font-mono text-[10px] font-black uppercase">
          Drop {visual.cancelled}
        </div>
        <div className="rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] p-3 space-y-1">
          <div className="font-mono text-[10px] font-black uppercase text-[var(--text-muted)]">Column B</div>
          <div className="font-mono text-xs line-through opacity-60">{visual.rightBefore}</div>
          <div className="font-mono text-sm font-black text-[var(--accent-strong)]">{visual.rightAfter}</div>
        </div>
      </div>
    </VisualShell>
  );
}

function AnalogyBridgeVisual({ visual }: { visual: Extract<StepVisual, { kind: 'analogy_bridge' }> }) {
  return (
    <VisualShell title={visual.title} caption={visual.caption}>
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
        <span className="px-3 py-2 rounded-xl border-2 border-[#0D120F] bg-[var(--accent)] text-[#0D120F] font-mono text-xs sm:text-sm font-black uppercase">
          {visual.left}
        </span>
        <div className="px-3 py-1.5 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] text-xs font-extrabold text-[var(--text-primary)]">
          {visual.bridge}
        </div>
        <span className="px-3 py-2 rounded-xl border-2 border-[#0D120F] bg-[var(--warm)] text-[#0D120F] font-mono text-xs sm:text-sm font-black uppercase">
          {visual.right}
        </span>
      </div>
      {(visual.badge || visual.badExample) && (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          {visual.badge && (
            <span className="px-2.5 py-0.5 rounded bg-[var(--card-bg)] border border-[var(--ink-border)] font-mono text-[10px] font-black uppercase text-[var(--accent-strong)]">
              {visual.badge}
            </span>
          )}
          {visual.badExample && (
            <span className="px-2.5 py-0.5 rounded bg-[var(--danger-soft)] border border-[var(--danger)] font-mono text-[10px] font-bold text-[var(--danger)]">
              Trap: {visual.badExample}
            </span>
          )}
        </div>
      )}
    </VisualShell>
  );
}

function SpectrumScaleVisual({ visual }: { visual: Extract<StepVisual, { kind: 'spectrum_scale' }> }) {
  return (
    <VisualShell title={visual.title} caption={visual.caption}>
      <div className="flex flex-wrap items-stretch justify-center gap-2">
        {visual.items.map((item, idx) => (
          <React.Fragment key={idx}>
            <div className={`px-3 py-2 rounded-xl border-2 text-center min-w-[96px] flex-1 max-w-[180px] ${toneBadgeClass(item.tone)}`}>
              <div className="font-mono text-xs font-black uppercase">{item.label}</div>
              {item.sub && <div className="text-[11px] font-semibold opacity-85 mt-0.5">{item.sub}</div>}
            </div>
            {visual.mode === 'intensity' && idx < visual.items.length - 1 && (
              <span className="self-center font-mono text-sm font-black text-[var(--text-muted)]">-&gt;</span>
            )}
          </React.Fragment>
        ))}
      </div>
    </VisualShell>
  );
}

function StructureMapVisual({ visual }: { visual: Extract<StepVisual, { kind: 'structure_map' }> }) {
  return (
    <VisualShell title={visual.title} caption={visual.caption}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {visual.cards.map((c, idx) => (
          <div key={idx} className="rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] p-3 space-y-1.5">
            <span className="inline-block px-2 py-0.5 rounded bg-[var(--accent)] border border-[#0D120F] text-[#0D120F] font-mono text-[10px] font-black uppercase">
              {c.tag}
            </span>
            <div className="flex items-center gap-1.5 text-xs font-black text-[var(--text-primary)]">
              <span>{c.from}</span>
              <span className="text-[var(--accent-strong)] font-mono">{c.arrow}</span>
              <span>{c.to}</span>
            </div>
            <div className="text-[11px] font-medium text-[var(--text-muted)]">{c.example}</div>
          </div>
        ))}
      </div>
    </VisualShell>
  );
}

function PassageBlueprintVisual({ visual }: { visual: Extract<StepVisual, { kind: 'passage_blueprint' }> }) {
  const blocks: Record<typeof visual.variant, Array<{ tag: string; text: string; tone: StepVisualTone }>> = {
    skeleton: [
      { tag: 'Read First', text: 'Paragraph 1 opening sentence = Topic + Setup', tone: 'accent' },
      { tag: 'Skim Middle', text: 'Skip dates, lists, and extra examples on Pass 1', tone: 'neutral' },
      { tag: 'Read Last', text: 'Final sentence = Main claim or conclusion', tone: 'warm' },
    ],
    contrast_pivot: [
      { tag: 'Old View', text: 'Some scholars assumed X...', tone: 'neutral' },
      { tag: 'Pivot Word', text: 'However / Yet / Although', tone: 'warm' },
      { tag: 'Author View', text: 'True main idea sits right after the pivot', tone: 'accent' },
    ],
    keyword_scan: [
      { tag: 'Anchor', text: 'Spot unique noun, year, or name in the question', tone: 'warm' },
      { tag: 'Match Idea', text: 'Expect a synonym/paraphrase, not copied words', tone: 'accent' },
      { tag: 'Verify', text: 'Read 1 sentence before and 1 after the hit', tone: 'neutral' },
    ],
    pronoun_link: [
      { tag: 'Target', text: '"it / they / this" in sentence N', tone: 'warm' },
      { tag: 'Check Number', text: 'Singular matches singular; plural matches plural', tone: 'neutral' },
      { tag: 'Swap Test', text: 'Plug the noun back in and read aloud for sense', tone: 'accent' },
    ],
    inference_fence: [
      { tag: 'In Bounds (Safe)', text: '1 tiny logical step directly proven by text', tone: 'accent' },
      { tag: 'Out of Bounds', text: 'Outside trivia, future guesses, or "always/never"', tone: 'danger' },
    ],
    traps_extreme_scope: [
      { tag: 'Too Extreme', text: 'always, never, completely, only, every', tone: 'danger' },
      { tag: 'Out of Scope', text: 'Sounds true in real life, never written in passage', tone: 'warm' },
    ],
    traps_reverse_half: [
      { tag: 'Reversed Cause', text: 'Text: A causes B | Trap: B causes A', tone: 'danger' },
      { tag: 'Half-True', text: 'First half matches text, last 3 words sneak in a lie', tone: 'warm' },
    ],
  };

  return (
    <VisualShell title={visual.title} caption={visual.caption}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {blocks[visual.variant].map((b, i) => (
          <div key={i} className={`rounded-xl border-2 p-3 space-y-1 ${toneBadgeClass(b.tone)}`}>
            <div className="font-mono text-[10px] font-black uppercase">{b.tag}</div>
            <div className="text-xs font-bold leading-snug">{b.text}</div>
          </div>
        ))}
      </div>
    </VisualShell>
  );
}

function SentencePolarityVisual({ visual }: { visual: Extract<StepVisual, { kind: 'sentence_polarity' }> }) {
  const layouts: Record<typeof visual.variant, Array<{ tag: string; text: string; tone: StepVisualTone }>> = {
    contrast_flip: [
      { tag: 'Clause 1 (+)', text: 'Positive tone before pivot', tone: 'accent' },
      { tag: 'Signal', text: 'although / yet / despite / but', tone: 'warm' },
      { tag: 'Blank (-)', text: 'Flip tone to negative', tone: 'danger' },
    ],
    cause_lock: [
      { tag: 'Cause (+)', text: 'Strong effort or clear proof', tone: 'accent' },
      { tag: 'Signal', text: 'because / therefore / since / thus', tone: 'warm' },
      { tag: 'Blank (+)', text: 'Keep the same direction', tone: 'accent' },
    ],
    two_blank_funnel: [
      { tag: 'Step 1', text: 'Predict the clearest blank first', tone: 'accent' },
      { tag: 'Step 2', text: 'Cross out 2 or 3 wrong options fast', tone: 'neutral' },
      { tag: 'Step 3', text: 'Test second blank only on survivors', tone: 'warm' },
    ],
    two_blank_relation: [
      { tag: 'Same Pair', text: '(+, +) or (-, -) for support signals', tone: 'accent' },
      { tag: 'Opposite Pair', text: '(+, -) or (-, +) for contrast signals', tone: 'warm' },
    ],
    clause_split: [
      { tag: 'Before Connector', text: 'Check if Clause 1 is positive (+) or negative (-)', tone: 'accent' },
      { tag: 'Connector', text: 'Split at however, because, although, but', tone: 'warm' },
      { tag: 'After Connector', text: 'Flag the word that breaks the logic', tone: 'danger' },
    ],
    antonym_swap: [
      { tag: 'Spot Suspect', text: 'Pick the word that feels slightly off', tone: 'warm' },
      { tag: 'Flip It', text: 'Replace it with its direct opposite', tone: 'accent' },
      { tag: 'Click Test', text: 'If the sentence suddenly makes sense, lock it', tone: 'neutral' },
    ],
    lookalikes: [
      { tag: 'affect / effect', text: 'verb (influence) vs noun (result)', tone: 'accent' },
      { tag: 'expand / expend', text: 'grow larger vs spend energy/money', tone: 'warm' },
      { tag: 'defer / differ', text: 'postpone/yield vs be unlike', tone: 'neutral' },
    ],
    collocation_fit: [
      { tag: 'Check Partner', text: 'Do native phrases pair these two words?', tone: 'accent' },
      { tag: 'Check Logic', text: 'A single wrong adjective or verb flips meaning', tone: 'danger' },
    ],
  };

  return (
    <VisualShell title={visual.title} caption={visual.caption}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {layouts[visual.variant].map((item, idx) => (
          <div key={idx} className={`rounded-xl border-2 p-3 space-y-1 ${toneBadgeClass(item.tone)}`}>
            <div className="font-mono text-[10px] font-black uppercase">{item.tag}</div>
            <div className="text-xs font-bold leading-snug">{item.text}</div>
          </div>
        ))}
      </div>
    </VisualShell>
  );
}

export default function StepVisualCard({ visual }: { visual: StepVisual }) {
  switch (visual.kind) {
    case 'number_line':
      return <NumberLineVisual visual={visual} />;
    case 'factor_split':
      return <FactorSplitVisual visual={visual} />;
    case 'power_cycle':
      return <PowerCycleVisual visual={visual} />;
    case 'parallel_angles':
      return <ParallelAnglesVisual visual={visual} />;
    case 'triangle_geometry':
      return <TriangleGeometryVisual visual={visual} />;
    case 'circle_geometry':
      return <CircleGeometryVisual visual={visual} />;
    case 'motion_vectors':
      return <MotionVectorsVisual visual={visual} />;
    case 'reverse_flow':
      return <ReverseFlowVisual visual={visual} />;
    case 'balance_cancel':
      return <BalanceCancelVisual visual={visual} />;
    case 'analogy_bridge':
      return <AnalogyBridgeVisual visual={visual} />;
    case 'spectrum_scale':
      return <SpectrumScaleVisual visual={visual} />;
    case 'structure_map':
      return <StructureMapVisual visual={visual} />;
    case 'passage_blueprint':
      return <PassageBlueprintVisual visual={visual} />;
    case 'sentence_polarity':
      return <SentencePolarityVisual visual={visual} />;
  }
}
