import type { GATFigure, GATQuestion, OptionId, QuestionOption } from '@/types/gat';
import { COMPARISON_OPTIONS } from '@/types/gat';

/**
 * Strips AI grounding artifacts, web citation tags, OCR noise,
 * and span markers such as:
 * - [span_33](start_span)
 * - [span_33](end_span)
 * - [citation:...]
 */
export function cleanQuestionText(input: any): string {
  if (input === null || input === undefined) return '';
  const text = String(input);
  return text
    // Strip [span_XX](start_span) and [span_XX](end_span)
    .replace(/\[span_\d+\]\((?:start_span|end_span)\)/gi, '')
    // Strip any general [span_...](...)
    .replace(/\[span_[^\]]*\]\([^\)]*\)/gi, '')
    // Strip citation links like [citation:123] or [12]
    .replace(/\[citation:[^\]]+\]/gi, '')
    // Normalize spaces while preserving intentional newlines
    .replace(/[ \t]+/g, ' ')
    .trim();
}

/**
 * Robustly extracts derivation / explanation steps from any question object,
 * handling variations in property names (explanationSteps, derivationSteps,
 * derivation_steps, explanation_steps, steps, solutionSteps, explanation, etc.)
 */
export function getQuestionExplanationSteps(question: any): string[] {
  if (!question || typeof question !== 'object') return [];

  const raw =
    question.explanationSteps ??
    question.derivationSteps ??
    question.derivation_steps ??
    question.explanation_steps ??
    question.steps ??
    question.solutionSteps ??
    question.solution_steps ??
    question.explanation ??
    question.explanations ??
    question.solution;

  if (Array.isArray(raw)) {
    return raw
      .map((item) => cleanQuestionText(typeof item === 'string' ? item : String(item)))
      .filter((s) => s.length > 0);
  }

  if (typeof raw === 'string' && raw.trim().length > 0) {
    const text = cleanQuestionText(raw);
    const lines = text
      .split(/\r?\n+/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (lines.length > 0) {
      return lines;
    }
    return [text];
  }

  return [];
}

/**
 * Robustly extracts the mental math / speed shortcut rule from any question object,
 * handling variations in property names.
 */
export function getQuestionShortcut(question: any): string | null {
  if (!question || typeof question !== 'object') return null;

  const raw =
    question.speedShortcut ??
    question.shortcutRule ??
    question.shortcut_rule ??
    question.speed_shortcut ??
    question.shortcut ??
    question.rule;

  if (typeof raw === 'string' && raw.trim().length > 0) {
    return cleanQuestionText(raw);
  }

  return null;
}

/**
 * Automatically synthesizes a clean, high-precision SVG geometric figure
 * for standard Qiyas geometry problems when an AI prompt generator omitted
 * the explicit `figure` property.
 */
export function autoGenerateGeometryFigure(promptText: string): GATFigure | undefined {
  const p = promptText.toLowerCase();

  // 1. Internally Tangent Circles (e.g., Circle k tangent to Circle j)
  if (p.includes('internally tangent') || (p.includes('circle') && p.includes('tangent') && p.includes('radius'))) {
    return {
      type: 'geometry',
      viewBox: '0 0 400 280',
      primitives: [
        // Outer circle j (R = 100) centered at (200, 140)
        { type: 'circle', cx: 200, cy: 140, r: 100, stroke: '#2563eb', fill: 'rgba(37,99,235,0.04)', strokeWidth: 2.5 },
        // Inner circle k (r = 50) tangent at bottom (200, 240), center at (200, 190)
        { type: 'circle', cx: 200, cy: 190, r: 50, stroke: '#0284c7', fill: 'rgba(2,132,199,0.12)', strokeWidth: 2.5 },
        // Radius line for outer circle
        { type: 'line', x1: 200, y1: 140, x2: 200, y2: 40, stroke: '#71717a', strokeWidth: 1.5, dashed: true },
        // Center point dots
        { type: 'circle', cx: 200, cy: 140, r: 3.5, stroke: '#2563eb', fill: '#2563eb' },
        { type: 'circle', cx: 200, cy: 190, r: 3.5, stroke: '#0284c7', fill: '#0284c7' },
        // Labels
        { type: 'label', text: 'Circle j', x: 260, y: 70, fontSize: 16, anchor: 'start', color: '#2563eb' },
        { type: 'label', text: 'Circle k', x: 200, y: 195, fontSize: 15, anchor: 'middle', color: '#0369a1' },
        { type: 'label', text: 'R', x: 190, y: 90, fontSize: 14, anchor: 'end' },
      ],
    };
  }

  // 2. Semicircle with Inscribed Triangle (diameter = hypotenuse)
  if (p.includes('semicircle') && (p.includes('inscribed') || p.includes('triangle') || p.includes('hypotenuse'))) {
    return {
      type: 'geometry',
      viewBox: '0 0 420 250',
      primitives: [
        // Semicircle arc (cx=210, cy=200, r=140)
        { type: 'arc', cx: 210, cy: 200, r: 140, startAngle: 180, endAngle: 0, stroke: '#2563eb', fill: 'rgba(37,99,235,0.04)', strokeWidth: 2.5 },
        // Diameter base line
        { type: 'line', x1: 70, y1: 200, x2: 350, y2: 200, stroke: '#2563eb', strokeWidth: 2.5 },
        // Inscribed right triangle: vertex on arc at (154, 72)
        { type: 'polygon', points: '70,200 350,200 154,72', stroke: '#09090b', fill: 'rgba(9,9,11,0.03)', strokeWidth: 2 },
        // Right angle mark at inscribed vertex
        { type: 'right_angle', vertex: [154, 72], dir1: [-0.55, 0.83], dir2: [0.83, 0.55], size: 14, stroke: '#2563eb' },
        // Center of circle dot
        { type: 'circle', cx: 210, cy: 200, r: 3.5, stroke: '#2563eb', fill: '#2563eb' },
        // Labels
        { type: 'label', text: 'A', x: 55, y: 210, fontSize: 16, anchor: 'middle' },
        { type: 'label', text: 'B', x: 365, y: 210, fontSize: 16, anchor: 'middle' },
        { type: 'label', text: 'C', x: 154, y: 55, fontSize: 16, anchor: 'middle' },
        { type: 'label', text: 'd (Diameter)', x: 210, y: 225, fontSize: 13, anchor: 'middle', color: '#71717a' },
      ],
    };
  }

  // 3. Angles Surrounding a Single Vertex (e.g. 140°, 90°, x)
  if (p.includes('vertex') && (p.includes('angles surround') || p.includes('single vertex') || p.includes('adjacent angles'))) {
    return {
      type: 'geometry',
      viewBox: '0 0 380 280',
      primitives: [
        // Central vertex X at (190, 140)
        // Ray 1: horizontal right (190,140) to (310,140)
        { type: 'line', x1: 190, y1: 140, x2: 310, y2: 140, stroke: '#2563eb', strokeWidth: 2.5, arrowEnd: true },
        // Ray 2: straight up 90° (190,140) to (190,30)
        { type: 'line', x1: 190, y1: 140, x2: 190, y2: 30, stroke: '#2563eb', strokeWidth: 2.5, arrowEnd: true },
        // Ray 3: angled down-left ~230° (190,140) to (95, 230)
        { type: 'line', x1: 190, y1: 140, x2: 95, y2: 230, stroke: '#2563eb', strokeWidth: 2.5, arrowEnd: true },
        // Right angle mark between up ray and right ray
        { type: 'right_angle', vertex: [190, 140], dir1: [1, 0], dir2: [0, -1], size: 18, stroke: '#0284c7' },
        // Angle arc for 140° between up ray and down-left ray
        { type: 'angle_arc', vertex: [190, 140], from: [190, 30], to: [95, 230], radius: 45, stroke: '#2563eb', fill: 'rgba(37,99,235,0.08)', strokeWidth: 2, label: '140°', labelOffset: 22 },
        // Angle arc for x between down-left ray and horizontal right ray
        { type: 'angle_arc', vertex: [190, 140], from: [95, 230], to: [310, 140], radius: 45, stroke: '#ea580c', fill: 'rgba(234,88,12,0.08)', strokeWidth: 2, label: 'x', labelOffset: 22, labelColor: '#c2410c' },
        // Vertex dot and label
        { type: 'circle', cx: 190, cy: 140, r: 4, stroke: '#09090b', fill: '#09090b' },
        { type: 'label', text: '90°', x: 225, y: 110, fontSize: 13, anchor: 'start', color: '#0284c7' },
      ],
    };
  }

  // 4. Rectangle with Transversal & Consecutive Line Angles (e.g. 63°, x, 55°)
  if (p.includes('transversal') || (p.includes('rectangle') && (p.includes('alternate interior') || p.includes('straight base line')))) {
    return {
      type: 'geometry',
      viewBox: '0 0 420 240',
      primitives: [
        // Rectangle ABCD (x=60..360, y=50..190)
        { type: 'polygon', points: '60,50 360,50 360,190 60,190', stroke: '#2563eb', fill: 'rgba(37,99,235,0.03)', strokeWidth: 2.5 },
        // Transversal line from (130, 50) to (270, 190)
        { type: 'line', x1: 130, y1: 50, x2: 270, y2: 190, stroke: '#09090b', strokeWidth: 2 },
        // Additional ray meeting at base (270, 190) to show angles along straight line
        { type: 'line', x1: 270, y1: 190, x2: 200, y2: 100, stroke: '#0284c7', strokeWidth: 1.8, dashed: true },
        // Angle labels at top and bottom
        { type: 'label', text: '55°', x: 160, y: 72, fontSize: 14, anchor: 'middle', color: '#2563eb' },
        { type: 'label', text: '63°', x: 235, y: 180, fontSize: 14, anchor: 'middle', color: '#09090b' },
        { type: 'label', text: 'x', x: 265, y: 165, fontSize: 16, anchor: 'middle', color: '#ea580c' },
        { type: 'label', text: '55°', x: 305, y: 180, fontSize: 14, anchor: 'middle', color: '#2563eb' },
      ],
    };
  }

  // 5. Square with 4 Shaded Corner Triangles
  if (p.includes('four identical right triangles') || (p.includes('square') && p.includes('corner triangles'))) {
    return {
      type: 'geometry',
      viewBox: '0 0 340 340',
      primitives: [
        // Outer square (40,40 to 300,300)
        { type: 'polygon', points: '40,40 300,40 300,300 40,300', stroke: '#2563eb', fill: 'none', strokeWidth: 2.5 },
        // Top-left triangle: (40,40), (140,40), (40,200)
        { type: 'polygon', points: '40,40 140,40 40,200', stroke: '#2563eb', fill: 'rgba(37,99,235,0.2)', strokeWidth: 2 },
        // Top-right triangle: (300,40), (300,140), (140,40)
        { type: 'polygon', points: '300,40 300,140 140,40', stroke: '#2563eb', fill: 'rgba(37,99,235,0.2)', strokeWidth: 2 },
        // Bottom-right triangle: (300,300), (200,300), (300,140)
        { type: 'polygon', points: '300,300 200,300 300,140', stroke: '#2563eb', fill: 'rgba(37,99,235,0.2)', strokeWidth: 2 },
        // Bottom-left triangle: (40,300), (40,200), (200,300)
        { type: 'polygon', points: '40,300 40,200 200,300', stroke: '#2563eb', fill: 'rgba(37,99,235,0.2)', strokeWidth: 2 },
        // Labels for legs
        { type: 'label', text: '4', x: 90, y: 32, fontSize: 14, anchor: 'middle' },
        { type: 'label', text: '6', x: 26, y: 120, fontSize: 14, anchor: 'middle' },
      ],
    };
  }

  // 6. Trapezoid (bases & height)
  if (p.includes('trapezoid')) {
    return {
      type: 'geometry',
      viewBox: '0 0 420 260',
      primitives: [
        { type: 'polygon', points: '120,60 280,60 350,210 70,210', stroke: '#2563eb', fill: 'rgba(37,99,235,0.06)', strokeWidth: 2.5 },
        { type: 'line', x1: 120, y1: 60, x2: 120, y2: 210, stroke: '#71717a', strokeWidth: 1.8, dashed: true },
        { type: 'right_angle', vertex: [120, 210], dir1: [1, 0], dir2: [0, -1], size: 14, stroke: '#71717a' },
        { type: 'label', text: 'b₁ (Top Base)', x: 200, y: 45, fontSize: 14, anchor: 'middle' },
        { type: 'label', text: 'b₂ (Bottom Base)', x: 210, y: 235, fontSize: 14, anchor: 'middle' },
        { type: 'label', text: 'h', x: 105, y: 140, fontSize: 14, anchor: 'middle', color: '#71717a' },
      ],
    };
  }

  // 7. Parallelogram with Diagonal / Attached Right Triangle
  if (p.includes('parallelogram')) {
    return {
      type: 'geometry',
      viewBox: '0 0 420 240',
      primitives: [
        { type: 'polygon', points: '110,60 330,60 270,180 50,180', stroke: '#2563eb', fill: 'rgba(37,99,235,0.05)', strokeWidth: 2.5 },
        { type: 'line', x1: 110, y1: 60, x2: 270, y2: 180, stroke: '#0284c7', strokeWidth: 2, dashed: true },
        { type: 'label', text: 'A', x: 95, y: 55, fontSize: 16, anchor: 'middle' },
        { type: 'label', text: 'B', x: 345, y: 55, fontSize: 16, anchor: 'middle' },
        { type: 'label', text: 'C', x: 285, y: 195, fontSize: 16, anchor: 'middle' },
        { type: 'label', text: 'D', x: 35, y: 195, fontSize: 16, anchor: 'middle' },
      ],
    };
  }

  // 8. Triangle Midsegment Theorem
  if (p.includes('midpoint') && p.includes('triangle')) {
    return {
      type: 'geometry',
      viewBox: '0 0 400 260',
      primitives: [
        { type: 'polygon', points: '200,50 340,210 60,210', stroke: '#2563eb', fill: 'rgba(37,99,235,0.04)', strokeWidth: 2.5 },
        // Midsegment between left midpoint (130, 130) and right midpoint (270, 130)
        { type: 'line', x1: 130, y1: 130, x2: 270, y2: 130, stroke: '#ea580c', strokeWidth: 2.5 },
        { type: 'circle', cx: 130, cy: 130, r: 3.5, stroke: '#ea580c', fill: '#ea580c' },
        { type: 'circle', cx: 270, cy: 130, r: 3.5, stroke: '#ea580c', fill: '#ea580c' },
        { type: 'label', text: 'E', x: 200, y: 38, fontSize: 16, anchor: 'middle' },
        { type: 'label', text: 'F', x: 110, y: 130, fontSize: 15, anchor: 'end', color: '#ea580c' },
        { type: 'label', text: 'B', x: 290, y: 130, fontSize: 15, anchor: 'start', color: '#ea580c' },
        { type: 'label', text: 'A', x: 45, y: 220, fontSize: 16, anchor: 'middle' },
        { type: 'label', text: 'C', x: 355, y: 220, fontSize: 16, anchor: 'middle' },
      ],
    };
  }

  // 9. Standard Right Triangle fallback
  if (p.includes('right triangle') || p.includes('hypotenuse') || p.includes('pythagorean')) {
    return {
      type: 'geometry',
      viewBox: '0 0 380 260',
      primitives: [
        { type: 'polygon', points: '80,210 320,210 80,60', stroke: '#2563eb', fill: 'rgba(37,99,235,0.05)', strokeWidth: 2.5 },
        { type: 'right_angle', vertex: [80, 210], dir1: [1, 0], dir2: [0, -1], size: 16, stroke: '#2563eb' },
        { type: 'label', text: 'A', x: 70, y: 50, fontSize: 16, anchor: 'middle' },
        { type: 'label', text: 'C', x: 65, y: 225, fontSize: 16, anchor: 'middle' },
        { type: 'label', text: 'B', x: 335, y: 225, fontSize: 16, anchor: 'middle' },
      ],
    };
  }

  return undefined;
}

/**
 * Robustly normalizes any raw figure representation from AI JSON or API payloads.
 */
export function normalizeFigure(rawFigure: any, promptText: string, topic?: string): GATFigure | undefined {
  if (typeof rawFigure === 'string' && rawFigure.trim().length > 0) {
    const s = rawFigure.trim();
    if (s.startsWith('<svg') || s.includes('<svg')) {
      return {
        type: 'custom_svg',
        viewBox: '0 0 400 260',
        svgContent: s,
      };
    }
  }

  if (rawFigure && typeof rawFigure === 'object') {
    // If it has primitives or elements array
    const rawPrimitives = Array.isArray(rawFigure.primitives)
      ? rawFigure.primitives
      : Array.isArray(rawFigure.elements)
      ? rawFigure.elements
      : null;

    if (rawPrimitives && rawPrimitives.length > 0) {
      return {
        type: 'geometry',
        viewBox: rawFigure.viewBox || '0 0 320 200',
        primitives: rawPrimitives,
      };
    }

    // If it's custom svg with svg / svgContent
    if (rawFigure.svgContent || rawFigure.svg) {
      return {
        type: 'custom_svg',
        viewBox: rawFigure.viewBox || '0 0 400 260',
        svgContent: String(rawFigure.svgContent || rawFigure.svg),
      };
    }

    // Supported UniversalFigure types
    if (
      rawFigure.type === 'bar_chart' ||
      rawFigure.type === 'line_graph' ||
      rawFigure.type === 'pie_chart' ||
      rawFigure.type === 'coordinate_plane' ||
      rawFigure.type === 'data_table'
    ) {
      return rawFigure as GATFigure;
    }
  }

  // If no figure was provided but the topic is geometry (or describes geometry), synthesize one
  if (topic === 'geometry' || (promptText && promptText.length > 15)) {
    return autoGenerateGeometryFigure(promptText);
  }

  return undefined;
}

/**
 * Normalizes any question data into a compliant GATQuestion object.
 * Guarantees that AI search citations ([span_...]) are purged,
 * figures are fully typed and normalized, and all options are valid.
 */
export function normalizeQuestion(raw: any): GATQuestion {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid question object');
  }

  const id = String(raw.id || raw._id || `q-${Math.random().toString(36).substring(2, 9)}`).trim();
  const rawType = String(raw.type || '').toLowerCase();
  const isComparison =
    rawType === 'comparison' ||
    rawType === 'quantitative_comparison' ||
    rawType === 'quant_comp' ||
    Boolean(raw.columnA || raw.columnB || raw.comparisonQuantities);

  const category = (raw.category === 'verbal' ? 'verbal' : 'quantitative') as 'quantitative' | 'verbal';
  const topic = raw.topic || (category === 'quantitative' ? 'algebra' : 'reading_comprehension');
  const rawDiff = String(raw.difficulty || '').toLowerCase().trim();
  const difficulty =
    rawDiff === 'foundation' || rawDiff === 'easy' || rawDiff === 'benchmark' || rawDiff === 'basic'
      ? 'foundation'
      : rawDiff === 'advanced' || rawDiff === 'hard' || rawDiff === 'elite'
      ? 'advanced'
      : 'target';

  // Normalize and clean prompt & context
  const rawPrompt = String(raw.prompt || raw.context || raw.question || '');
  const prompt = cleanQuestionText(rawPrompt);
  const rawContext = isComparison ? String(raw.context || raw.prompt || '') : undefined;
  const context = rawContext ? cleanQuestionText(rawContext) : undefined;

  // Normalize options
  let options: QuestionOption[] = [];
  if (isComparison) {
    options = Array.isArray(raw.options) && raw.options.length > 0 ? raw.options : COMPARISON_OPTIONS;
  } else if (Array.isArray(raw.options)) {
    options = raw.options.map((opt: any, idx: number) => {
      const defaultId = (['A', 'B', 'C', 'D'][idx] || 'A') as OptionId;
      if (typeof opt === 'string' || typeof opt === 'number') {
        return { id: defaultId, text: cleanQuestionText(opt) };
      }
      return {
        id: (opt.id || opt.label || defaultId) as OptionId,
        text: cleanQuestionText(opt.text || opt.value || opt.label || ''),
      };
    });
  }

  // Normalize correct option
  const correctOption = (
    String(raw.correctOption || raw.correct_option || raw.answer || 'A').toUpperCase().trim()
  ) as OptionId;

  // Normalize explanation steps
  const steps = getQuestionExplanationSteps(raw);
  const fallbackSteps = steps.length > 0 ? steps : [];

  // Normalize speed shortcut
  const shortcut = getQuestionShortcut(raw) || '';

  // Normalize figure (with auto-diagram synthesis for geometry questions lacking figure)
  const figure = normalizeFigure(raw.figure, prompt, topic);

  const normalized: any = {
    id,
    type: isComparison ? 'comparison' : 'multiple_choice',
    category,
    topic,
    difficulty,
    prompt,
    options,
    correctOption,
    explanationSteps: fallbackSteps,
    derivationSteps: fallbackSteps,
    speedShortcut: shortcut,
    shortcutRule: shortcut,
  };

  if (isComparison) {
    normalized.context = context || prompt;
    normalized.columnA = cleanQuestionText(raw.columnA || raw.comparisonQuantities?.columnA || raw.comparison_quantities?.columnA || '');
    normalized.columnB = cleanQuestionText(raw.columnB || raw.comparisonQuantities?.columnB || raw.comparison_quantities?.columnB || '');
  }

  if (figure) {
    normalized.figure = figure;
  }
  if (raw.readingPassage) {
    normalized.readingPassage = cleanQuestionText(raw.readingPassage);
  }

  return normalized as GATQuestion;
}
