'use client';

import React, { useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type {
  GATFigure,
  GeometryFigure,
  BarChartFigure,
  LineGraphFigure,
  PieChartFigure,
  CoordinatePlaneFigure,
  DataTableFigure,
} from '@/types/gat';
import VectorFigure from './VectorFigure';
import MathText from '@/components/math/MathText';
import { BOUNCY_SPRING } from '@/components/ui/MotionPrimitives';

interface UniversalFigureProps {
  figure?: GATFigure | Record<string, any> | string;
  className?: string;
}

function FigureShell({
  children,
  className = '',
  title,
  blueprint = true,
}: {
  children: React.ReactNode;
  className?: string;
  title?: string;
  blueprint?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <div
        className={`relative group w-full rounded-2xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] p-4 sm:p-6 flex flex-col items-center justify-center overflow-hidden ${
          blueprint ? 'blueprint-surface' : ''
        } ${className}`}
      >
        {title && (
          <h4 className="text-xs font-bold text-[var(--text-primary)] tracking-tight mb-3 uppercase">
            {title}
          </h4>
        )}
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-xl bg-[var(--card-bg)]/90 border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center justify-center opacity-70 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity tactile-press shadow-xs"
          title="Expand diagram"
          aria-label="Expand diagram"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
        <div className="w-full flex flex-col items-center justify-center">{children}</div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setExpanded(false)}
            className="fixed inset-0 z-50 bg-black/75 p-4 sm:p-8 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={BOUNCY_SPRING}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl nb-card-accent rounded-2xl p-6 sm:p-8"
            >
              <button
                type="button"
                onClick={() => setExpanded(false)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[var(--panel-subtle)] text-[var(--text-primary)] flex items-center justify-center tactile-press"
                aria-label="Close diagram"
              >
                <X className="w-4 h-4" />
              </button>
              {title && (
                <h4 className="text-sm font-bold text-[var(--text-primary)] mb-4 uppercase tracking-tight">
                  {title}
                </h4>
              )}
              <div className="w-full flex flex-col items-center justify-center">{children}</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function TriangleLessonFigure({ fig }: { fig: Record<string, any> }) {
  const is306090 = fig.triangleType === '30_60_90';
  const isEquilateral = fig.triangleType === 'equilateral';
  const isIsosceles = fig.triangleType === 'isosceles';

  const baseLabel = fig.baseLabel || (is306090 ? 'x√3' : 'x');
  const heightLabel = fig.heightLabel || 'x';
  const hypotenuseLabel = fig.hypotenuseLabel || (is306090 ? '2x' : 'x√2');
  const angleA = fig.angleA || (is306090 ? '30°' : '45°');
  const angleB = fig.angleB || (is306090 ? '60°' : '45°');

  if (isEquilateral || isIsosceles) {
    return (
      <svg viewBox="0 0 320 205" className="w-full max-w-sm h-auto select-none" role="img" aria-label="Triangle diagram">
        <polygon
          points="55,168 265,168 160,34"
          fill="var(--accent-soft)"
          stroke="var(--accent)"
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <line x1="160" y1="34" x2="160" y2="168" stroke="var(--warm)" strokeWidth={1.8} strokeDasharray="5 4" />
        <polyline points="160,154 174,154 174,168" fill="none" stroke="var(--warm)" strokeWidth={1.8} />
        <text x="160" y="188" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--text-primary)">{baseLabel}</text>
        <text x="95" y="96" textAnchor="end" fontSize="13" fontWeight="700" fill="var(--accent)">{hypotenuseLabel}</text>
        <text x="225" y="96" textAnchor="start" fontSize="13" fontWeight="700" fill="var(--accent)">{hypotenuseLabel}</text>
        <text x="170" y="112" textAnchor="start" fontSize="12" fontWeight="700" fill="var(--warm)">h = {heightLabel}</text>
      </svg>
    );
  }

  // Right triangle coordinates: bottom-left (right angle), bottom-right (angleA), top-left (angleB)
  const ax = 70;
  const ay = 166;
  const bx = is306090 ? 256 : 206;
  const by = 166;
  const cx = 70;
  const cy = is306090 ? 58 : 30;

  return (
    <svg viewBox="0 0 330 205" className="w-full max-w-sm h-auto select-none" role="img" aria-label={`Right triangle ${angleA}-${angleB}-90°`}>
      <polygon
        points={`${ax},${ay} ${bx},${by} ${cx},${cy}`}
        fill="var(--accent-soft)"
        stroke="var(--accent)"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      {/* Right angle marker */}
      <polyline
        points={`${ax},${ay - 16} ${ax + 16},${ay - 16} ${ax + 16},${ay}`}
        fill="none"
        stroke="var(--warm)"
        strokeWidth={2}
      />
      {/* Angle arcs */}
      <path
        d={`M ${bx - 28} ${by} A 28 28 0 0 1 ${bx - 24} ${by - 14}`}
        fill="none"
        stroke="var(--accent)"
        strokeWidth={2}
      />
      <path
        d={`M ${cx} ${cy + 26} A 26 26 0 0 0 ${cx + 21} ${cy + 14}`}
        fill="none"
        stroke="var(--accent)"
        strokeWidth={2}
      />
      {/* Angle labels */}
      <text x={bx - 40} y={by - 11} textAnchor="end" fontSize="12" fontWeight="800" fill="var(--accent)">
        {angleA}
      </text>
      <text x={cx + 12} y={cy + 40} textAnchor="start" fontSize="12" fontWeight="800" fill="var(--accent)">
        {angleB}
      </text>
      <text x={ax + 22} y={ay - 20} fontSize="10" fontWeight="700" fill="var(--warm)">
        90°
      </text>
      {/* Side labels */}
      <text x={(ax + bx) / 2} y={ay + 22} textAnchor="middle" fontSize="13.5" fontWeight="800" fill="var(--text-primary)">
        {baseLabel}
      </text>
      <text x={ax - 14} y={(ay + cy) / 2 + 4} textAnchor="end" fontSize="13.5" fontWeight="800" fill="var(--text-primary)">
        {heightLabel}
      </text>
      <text
        x={(bx + cx) / 2 + 12}
        y={(by + cy) / 2 - 8}
        textAnchor="start"
        fontSize="13.5"
        fontWeight="800"
        fill="var(--accent)"
      >
        {hypotenuseLabel}
      </text>
    </svg>
  );
}

function CircleTheoremFigure({ fig }: { fig: Record<string, any> }) {
  const mode = fig.variant === 'tangent' ? 'tangent' : 'inscribed';
  const cx = 155;
  const cy = 105;
  const r = 74;

  if (mode === 'tangent') {
    return (
      <svg viewBox="0 0 320 210" className="w-full max-w-sm h-auto select-none" role="img" aria-label="Circle tangent-radius theorem diagram">
        <circle cx={cx} cy={cy} r={r} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={2.5} />
        <line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke="var(--text-primary)" strokeWidth={2.2} />
        <line x1={cx + r} y1={24} x2={cx + r} y2={186} stroke="var(--warm)" strokeWidth={2.5} />
        <polyline
          points={`${cx + r - 14},${cy} ${cx + r - 14},${cy - 14} ${cx + r},${cy - 14}`}
          fill="none"
          stroke="var(--warm)"
          strokeWidth={2}
        />
        <circle cx={cx} cy={cy} r={3.5} fill="var(--text-primary)" />
        <circle cx={cx + r} cy={cy} r={3.5} fill="var(--warm)" />
        <text x={cx - 12} y={cy + 4} textAnchor="end" fontSize="12" fontWeight="800" fill="var(--text-primary)">O</text>
        <text x={cx + r / 2} y={cy - 8} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text-primary)">r</text>
        <text x={cx + r + 10} y={40} fontSize="12" fontWeight="700" fill="var(--warm)">Tangent</text>
        <text x={cx + r - 20} y={cy - 20} textAnchor="end" fontSize="11" fontWeight="800" fill="var(--warm)">90°</text>
      </svg>
    );
  }

  // Inscribed vs Central angle
  const pA = { x: cx - r * 0.85, y: cy + r * 0.52 };
  const pB = { x: cx + r * 0.85, y: cy + r * 0.52 };
  const pTop = { x: cx, y: cy - r };

  return (
    <svg viewBox="0 0 320 210" className="w-full max-w-sm h-auto select-none" role="img" aria-label="Inscribed angle vs central angle theorem">
      <circle cx={cx} cy={cy} r={r} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={2.4} />
      {/* Central angle */}
      <line x1={cx} y1={cy} x2={pA.x} y2={pA.y} stroke="var(--warm)" strokeWidth={2.2} />
      <line x1={cx} y1={cy} x2={pB.x} y2={pB.y} stroke="var(--warm)" strokeWidth={2.2} />
      {/* Inscribed angle */}
      <line x1={pTop.x} y1={pTop.y} x2={pA.x} y2={pA.y} stroke="var(--text-primary)" strokeWidth={2.2} />
      <line x1={pTop.x} y1={pTop.y} x2={pB.x} y2={pB.y} stroke="var(--text-primary)" strokeWidth={2.2} />
      <circle cx={cx} cy={cy} r={3.5} fill="var(--warm)" />
      <circle cx={pTop.x} cy={pTop.y} r={3.5} fill="var(--text-primary)" />
      <text x={cx} y={cy + 26} textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--warm)">
        {fig.centralLabel || '2θ'}
      </text>
      <text x={pTop.x} y={pTop.y + 30} textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--text-primary)">
        {fig.inscribedLabel || 'θ'}
      </text>
      <text x={cx} y={cy + r + 18} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent)">
        Same intercepted arc
      </text>
    </svg>
  );
}

