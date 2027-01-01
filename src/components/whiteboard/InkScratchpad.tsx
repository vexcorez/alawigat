'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  PenTool,
  Highlighter,
  Eraser,
  Minus,
  Square,
  Circle,
  Undo2,
  Redo2,
  Trash2,
  Download,
  Grid3X3,
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

export type InkTool = 'pen' | 'highlighter' | 'line' | 'rect' | 'circle' | 'eraser';
export type PaperPattern = 'grid' | 'dots' | 'blank';

interface InkPoint {
  x: number;
  y: number;
  w: number;
}

interface InkStroke {
  tool: InkTool;
  color: string;
  baseWidth: number;
  points: InkPoint[];
}

const SWATCHES = [
  { label: 'Ink', value: '#0D120F' },
  { label: 'Neon Green', value: '#10E882' },
  { label: 'Deep Green', value: '#0B9E59' },
  { label: 'Marker Yellow', value: '#FACC15' },
  { label: 'Coral', value: '#EF4444' },
  { label: 'Chalk', value: '#F4F7F4' },
];

const WIDTHS = [
  { label: 'S', value: 2.5 },
  { label: 'M', value: 4.5 },
  { label: 'L', value: 8 },
];

const SHAPE_TOOLS: ReadonlySet<InkTool> = new Set(['line', 'rect', 'circle']);

