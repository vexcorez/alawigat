'use client';

import { useId } from 'react';
import type { GeometryFigure, ArcPrimitive } from '@/types/gat';

interface VectorFigureProps {
  figure: GeometryFigure;
  className?: string;
}

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Standard Cartesian degree arc for SVG (y-down):
 * 0° = right (3 o'clock), 90° = top (12 o'clock), 180° = left (9 o'clock).
 * Sweeps clockwise on screen so startAngle=180, endAngle=0 draws a clean top semicircle.
 */
function describeArc(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
): string {
  const startRad = degToRad(startAngle);
  const endRad = degToRad(endAngle);
  const x1 = cx + r * Math.cos(startRad);
  const y1 = cy - r * Math.sin(startRad);
  const x2 = cx + r * Math.cos(endRad);
  const y2 = cy - r * Math.sin(endRad);
  let diff = ((startAngle - endAngle) % 360 + 360) % 360;
  if (diff === 0 && startAngle !== endAngle) diff = 360;
  const largeArcFlag = diff > 180 ? 1 : 0;
  return `M ${x1} ${y1} A ${r} ${r} 0 ${largeArcFlag} 1 ${x2} ${y2}`;
}

function describeSector(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
): string {
  const startRad = degToRad(startAngle);
  const endRad = degToRad(endAngle);
  const x1 = cx + r * Math.cos(startRad);
  const y1 = cy - r * Math.sin(startRad);
  const x2 = cx + r * Math.cos(endRad);
  const y2 = cy - r * Math.sin(endRad);
  let diff = ((startAngle - endAngle) % 360 + 360) % 360;
  if (diff === 0 && startAngle !== endAngle) diff = 360;
  const largeArcFlag = diff > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
}

/**
 * Harmonizes legacy hard-coded hex/rgba colors into botanical moss-green,
 * tassel gold, and theme-aware ink/surface tokens.
 */
function adaptColor(color: string | undefined, fallback: string, isFill = false): string {
  if (!color) return fallback;
  const c = color.trim().toLowerCase().replace(/\s+/g, '');

  if (c === 'none' || c === 'transparent') return 'none';

  // Legacy translucent blue/cyan fills -> botanical accent tint
  if (
    c.startsWith('rgba(37,99,235') ||
    c.startsWith('rgba(2,132,199') ||
    c.startsWith('rgba(59,130,246') ||
    c.startsWith('rgba(9,9,11')
  ) {
    if (isFill) return 'var(--accent-soft)';
    return 'var(--accent)';
  }

  // Legacy translucent orange fills -> tassel gold tint
  if (c.startsWith('rgba(234,88,12') || c.startsWith('rgba(245,158,11')) {
    return isFill ? 'var(--warm-soft)' : 'var(--warm)';
  }

  // Legacy pure whites -> card surface (so dark mode stays clean)
  if (c === '#fff' || c === '#ffffff' || c === 'white') {
    return 'var(--card-bg)';
  }

  // Legacy blacks/inks
  if (
    c === '#09090b' ||
    c === '#000' ||
    c === '#000000' ||
    c === '#18181b' ||
    c === '#111827'
  ) {
    return 'var(--text-primary)';
  }

  // Legacy neutral grays
  if (c === '#52525b' || c === '#71717a' || c === '#6b7280' || c === '#64748b') {
    return 'var(--text-muted)';
  }

  // Legacy blues & cyans -> botanical moss green
  if (
    c === '#2563eb' ||
    c === '#1d4ed8' ||
    c === '#1e40af' ||
    c === '#3b82f6' ||
    c === '#0284c7' ||
    c === '#0369a1' ||
    c === '#0ea5e9'
  ) {
    return isFill ? 'var(--accent)' : 'var(--accent)';
  }

  // Legacy oranges -> tassel gold
  if (c === '#ea580c' || c === '#c2410c' || c === '#f97316' || c === '#d97706') {
    return 'var(--warm)';
  }

  return color;
}

function renderAngleArc(primitive: any, index: number) {
  const [vx, vy] = primitive.vertex || [150, 150];
  const r = Number(primitive.radius) || 28;

  let angle1 = 0;
  let angle2 = Math.PI / 2;

  if (primitive.from && primitive.to) {
    const [fx, fy] = primitive.from;
    const [tx, ty] = primitive.to;
    angle1 = Math.atan2(fy - vy, fx - vx);
    angle2 = Math.atan2(ty - vy, tx - vx);
  } else if (primitive.startAngle !== undefined && primitive.endAngle !== undefined) {
    angle1 = -degToRad(Number(primitive.startAngle));
    angle2 = -degToRad(Number(primitive.endAngle));
  }

  // Normalize clockwise sweep in SVG coords (y-down)
  let diffCW = (angle2 - angle1) % (2 * Math.PI);
  if (diffCW < 0) diffCW += 2 * Math.PI;

  // Always choose the shorter interior angle unless explicitly marked reflex
  let sweepFlag = 1;
  let arcDiff = diffCW;
  let midAngle = angle1 + diffCW / 2;

  if (!primitive.reflex && diffCW > Math.PI) {
    sweepFlag = 0;
    arcDiff = 2 * Math.PI - diffCW;
    midAngle = angle1 - arcDiff / 2;
  }

  const largeArcFlag = arcDiff > Math.PI ? 1 : 0;

  const p1x = vx + r * Math.cos(angle1);
  const p1y = vy + r * Math.sin(angle1);
  const p2x = vx + r * Math.cos(angle2);
  const p2y = vy + r * Math.sin(angle2);

  const stroke = adaptColor(primitive.stroke, 'var(--accent)');
  const strokeWidth = primitive.strokeWidth ?? 2.2;
  const fill = adaptColor(primitive.fill, 'var(--accent-soft)', true);
  const isFilled = fill !== 'none';

  const pathD = isFilled
    ? `M ${vx} ${vy} L ${p1x} ${p1y} A ${r} ${r} 0 ${largeArcFlag} ${sweepFlag} ${p2x} ${p2y} Z`
    : `M ${p1x} ${p1y} A ${r} ${r} 0 ${largeArcFlag} ${sweepFlag} ${p2x} ${p2y}`;

  const labelOffset = primitive.labelOffset ?? 18;
  const labelDist = r + labelOffset;
  const lx = vx + labelDist * Math.cos(midAngle);
  const ly = vy + labelDist * Math.sin(midAngle);

  return (
    <g key={`angle-arc-${index}`}>
      <path
        d={pathD}
        stroke={stroke}
        fill={isFilled ? fill : 'none'}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        opacity={isFilled ? 0.92 : 1}
      />
      {primitive.label && (
        <text
          x={lx}
          y={ly}
          fontSize={12.5}
          textAnchor="middle"
          dominantBaseline="central"
          fill={adaptColor(primitive.labelColor, 'var(--text-primary)')}
          fontFamily="var(--font-mono), ui-monospace, monospace"
          fontWeight={800}
        >
          {primitive.label}
        </text>
      )}
    </g>
  );
}

function renderPrimitive(
  primitive: any,
  index: number,
  arrowStartId: string,
  arrowEndId: string
) {
  switch (primitive.type) {
    case 'angle_arc':
      return renderAngleArc(primitive, index);

    case 'polygon': {
      const pointsStr = Array.isArray(primitive.points)
        ? primitive.points.map((pt: any) => (Array.isArray(pt) ? pt.join(',') : String(pt))).join(' ')
        : String(primitive.points || '');
      const adaptedFill = adaptColor(primitive.fill, 'var(--accent-soft)', true);

      return (
        <polygon
          key={`polygon-${index}`}
          points={pointsStr}
          stroke={adaptColor(primitive.stroke, 'var(--accent)')}
          fill={adaptedFill}
          fillOpacity={adaptedFill === 'none' ? 1 : 0.78}
          strokeWidth={primitive.strokeWidth ?? 2.4}
          strokeDasharray={primitive.strokeDasharray}
          strokeLinejoin="round"
        />
      );
    }

    case 'line': {
      const isDashed = primitive.dashed || primitive.strokeDasharray;
      return (
        <line
          key={`line-${index}`}
          x1={primitive.x1}
          y1={primitive.y1}
          x2={primitive.x2}
          y2={primitive.y2}
          stroke={adaptColor(
            primitive.stroke,
            isDashed ? 'var(--text-muted)' : 'var(--accent)'
          )}
          strokeWidth={primitive.strokeWidth ?? 2.4}
          strokeDasharray={primitive.strokeDasharray || (isDashed ? '6 4' : undefined)}
          strokeLinecap="round"
          markerStart={primitive.arrowStart ? `url(#${arrowStartId})` : undefined}
          markerEnd={primitive.arrowEnd ? `url(#${arrowEndId})` : undefined}
        />
      );
    }

    case 'circle': {
      const adaptedFill = adaptColor(primitive.fill, 'var(--accent-soft)', true);
      return (
        <circle
          key={`circle-${index}`}
          cx={primitive.cx}
          cy={primitive.cy}
          r={primitive.r}
          stroke={adaptColor(primitive.stroke, 'var(--accent)')}
          fill={adaptedFill}
          fillOpacity={adaptedFill === 'none' ? 1 : Number(primitive.r) <= 6 ? 1 : 0.65}
          strokeWidth={primitive.strokeWidth ?? 2.4}
          strokeDasharray={primitive.strokeDasharray}
        />
      );
    }

    case 'arc': {
      const arcPrimitive = primitive as ArcPrimitive;
      const adaptedFill = adaptColor(arcPrimitive.fill, 'none', true);
      const isFilled = adaptedFill !== 'none';

      if (isFilled) {
        return (
          <path
            key={`arc-${index}`}
            d={describeSector(
              arcPrimitive.cx,
              arcPrimitive.cy,
              arcPrimitive.r,
              arcPrimitive.startAngle,
              arcPrimitive.endAngle
            )}
            stroke={adaptColor(arcPrimitive.stroke, 'var(--accent)')}
            fill={adaptedFill}
            fillOpacity={0.78}
            strokeWidth={arcPrimitive.strokeWidth ?? 2.4}
            strokeLinejoin="round"
          />
        );
      }

      return (
        <path
          key={`arc-${index}`}
          d={describeArc(
            arcPrimitive.cx,
            arcPrimitive.cy,
            arcPrimitive.r,
            arcPrimitive.startAngle,
            arcPrimitive.endAngle
          )}
          stroke={adaptColor(arcPrimitive.stroke, 'var(--accent)')}
          fill="none"
          strokeWidth={arcPrimitive.strokeWidth ?? 2.4}
          strokeDasharray={arcPrimitive.strokeDasharray}
          strokeLinecap="round"
        />
      );
    }

    case 'right_angle': {
      const [vx, vy] = primitive.vertex || [0, 0];
      const [d1x, d1y] =
        Array.isArray(primitive.dir1) && primitive.dir1.length === 2
          ? primitive.dir1
          : [1, 0];
      const [d2x, d2y] =
        Array.isArray(primitive.dir2) && primitive.dir2.length === 2
          ? primitive.dir2
          : [0, 1];
      const s = Number(primitive.size) || 14;

      const len1 = Math.hypot(d1x, d1y) || 1;
      const len2 = Math.hypot(d2x, d2y) || 1;
      const u1x = d1x / len1;
      const u1y = d1y / len1;
      const u2x = d2x / len2;
      const u2y = d2y / len2;

      const p1x = vx + u1x * s;
      const p1y = vy + u1y * s;
      const p2x = vx + u2x * s;
      const p2y = vy + u2y * s;
      const cornerX = vx + u1x * s + u2x * s;
      const cornerY = vy + u1y * s + u2y * s;

      return (
        <polyline
          key={`right-angle-${index}`}
          points={`${p1x},${p1y} ${cornerX},${cornerY} ${p2x},${p2y}`}
          stroke={adaptColor(primitive.stroke, 'var(--warm)')}
          fill="none"
          strokeWidth={primitive.strokeWidth || 2.1}
          strokeLinejoin="miter"
        />
      );
    }

    case 'label':
      return (
        <text
          key={`label-${index}`}
          x={primitive.x}
          y={primitive.y}
          fontSize={primitive.fontSize ?? 13.5}
          textAnchor={primitive.anchor || 'middle'}
          fill={adaptColor(primitive.color, 'var(--text-primary)')}
          fontFamily="var(--font-sans), system-ui, sans-serif"
          fontWeight={800}
          dominantBaseline="central"
        >
          {primitive.text}
        </text>
      );

    default:
      return null;
  }
}

export default function VectorFigure({ figure, className = '' }: VectorFigureProps) {
  const uid = useId().replace(/:/g, '');
  const arrowStartId = `arrow-start-${uid}`;
  const arrowEndId = `arrow-end-${uid}`;
  const hasArrows = figure.primitives.some(
    (p) => p.type === 'line' && (p.arrowStart || p.arrowEnd)
  );

  return (
      <svg
      viewBox={figure.viewBox || '0 0 400 260'}
      className={`w-full h-auto select-none text-[var(--text-primary)] overflow-visible ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Geometry diagram"
      style={{ shapeRendering: 'geometricPrecision' }}
    >
      <defs>
        {hasArrows && (
          <>
            <marker
              id={arrowEndId}
              viewBox="0 0 10 7"
              refX="9"
              refY="3.5"
              markerWidth="7"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <polygon points="0 0, 10 3.5, 0 7" fill="var(--accent)" />
            </marker>
            <marker
              id={arrowStartId}
              viewBox="0 0 10 7"
              refX="1"
              refY="3.5"
              markerWidth="7"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <polygon points="10 0, 0 3.5, 10 7" fill="var(--accent)" />
            </marker>
          </>
        )}
      </defs>
      {figure.primitives.map((primitive, index) =>
        renderPrimitive(primitive, index, arrowStartId, arrowEndId)
      )}
    </svg>
  );
}