export default function UniversalFigure({ figure, className = '' }: UniversalFigureProps) {
  if (!figure) return null;

  if (typeof figure === 'string') {
    return (
      <FigureShell className={className}>
        <div
          className="w-full max-w-md flex items-center justify-center [&_svg]:w-full [&_svg]:max-w-md [&_svg]:h-auto"
          dangerouslySetInnerHTML={{ __html: figure }}
        />
      </FigureShell>
    );
  }

  // Lesson triangle helper figure
  if ((figure as any).type === 'triangle') {
    return (
      <FigureShell className={className}>
        <TriangleLessonFigure fig={figure as Record<string, any>} />
      </FigureShell>
    );
  }

  // Lesson circle theorem helper figure
  if ((figure as any).type === 'circle_theorem') {
    return (
      <FigureShell className={className}>
        <CircleTheoremFigure fig={figure as Record<string, any>} />
      </FigureShell>
    );
  }

  // 1. Geometry Figure (primitives or elements array)
  const primitives = (figure as any).primitives || (figure as any).elements;
  if (Array.isArray(primitives) && primitives.length > 0) {
    return (
      <FigureShell className={className}>
        <VectorFigure
          figure={{ viewBox: (figure as any).viewBox || '0 0 320 200', primitives } as GeometryFigure}
          className="max-w-md"
        />
      </FigureShell>
    );
  }

  // 2. Bar Chart
  if (figure.type === 'bar_chart') {
    const chart = figure as BarChartFigure;
    const cats = chart.categories || [];
    const series = chart.series?.[0]?.values || [];
    const maxVal = chart.maxValue || Math.max(...series, 10);
    const height = 220;
    const width = 420;
    const padX = 50;
    const padY = 35;
    const chartWidth = width - padX * 1.5;
    const chartHeight = height - padY * 2;
    const barWidth = Math.min(38, chartWidth / Math.max(cats.length * 1.6, 1));

    return (
      <FigureShell className={className} title={chart.title} blueprint={false}>
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-md h-auto select-none">
          <line x1={padX} y1={padY} x2={padX} y2={padY + chartHeight} stroke="var(--text-muted)" strokeWidth={1.5} />
          <line x1={padX} y1={padY + chartHeight} x2={padX + chartWidth} y2={padY + chartHeight} stroke="var(--text-muted)" strokeWidth={1.5} />

          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = padY + chartHeight - ratio * chartHeight;
            const val = Math.round(ratio * maxVal);
            return (
              <g key={`y-${ratio}`}>
                <line x1={padX} y1={y} x2={padX + chartWidth} y2={y} stroke="var(--border-subtle)" strokeDasharray="3 3" />
                <text x={padX - 8} y={y + 4} textAnchor="end" fontSize="10" fill="var(--text-muted)" fontWeight="600">
                  {val}
                </text>
              </g>
            );
          })}

          {cats.map((cat, idx) => {
            const val = series[idx] ?? 0;
            const barH = (val / maxVal) * chartHeight;
            const x = padX + (idx + 0.5) * (chartWidth / Math.max(cats.length, 1)) - barWidth / 2;
            const y = padY + chartHeight - barH;
            return (
              <g key={`bar-${idx}`}>
                <rect x={x} y={y} width={barWidth} height={barH} fill="var(--accent)" rx={5} />
                <text x={x + barWidth / 2} y={y - 6} textAnchor="middle" fontSize="11" fill="var(--text-primary)" fontWeight="700">
                  {val}
                </text>
                <text x={x + barWidth / 2} y={padY + chartHeight + 16} textAnchor="middle" fontSize="10" fill="var(--text-muted)" fontWeight="600">
                  {cat}
                </text>
              </g>
            );
          })}
        </svg>
      </FigureShell>
    );
  }

  // 3. Line Graph
  if (figure.type === 'line_graph') {
    const graph = figure as LineGraphFigure;
    const xLabels = graph.xLabels || [];
    const vals = graph.series?.[0]?.values || [];
    const maxVal = Math.max(...vals, 10);
    const height = 220;
    const width = 420;
    const padX = 50;
    const padY = 35;
    const chartWidth = width - padX * 1.5;
    const chartHeight = height - padY * 2;

    const points = vals.map((v, i) => ({
      x: padX + (i / Math.max(vals.length - 1, 1)) * chartWidth,
      y: padY + chartHeight - (v / maxVal) * chartHeight,
      val: v,
    }));
    const pathD = points.reduce((acc, p, i) => `${acc} ${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`, '');

    return (
      <FigureShell className={className} title={graph.title} blueprint={false}>
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-md h-auto select-none">
          <line x1={padX} y1={padY} x2={padX} y2={padY + chartHeight} stroke="var(--text-muted)" strokeWidth={1.5} />
          <line x1={padX} y1={padY + chartHeight} x2={padX + chartWidth} y2={padY + chartHeight} stroke="var(--text-muted)" strokeWidth={1.5} />
          {pathD && <path d={pathD} fill="none" stroke="var(--accent)" strokeWidth={2.5} strokeLinejoin="round" />}
          {points.map((p, i) => (
            <g key={`pt-${i}`}>
              <circle cx={p.x} cy={p.y} r={5} fill="var(--accent)" stroke="var(--card-bg)" strokeWidth={2} />
              <text x={p.x} y={p.y - 9} textAnchor="middle" fontSize="10" fill="var(--text-primary)" fontWeight="700">
                {p.val}
              </text>
              <text x={p.x} y={padY + chartHeight + 16} textAnchor="middle" fontSize="10" fill="var(--text-muted)" fontWeight="600">
                {xLabels[i] ?? `T${i + 1}`}
              </text>
            </g>
          ))}
        </svg>
      </FigureShell>
    );
  }

  // 4. Pie Chart
  if (figure.type === 'pie_chart') {
    const pie = figure as PieChartFigure;
    const slices = pie.slices || [];
    const total = slices.reduce((s, sl) => s + sl.value, 0) || 100;
    const colors = ['#1B6B46', '#D98A0B', '#2F8F63', '#A16207', '#0F766E', '#65A30D'];
    const cx = 110;
    const cy = 110;
    const r = 84;
    let cumulativeAngle = 0;

    return (
      <FigureShell className={className} title={pie.title} blueprint={false}>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <svg viewBox="0 0 220 220" className="w-44 h-44 select-none shrink-0">
            {slices.map((slice, i) => {
              const angle = (slice.value / total) * 360;
              const startAngle = cumulativeAngle;
              const endAngle = cumulativeAngle + angle;
              cumulativeAngle += angle;
              const rad1 = ((startAngle - 90) * Math.PI) / 180;
              const rad2 = ((endAngle - 90) * Math.PI) / 180;
              const x1 = cx + r * Math.cos(rad1);
              const y1 = cy + r * Math.sin(rad1);
              const x2 = cx + r * Math.cos(rad2);
              const y2 = cy + r * Math.sin(rad2);
              const largeArc = angle > 180 ? 1 : 0;
              const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
              return (
                <path key={`slice-${i}`} d={d} fill={slice.color || colors[i % colors.length]} stroke="var(--card-bg)" strokeWidth={2} />
              );
            })}
          </svg>
          <div className="space-y-2 text-xs min-w-[140px]">
            {slices.map((slice, i) => {
              const pct = Math.round((slice.value / total) * 100);
              return (
                <div key={`leg-${i}`} className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: slice.color || colors[i % colors.length] }} />
                  <span className="text-[var(--text-muted)] font-medium">{slice.label}</span>
                  <span className="text-[var(--text-primary)] font-bold font-mono ml-auto">{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>
      </FigureShell>
    );
  }

  // 5. Coordinate Plane
  if (figure.type === 'coordinate_plane') {
    const plane = figure as CoordinatePlaneFigure;
    const [xMin, xMax] = plane.xRange || [-5, 5];
    const [yMin, yMax] = plane.yRange || [-5, 5];
    const width = 360;
    const height = 360;
    const pad = 35;
    const plotW = width - pad * 2;
    const plotH = height - pad * 2;
    const toSvgX = (x: number) => pad + ((x - xMin) / (xMax - xMin)) * plotW;
    const toSvgY = (y: number) => pad + plotH - ((y - yMin) / (yMax - yMin)) * plotH;
    const originX = toSvgX(0);
    const originY = toSvgY(0);

    return (
      <FigureShell className={className} blueprint={false}>
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-xs h-auto select-none">
          <defs>
            <marker id="coordArrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-primary)" />
            </marker>
          </defs>
          {Array.from({ length: xMax - xMin + 1 }, (_, i) => xMin + i).map((xVal) => (
            <g key={`gx-${xVal}`}>
              <line x1={toSvgX(xVal)} y1={pad} x2={toSvgX(xVal)} y2={pad + plotH} stroke="var(--border-subtle)" strokeWidth={1} />
              {xVal !== 0 && (
                <text x={toSvgX(xVal)} y={originY + 14} fontSize="9" textAnchor="middle" fill="var(--text-muted)" fontWeight="600">
                  {xVal}
                </text>
              )}
            </g>
          ))}
          {Array.from({ length: yMax - yMin + 1 }, (_, i) => yMin + i).map((yVal) => (
            <g key={`gy-${yVal}`}>
              <line x1={pad} y1={toSvgY(yVal)} x2={pad + plotW} y2={toSvgY(yVal)} stroke="var(--border-subtle)" strokeWidth={1} />
              {yVal !== 0 && (
                <text x={originX - 10} y={toSvgY(yVal) + 3} fontSize="9" textAnchor="end" fill="var(--text-muted)" fontWeight="600">
                  {yVal}
                </text>
              )}
            </g>
          ))}
          <line x1={pad - 10} y1={originY} x2={pad + plotW + 10} y2={originY} stroke="var(--text-primary)" strokeWidth={2} markerEnd="url(#coordArrow)" />
          <line x1={originX} y1={pad + plotH + 10} x2={originX} y2={pad - 10} stroke="var(--text-primary)" strokeWidth={2} markerEnd="url(#coordArrow)" />
          <text x={pad + plotW + 12} y={originY + 3} fontSize="11" fontWeight="bold" fill="var(--text-primary)">x</text>
          <text x={originX - 3} y={pad - 14} fontSize="11" fontWeight="bold" fill="var(--text-primary)">y</text>

          {plane.segments?.map((seg, i) => (
            <g key={`seg-${i}`}>
              <line x1={toSvgX(seg.from[0])} y1={toSvgY(seg.from[1])} x2={toSvgX(seg.to[0])} y2={toSvgY(seg.to[1])} stroke="var(--accent)" strokeWidth={2.5} />
              {seg.label && (
                <text x={(toSvgX(seg.from[0]) + toSvgX(seg.to[0])) / 2} y={(toSvgY(seg.from[1]) + toSvgY(seg.to[1])) / 2 - 6} fontSize="10" fontWeight="bold" fill="var(--accent)" textAnchor="middle">
                  {seg.label}
                </text>
              )}
            </g>
          ))}

          {plane.lines?.map((line, i) => {
            const x1 = xMin;
            const y1 = line.slope * x1 + line.intercept;
            const x2 = xMax;
            const y2 = line.slope * x2 + line.intercept;
            return (
              <g key={`line-${i}`}>
                <line x1={toSvgX(x1)} y1={toSvgY(y1)} x2={toSvgX(x2)} y2={toSvgY(y2)} stroke={line.color || 'var(--accent)'} strokeWidth={2.5} />
                {line.label && (
                  <text x={toSvgX(x2 - 1)} y={toSvgY(y2) - 6} fontSize="10" fontWeight="bold" fill={line.color || 'var(--accent)'}>
                    {line.label}
                  </text>
                )}
              </g>
            );
          })}

          {plane.points?.map((pt, i) => (
            <g key={`pt-${i}`}>
              <circle cx={toSvgX(pt.x)} cy={toSvgY(pt.y)} r={5} fill="var(--accent)" stroke="var(--card-bg)" strokeWidth={1.8} />
              {pt.label && (
                <text x={toSvgX(pt.x) + 8} y={toSvgY(pt.y) - 6} fontSize="11" fontWeight="bold" fill="var(--text-primary)">
                  {pt.label} ({pt.x},{pt.y})
                </text>
              )}
            </g>
          ))}
        </svg>
      </FigureShell>
    );
  }

  // 6. Data Table
  if (figure.type === 'data_table') {
    const table = figure as DataTableFigure;
    return (
      <div className={`overflow-x-auto my-3 border border-[var(--border-subtle)] rounded-2xl bg-[var(--card-bg)] shadow-xs ${className}`}>
        {table.title && (
          <div className="px-4 py-2.5 bg-[var(--panel-subtle)] border-b border-[var(--border-subtle)] text-[var(--text-primary)] text-xs font-bold uppercase tracking-wider">
            {table.title}
          </div>
        )}
        <table className="w-full text-xs text-left border-collapse">
          <thead className="bg-[var(--panel-subtle)]/50 text-[var(--text-primary)] border-b border-[var(--border-subtle)]">
            <tr>
              {table.headers.map((h, i) => (
                <th key={i} className="px-4 py-3 font-bold border-r border-[var(--border-subtle)] last:border-r-0">
                  <MathText text={String(h)} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {table.rows.map((row, rIdx) => (
              <tr key={rIdx} className="hover:bg-[var(--panel-subtle)]/40 transition-colors">
                {row.map((cell, cIdx) => (
                  <td key={cIdx} className="px-4 py-3 text-[var(--text-primary)] font-semibold border-r border-[var(--border-subtle)] last:border-r-0">
                    <MathText text={String(cell)} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // 7. Custom SVG String
  if (figure.type === 'custom_svg' || (figure as any).svgContent || (figure as any).svg) {
    const svgContent = (figure as any).svgContent || (figure as any).svg || '';
    return (
      <FigureShell className={className}>
        <div
          className="w-full max-w-md flex items-center justify-center [&_svg]:w-full [&_svg]:max-w-md [&_svg]:h-auto"
          dangerouslySetInnerHTML={{ __html: svgContent }}
        />
      </FigureShell>
    );
  }

  return null;
}