function drawStroke(ctx: CanvasRenderingContext2D, stroke: InkStroke) {
  const pts = stroke.points;
  if (pts.length === 0) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (stroke.tool === 'eraser') {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.strokeStyle = 'rgba(0,0,0,1)';
    ctx.fillStyle = 'rgba(0,0,0,1)';
    ctx.globalAlpha = 1;
  } else if (stroke.tool === 'highlighter') {
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = stroke.color;
    ctx.fillStyle = stroke.color;
    ctx.globalAlpha = 0.34;
  } else {
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = stroke.color;
    ctx.fillStyle = stroke.color;
    ctx.globalAlpha = 1;
  }

  if (stroke.tool === 'line' && pts.length >= 2) {
    const start = pts[0];
    const end = pts[pts.length - 1];
    ctx.beginPath();
    ctx.lineWidth = stroke.baseWidth;
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (stroke.tool === 'rect' && pts.length >= 2) {
    const start = pts[0];
    const end = pts[pts.length - 1];
    ctx.beginPath();
    ctx.lineWidth = stroke.baseWidth;
    ctx.strokeRect(start.x, start.y, end.x - start.x, end.y - start.y);
    ctx.restore();
    return;
  }

  if (stroke.tool === 'circle' && pts.length >= 2) {
    const start = pts[0];
    const end = pts[pts.length - 1];
    const radius = Math.hypot(end.x - start.x, end.y - start.y);
    ctx.beginPath();
    ctx.lineWidth = stroke.baseWidth;
    ctx.arc(start.x, start.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (pts.length === 1) {
    const p = pts[0];
    ctx.beginPath();
    ctx.arc(p.x, p.y, Math.max(1, p.w * 0.5), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Quadratic Bezier midpoint smoothing with natural velocity-reactive width
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const midX = (prev.x + curr.x) * 0.5;
    const midY = (prev.y + curr.y) * 0.5;

    ctx.beginPath();
    ctx.lineWidth = stroke.tool === 'highlighter' ? stroke.baseWidth * 3.2 : curr.w;
    if (i === 1) {
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(midX, midY);
    } else {
      const prevPrev = pts[i - 2];
      const prevMidX = (prevPrev.x + prev.x) * 0.5;
      const prevMidY = (prevPrev.y + prev.y) * 0.5;
      ctx.moveTo(prevMidX, prevMidY);
      ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
    }
    ctx.stroke();
  }

  // Complete the final segment to the last point so short math marks (-, =, .) stay crisp
  const last = pts[pts.length - 1];
  const secondLast = pts[pts.length - 2];
  const lastMidX = (secondLast.x + last.x) * 0.5;
  const lastMidY = (secondLast.y + last.y) * 0.5;
  ctx.beginPath();
  ctx.lineWidth = stroke.tool === 'highlighter' ? stroke.baseWidth * 3.2 : last.w;
  ctx.moveTo(lastMidX, lastMidY);
  ctx.lineTo(last.x, last.y);
  ctx.stroke();

  ctx.restore();
}

function drawPaperForExport(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  pattern: PaperPattern,
  isDark: boolean
) {
  ctx.save();
  ctx.fillStyle = isDark ? '#0F1512' : '#FDFCF7';
  ctx.fillRect(0, 0, width, height);

  if (pattern === 'grid') {
    ctx.strokeStyle = isDark ? 'rgba(16,232,130,0.08)' : 'rgba(13,18,15,0.08)';
    ctx.lineWidth = 1;
    const step = 24;
    ctx.beginPath();
    for (let x = step; x < width; x += step) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, height);
    }
    for (let y = step; y < height; y += step) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
    }
    ctx.stroke();
  } else if (pattern === 'dots') {
    ctx.fillStyle = isDark ? 'rgba(16,232,130,0.18)' : 'rgba(13,18,15,0.18)';
    const step = 24;
    for (let x = step; x < width; x += step) {
      for (let y = step; y < height; y += step) {
        ctx.beginPath();
        ctx.arc(x, y, 1.25, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"]'));
}

interface InkScratchpadProps {
  storageKey?: string;
  transparent?: boolean;
  passThrough?: boolean;
  className?: string;
}

export default function InkScratchpad({
  storageKey = 'alawigat_ink_strokes_v1',
  transparent = false,
  passThrough = false,
  className = '',
}: InkScratchpadProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokesRef = useRef<InkStroke[]>([]);
  const redoRef = useRef<InkStroke[]>([]);
  const activeStrokeRef = useRef<InkStroke | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sizeRef = useRef({ width: 0, height: 0 });

  const [tool, setTool] = useState<InkTool>('pen');
  const [color, setColor] = useState<string>(isDark ? '#F4F7F4' : '#0D120F');
  const [baseWidth, setBaseWidth] = useState<number>(4.5);
  const [paper, setPaper] = useState<PaperPattern>('grid');
  const [counts, setCounts] = useState({ undo: 0, redo: 0 });

  useEffect(() => {
    setColor((prev) => {
      if (isDark && prev === '#0D120F') return '#F4F7F4';
      if (!isDark && prev === '#F4F7F4') return '#0D120F';
      return prev;
    });
  }, [isDark]);

  // Paper/grid rendered via CSS background so destination-out erasing never punches holes through it
  const paperStyle = useMemo<React.CSSProperties>(() => {
    if (transparent) return { backgroundColor: 'transparent' };
    const bg = isDark ? '#0F1512' : '#FDFCF7';
    if (paper === 'grid') {
      const lineColor = isDark ? 'rgba(16,232,130,0.08)' : 'rgba(13,18,15,0.08)';
      return {
        backgroundColor: bg,
        backgroundImage: `linear-gradient(to right, ${lineColor} 1px, transparent 1px), linear-gradient(to bottom, ${lineColor} 1px, transparent 1px)`,
        backgroundSize: '24px 24px',
        backgroundPosition: '0 0',
      };
    }
    if (paper === 'dots') {
      const dotColor = isDark ? 'rgba(16,232,130,0.22)' : 'rgba(13,18,15,0.20)';
      return {
        backgroundColor: bg,
        backgroundImage: `radial-gradient(${dotColor} 1.3px, transparent 1.3px)`,
        backgroundSize: '24px 24px',
        backgroundPosition: '12px 12px',
      };
    }
    return { backgroundColor: bg };
  }, [transparent, isDark, paper]);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width, height } = sizeRef.current;
    if (width <= 0 || height <= 0) return;

    ctx.clearRect(0, 0, width, height);
    for (const s of strokesRef.current) drawStroke(ctx, s);
    if (activeStrokeRef.current) drawStroke(ctx, activeStrokeRef.current);
  }, []);

  const scheduleRedraw = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      redraw();
    });
  }, [redraw]);

  const persistStrokes = useCallback(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(strokesRef.current.slice(-250)));
      } catch {}
    }, 350);
  }, [storageKey]);

  const syncSize = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const rect = container.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect.width));
    const height = Math.max(1, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

    sizeRef.current = { width, height };
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    redraw();
  }, [redraw]);

  // Restore saved vector strokes once per storageKey
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          strokesRef.current = parsed;
          setCounts({ undo: parsed.length, redo: 0 });
        }
      } else {
        strokesRef.current = [];
        setCounts({ undo: 0, redo: 0 });
      }
      redoRef.current = [];
      scheduleRedraw();
    } catch {}
  }, [storageKey, scheduleRedraw]);

  // Listen for external clear requests (e.g. Settings cache reset)
  useEffect(() => {
    const onExternalClear = () => {
      strokesRef.current = [];
      redoRef.current = [];
      activeStrokeRef.current = null;
      activePointerIdRef.current = null;
      setCounts({ undo: 0, redo: 0 });
      scheduleRedraw();
    };
    window.addEventListener('alawigat-scratchpad-cleared', onExternalClear);
    return () => window.removeEventListener('alawigat-scratchpad-cleared', onExternalClear);
  }, [scheduleRedraw]);

  useEffect(() => {
    syncSize();
    const ro = new ResizeObserver(() => syncSize());
    if (containerRef.current) ro.observe(containerRef.current);
    return () => {
      ro.disconnect();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [syncSize]);

  useEffect(() => {
    redraw();
  }, [redraw]);

  const handleUndo = useCallback(() => {
    const last = strokesRef.current.pop();
    if (!last) return;
    redoRef.current.push(last);
    setCounts({ undo: strokesRef.current.length, redo: redoRef.current.length });
    scheduleRedraw();
    persistStrokes();
  }, [persistStrokes, scheduleRedraw]);

  const handleRedo = useCallback(() => {
    const item = redoRef.current.pop();
    if (!item) return;
    strokesRef.current.push(item);
    setCounts({ undo: strokesRef.current.length, redo: redoRef.current.length });
    scheduleRedraw();
    persistStrokes();
  }, [persistStrokes, scheduleRedraw]);

  const handleClear = useCallback(() => {
    if (strokesRef.current.length === 0 && redoRef.current.length === 0) return;
    strokesRef.current = [];
    redoRef.current = [];
    activeStrokeRef.current = null;
    activePointerIdRef.current = null;
    setCounts({ undo: 0, redo: 0 });
    scheduleRedraw();
    try {
      localStorage.removeItem(storageKey);
    } catch {}
  }, [scheduleRedraw, storageKey]);

  const handleExport = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { width, height } = sizeRef.current;
    const dpr = canvas.width / Math.max(1, width);

    const out = document.createElement('canvas');
    out.width = canvas.width;
    out.height = canvas.height;
    const outCtx = out.getContext('2d');
    if (!outCtx) return;

    if (!transparent) {
      outCtx.save();
      outCtx.scale(dpr, dpr);
      drawPaperForExport(outCtx, width, height, paper, isDark);
      outCtx.restore();
    }
    outCtx.drawImage(canvas, 0, 0);

    const link = document.createElement('a');
    link.download = `alawi-scratchpad-${Date.now()}.png`;
    link.href = out.toDataURL('image/png');
    link.click();
  };

  // Keyboard shortcuts inside scratchpad scope, never hijacking inputs/textareas
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isEditableElement(e.target)) return;
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      const key = e.key.toLowerCase();
      if (key === 'z' && e.shiftKey) {
        e.preventDefault();
        handleRedo();
      } else if (key === 'z') {
        e.preventDefault();
        handleUndo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleUndo, handleRedo]);

  const calcPoint = (clientX: number, clientY: number, pressure: number): InkPoint => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const now = performance.now();
    const prev = activeStrokeRef.current?.points.at(-1);

    if (tool === 'eraser') {
      return { x, y, w: baseWidth * 5.2 };
    }
    if (tool === 'highlighter' || SHAPE_TOOLS.has(tool)) {
      return { x, y, w: baseWidth };
    }

    // Apple-Pencil-inspired pressure + velocity ink width curve
    let width = baseWidth;
    if (pressure > 0 && pressure !== 0.5) {
      width = baseWidth * (0.55 + pressure * 0.95);
    } else if (prev) {
      const dist = Math.hypot(x - prev.x, y - prev.y);
      const dt = Math.max(1, now - lastTimeRef.current);
      const speed = dist / dt;
      const target = Math.max(
        baseWidth * 0.52,
        Math.min(baseWidth * 1.28, baseWidth * (1.18 - speed * 0.35))
      );
      width = prev.w * 0.6 + target * 0.4;
    }
    lastTimeRef.current = now;
    return { x, y, w: width };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (passThrough) return;
    // Ignore secondary touches (palm rest) while a pointer is already drawing
    if (activePointerIdRef.current !== null && activePointerIdRef.current !== e.pointerId) {
      return;
    }
    // Only primary mouse button for mouse pointers
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    e.preventDefault();
    activePointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    lastTimeRef.current = performance.now();

    const p = calcPoint(e.clientX, e.clientY, e.pressure);
    activeStrokeRef.current = {
      tool,
      color: tool === 'highlighter' && color === '#0D120F' ? '#FACC15' : color,
      baseWidth,
      points: [p],
    };
    redoRef.current = [];
    scheduleRedraw();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!activeStrokeRef.current || passThrough) return;
    if (activePointerIdRef.current !== e.pointerId) return;
    e.preventDefault();

    const native = e.nativeEvent as PointerEvent;
    const events = typeof native.getCoalescedEvents === 'function' ? native.getCoalescedEvents() : [native];

    for (const ev of events) {
      const p = calcPoint(ev.clientX, ev.clientY, ev.pressure);
      if (SHAPE_TOOLS.has(activeStrokeRef.current.tool)) {
        if (activeStrokeRef.current.points.length === 1) {
          activeStrokeRef.current.points.push(p);
        } else {
          activeStrokeRef.current.points[1] = p;
        }
      } else {
        activeStrokeRef.current.points.push(p);
      }
    }
    scheduleRedraw();
  };

  const finishStroke = (e: React.PointerEvent<HTMLCanvasElement>, cancelled: boolean) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    activePointerIdRef.current = null;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {}

    if (!activeStrokeRef.current) return;
    const stroke = activeStrokeRef.current;
    activeStrokeRef.current = null;

    if (!cancelled || stroke.points.length > 1) {
      strokesRef.current.push(stroke);
      setCounts({ undo: strokesRef.current.length, redo: 0 });
      persistStrokes();
    }
    scheduleRedraw();
  };

  const cyclePaper = () => {
    setPaper((p) => (p === 'grid' ? 'dots' : p === 'dots' ? 'blank' : 'grid'));
  };

  const tools = [
    { id: 'pen' as const, icon: PenTool, title: 'Ink Pen' },
    { id: 'highlighter' as const, icon: Highlighter, title: 'Highlighter' },
    { id: 'line' as const, icon: Minus, title: 'Straight Line (Geometry)' },
    { id: 'rect' as const, icon: Square, title: 'Rectangle (Geometry)' },
    { id: 'circle' as const, icon: Circle, title: 'Circle (Center to Radius)' },
    { id: 'eraser' as const, icon: Eraser, title: 'Eraser' },
  ];

  return (
    <div className={`flex flex-col h-full w-full min-h-0 ${className}`}>
      {/* Neo-Brutalist Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] shrink-0">
        <div className="flex flex-wrap items-center gap-1">
          {tools.map((item) => {
            const active = tool === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTool(item.id)}
                title={item.title}
                aria-label={item.title}
                aria-pressed={active}
                className={`w-8 h-8 md:w-9 md:h-9 rounded-lg border-2 flex items-center justify-center cursor-pointer transition-transform active:translate-y-0.5 ${
                  active
                    ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F] shadow-[2px_2px_0px_#0D120F]'
                    : 'bg-[var(--card-bg)] border-[var(--ink-border)] text-[var(--text-primary)] hover:bg-[var(--panel-subtle)]'
                }`}
              >
                <item.icon className="w-4 h-4" />
              </button>
            );
          })}

          <div className="w-px h-5 bg-[var(--ink-border)]/25 mx-1" />

          {WIDTHS.map((w) => (
            <button
              key={w.label}
              type="button"
              onClick={() => setBaseWidth(w.value)}
              className={`w-8 h-8 md:w-9 md:h-9 rounded-md font-mono text-[10px] font-extrabold border-2 cursor-pointer ${
                baseWidth === w.value
                  ? 'bg-[var(--warm)] border-[#0D120F] text-[#0D120F]'
                  : 'bg-[var(--card-bg)] border-[var(--ink-border)] text-[var(--text-muted)]'
              }`}
              title={`Stroke ${w.label}`}
              aria-label={`Stroke width ${w.label}`}
            >
              {w.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {SWATCHES.map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => {
                setColor(s.value);
                if (tool === 'eraser') setTool('pen');
              }}
              title={s.label}
              aria-label={s.label}
              className={`w-6 h-6 rounded-full border-2 border-[#0D120F] cursor-pointer transition-transform ${
                color === s.value && tool !== 'eraser' ? 'scale-115 ring-2 ring-[var(--accent)]' : ''
              }`}
              style={{ backgroundColor: s.value }}
            />
          ))}
        </div>

        <div className="flex items-center gap-1">
          {!transparent && (
            <button
              type="button"
              onClick={cyclePaper}
              title={`Paper: ${paper}`}
              aria-label={`Cycle paper pattern, currently ${paper}`}
              className="h-8 md:h-9 px-2 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] text-[10px] font-mono font-extrabold uppercase flex items-center gap-1 cursor-pointer"
            >
              <Grid3X3 className="w-3.5 h-3.5" />
              <span>{paper}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleUndo}
            disabled={counts.undo === 0}
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
            className="w-8 h-8 md:w-9 md:h-9 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] flex items-center justify-center disabled:opacity-35 cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={counts.redo === 0}
            title="Redo (Ctrl+Shift+Z)"
            aria-label="Redo"
            className="w-8 h-8 md:w-9 md:h-9 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] flex items-center justify-center disabled:opacity-35 cursor-pointer"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleExport}
            title="Save PNG"
            aria-label="Save scratchpad as PNG"
            className="w-8 h-8 md:w-9 md:h-9 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] flex items-center justify-center cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleClear}
            title="Clear pad"
            aria-label="Clear scratchpad"
            className="w-8 h-8 md:w-9 md:h-9 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--danger-soft)] text-[var(--danger)] flex items-center justify-center cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Crisp Retina Ink Canvas (paper pattern lives on container CSS so eraser never punches holes) */}
      <div
        ref={containerRef}
        style={paperStyle}
        className={`relative flex-1 min-h-0 w-full overflow-hidden ${
          passThrough ? 'pointer-events-none' : 'cursor-crosshair touch-none'
        }`}
      >
        <canvas
          ref={canvasRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={(e) => finishStroke(e, false)}
          onPointerCancel={(e) => finishStroke(e, true)}
          className="block w-full h-full touch-none"
        />
      </div>
    </div>
  );
}
