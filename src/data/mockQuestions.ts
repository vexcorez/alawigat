import type { GATQuestion } from '@/types/gat';

export const mockQuestions: GATQuestion[] = [
  // ─── Q1: Geometry - 45-45-90 Right Triangle (Question 1.211) ────────
  {
    id: 'q1-211',
    type: 'multiple_choice',
    category: 'quantitative',
    topic: 'geometry',
    prompt:
      'In the right triangle $ABC$, right-angled at $C$ with $m\\angle B = 45^\\circ$, if leg $AC = 8\\sqrt{2}$, what is the length of hypotenuse $AB$?',
    figure: {
      type: 'geometry',
      viewBox: '0 0 420 300',
      primitives: [
        {
          type: 'polygon',
          points: '90,240 330,240 90,60',
          stroke: '#2563eb',
          fill: 'rgba(37, 99, 235, 0.05)',
          strokeWidth: 2.5,
        },
        {
          type: 'right_angle',
          vertex: [90, 240],
          dir1: [1, 0],
          dir2: [0, -1],
          size: 18,
        },
        {
          type: 'angle_arc',
          vertex: [330, 240],
          from: [90, 240],
          to: [90, 60],
          radius: 40,
          stroke: '#2563eb',
          fill: 'rgba(37, 99, 235, 0.1)',
          strokeWidth: 2,
          label: '45°',
          labelOffset: 20,
        },
        { type: 'label', text: 'A', x: 74, y: 48, fontSize: 18, anchor: 'middle' },
        { type: 'label', text: 'C', x: 74, y: 254, fontSize: 18, anchor: 'middle' },
        { type: 'label', text: 'B', x: 346, y: 254, fontSize: 18, anchor: 'middle' },
        { type: 'label', text: '8√2', x: 55, y: 150, fontSize: 16, anchor: 'middle' },
        { type: 'label', text: '?', x: 220, y: 135, fontSize: 18, anchor: 'middle' },
      ],
    },
    options: [
      { id: 'A', text: '$8$' },
      { id: 'B', text: '$16$' },
      { id: 'C', text: '$8\\sqrt{3}$' },
      { id: 'D', text: '$16\\sqrt{2}$' },
    ],
    correctOption: 'B',
    speedShortcut:
      '45-45-90 Triangle Shortcut:\nHypotenuse = Leg × √2\nAB = (8√2) × √2 = 8 × 2 = 16',
    shortcutRule: 'Hypotenuse = Leg × √2 in any 45-45-90 triangle: (8√2) × √2 = 16.',
    explanationSteps: [
      'In any 45°-45°-90° right triangle, the sides are in the exact ratio $1 : 1 : \\sqrt{2}$.',
      'The hypotenuse length is equal to leg $\\times \\sqrt{2}$.',
      'Given leg $AC = 8\\sqrt{2}$:',
      'Hypotenuse $AB = 8\\sqrt{2} \\times \\sqrt{2} = 8 \\times 2 = 16$.',
      'Correct Choice: (B) - 16.',
    ],
    derivationSteps: [
      'In any 45°-45°-90° right triangle, the sides are in the exact ratio $1 : 1 : \\sqrt{2}$.',
      'Hypotenuse $AB = 8\\sqrt{2} \\times \\sqrt{2} = 8 \\times 2 = 16$.',
    ],
  },

  // ─── Q-GEO-SCREENSHOT-1: Internally Tangent Circles ─────────────────
  {
    id: 'q-circle-tangent-01',
    type: 'multiple_choice',
    category: 'quantitative',
    topic: 'geometry',
    difficulty: 'target',
    prompt:
      'Circle $k$ is internally tangent to circle $j$ such that the diameter of circle $k$ equals the radius of circle $j$. If the area of circle $k$ is $36\\pi$, find the area of circle $j$.',
    figure: {
      type: 'geometry',
      viewBox: '0 0 400 280',
      primitives: [
        { type: 'circle', cx: 200, cy: 140, r: 100, stroke: '#2563eb', fill: 'rgba(37,99,235,0.04)', strokeWidth: 2.5 },
        { type: 'circle', cx: 200, cy: 190, r: 50, stroke: '#0284c7', fill: 'rgba(2,132,199,0.12)', strokeWidth: 2.5 },
        { type: 'line', x1: 200, y1: 140, x2: 200, y2: 40, stroke: '#71717a', strokeWidth: 1.5, dashed: true },
        { type: 'circle', cx: 200, cy: 140, r: 3.5, stroke: '#2563eb', fill: '#2563eb' },
        { type: 'circle', cx: 200, cy: 190, r: 3.5, stroke: '#0284c7', fill: '#0284c7' },
        { type: 'label', text: 'Circle j', x: 270, y: 65, fontSize: 16, anchor: 'start', color: '#2563eb' },
        { type: 'label', text: 'Circle k (Area = 36π)', x: 200, y: 195, fontSize: 13, anchor: 'middle', color: '#0369a1' },
      ],
    },
    options: [
      { id: 'A', text: '$72\\pi$' },
      { id: 'B', text: '$144\\pi$' },
      { id: 'C', text: '$96\\pi$' },
      { id: 'D', text: '$108\\pi$' },
    ],
    correctOption: 'B',
    speedShortcut:
      'Radius of circle j is double radius of circle k (R_j = 2 * r_k). Area scales with square of radius: (2)^2 = 4 times. Area = 4 * 36pi = 144pi.',
    shortcutRule: 'Linear scale factor is 2, so area ratio is 2^2 = 4. Total Area = 4 × 36π = 144π.',
    derivationSteps: [
      'Given: diameter of circle $k = 2r_k = R_j$, so $R_j = 2r_k$.',
      'Area of circle $k = \\pi r_k^2 = 36\\pi \\implies r_k = 6$.',
      'Radius of circle $j: R_j = 2 \\times 6 = 12$.',
      'Area of circle $j = \\pi R_j^2 = \\pi (12^2) = 144\\pi$.',
    ],
  },

  // ─── Q-GEO-SCREENSHOT-2: Angles Surrounding a Single Vertex ─────────
  {
    id: 'q-vertex-angles-01',
    type: 'multiple_choice',
    category: 'quantitative',
    topic: 'geometry',
    difficulty: 'target',
    prompt:
      'Three angles surround a single vertex: $140^\\circ$, a right angle ($90^\\circ$), and angle $x$. Find $x$.',
    figure: {
      type: 'geometry',
      viewBox: '0 0 380 280',
      primitives: [
        { type: 'line', x1: 190, y1: 140, x2: 310, y2: 140, stroke: '#2563eb', strokeWidth: 2.5, arrowEnd: true },
        { type: 'line', x1: 190, y1: 140, x2: 190, y2: 30, stroke: '#2563eb', strokeWidth: 2.5, arrowEnd: true },
        { type: 'line', x1: 190, y1: 140, x2: 95, y2: 230, stroke: '#2563eb', strokeWidth: 2.5, arrowEnd: true },
        { type: 'right_angle', vertex: [190, 140], dir1: [1, 0], dir2: [0, -1], size: 18, stroke: '#0284c7' },
        { type: 'angle_arc', vertex: [190, 140], from: [190, 30], to: [95, 230], radius: 45, stroke: '#2563eb', fill: 'rgba(37,99,235,0.08)', strokeWidth: 2, label: '140°', labelOffset: 22 },
        { type: 'angle_arc', vertex: [190, 140], from: [95, 230], to: [310, 140], radius: 45, stroke: '#ea580c', fill: 'rgba(234,88,12,0.08)', strokeWidth: 2, label: 'x', labelOffset: 22, labelColor: '#c2410c' },
        { type: 'circle', cx: 190, cy: 140, r: 4, stroke: '#09090b', fill: '#09090b' },
        { type: 'label', text: '90°', x: 225, y: 110, fontSize: 13, anchor: 'start', color: '#0284c7' },
      ],
    },
    options: [
      { id: 'A', text: '$130^\\circ$' },
      { id: 'B', text: '$140^\\circ$' },
      { id: 'C', text: '$110^\\circ$' },
      { id: 'D', text: '$120^\\circ$' },
    ],
    correctOption: 'A',
    speedShortcut:
      'Sum of angles around a single vertex is 360 degrees: x = 360 - (140 + 90) = 360 - 230 = 130 degrees.',
    shortcutRule: 'Sum around a vertex = 360°: x = 360 - (140 + 90) = 130°.',
    derivationSteps: [
      'The angles surrounding a single vertex sum to $360^\\circ$.',
      'Known angles: $140^\\circ + 90^\\circ = 230^\\circ$.',
      'Solve for $x$: $x = 360^\\circ - 230^\\circ = 130^\\circ$.',
    ],
  },

  // ─── Q-GEO-301: Triangle Inscribed in Semicircle ────────────────────
  {
    id: 'q-batch-geo-301',
    type: 'multiple_choice',
    category: 'quantitative',
    topic: 'geometry',
    difficulty: 'target',
    prompt:
      'A right triangle is inscribed in a semicircle such that its hypotenuse lies along the diameter. If the two perpendicular legs measure $12$ and $16$, what is the circumference of the circle? (Use $\\pi \\approx 3.14$)',
    figure: {
      type: 'geometry',
      viewBox: '0 0 420 250',
      primitives: [
        { type: 'arc', cx: 210, cy: 190, r: 140, startAngle: 180, endAngle: 0, stroke: '#2563eb', fill: 'rgba(37, 99, 235, 0.05)', strokeWidth: 2.5 },
        { type: 'line', x1: 70, y1: 190, x2: 350, y2: 190, stroke: '#2563eb', strokeWidth: 2.5 },
        { type: 'polygon', points: '70,190 350,190 154,64', stroke: '#09090b', fill: 'rgba(9, 9, 11, 0.03)', strokeWidth: 2 },
        { type: 'right_angle', vertex: [154, 64], dir1: [-0.55, 0.83], dir2: [0.83, 0.55], size: 14, stroke: '#2563eb' },
        { type: 'label', text: '12', x: 100, y: 120, fontSize: 16, anchor: 'middle' },
        { type: 'label', text: '16', x: 260, y: 120, fontSize: 16, anchor: 'middle' },
        { type: 'label', text: 'd = ?', x: 210, y: 215, fontSize: 15, anchor: 'middle', color: '#2563eb' },
        { type: 'circle', cx: 210, cy: 190, r: 3.5, stroke: '#2563eb', fill: '#2563eb' },
      ],
    },
    options: [
      { id: 'A', text: '$31.4$' },
      { id: 'B', text: '$314$' },
      { id: 'C', text: '$62.8$' },
      { id: 'D', text: '$6.28$' },
    ],
    correctOption: 'C',
    speedShortcut:
      'Recognize the 3-4-5 Pythagorean triple scaled by 4: (12, 16, 20). The diameter is 20, so Circumference = 20 * 3.14 = 62.8.',
    shortcutRule: '3-4-5 scaled by 4 gives diameter = 20. Circumference = 20 × 3.14 = 62.8.',
    derivationSteps: [
      'An inscribed triangle with vertices on a semicircle is a right triangle.',
      'Pythagorean theorem: $d^2 = 12^2 + 16^2 = 144 + 256 = 400 \\implies d = 20$.',
      'Circumference formula: $C = \\pi d = 20 \\times 3.14 = 62.8$.',
    ],
  },

  // ─── Q-GEO-302: Square with 4 Corner Right Triangles ────────────────
  {
    id: 'q-batch-geo-302',
    type: 'multiple_choice',
    category: 'quantitative',
    topic: 'geometry',
    difficulty: 'target',
    prompt:
      'A large square contains four identical right triangles located at its four corners, leaving an unshaded square in the middle. If each right triangle has legs of length $4$ and $6$, what is the total area of the four shaded corner triangles?',
    figure: {
      type: 'geometry',
      viewBox: '0 0 340 340',
      primitives: [
        { type: 'polygon', points: '40,40 300,40 300,300 40,300', stroke: '#2563eb', fill: 'none', strokeWidth: 2.5 },
        { type: 'polygon', points: '40,40 144,40 40,196', stroke: '#2563eb', fill: 'rgba(37, 99, 235, 0.25)', strokeWidth: 2 },
        { type: 'polygon', points: '300,40 300,144 144,40', stroke: '#2563eb', fill: 'rgba(37, 99, 235, 0.25)', strokeWidth: 2 },
        { type: 'polygon', points: '300,300 196,300 300,144', stroke: '#2563eb', fill: 'rgba(37, 99, 235, 0.25)', strokeWidth: 2 },
        { type: 'polygon', points: '40,300 40,196 196,300', stroke: '#2563eb', fill: 'rgba(37, 99, 235, 0.25)', strokeWidth: 2 },
        { type: 'label', text: '4', x: 92, y: 30, fontSize: 14, anchor: 'middle' },
        { type: 'label', text: '6', x: 222, y: 30, fontSize: 14, anchor: 'middle' },
        { type: 'label', text: 'Unshaded', x: 170, y: 175, fontSize: 14, anchor: 'middle', color: '#71717a' },
      ],
    },
    options: [
      { id: 'A', text: '$48$' },
      { id: 'B', text: '$12$' },
      { id: 'C', text: '$56$' },
      { id: 'D', text: '$64$' },
    ],
    correctOption: 'A',
    speedShortcut:
      'Total area = 4 * ((4 * 6) / 2) = 4 * 12 = 48.',
    shortcutRule: 'Area of 4 corner triangles = 4 × (1/2 × 4 × 6) = 4 × 12 = 48.',
    derivationSteps: [
      'Area of one right triangle: $\\text{Area} = \\frac{1}{2} \\times 4 \\times 6 = 12$.',
      'Multiply by 4 congruent triangles: $4 \\times 12 = 48$.',
    ],
  },

  // ─── Q-GEO-303: Semicircle Region Outside Triangle ─────────────────
  {
    id: 'q-batch-geo-303',
    type: 'multiple_choice',
    category: 'quantitative',
    topic: 'geometry',
    difficulty: 'target',
    prompt:
      'A triangle is inscribed inside a semicircle of diameter $20$. The base of the triangle lies along the entire diameter, and its vertex touches the top of the semicircle at a height of $10$. What is the area of the region inside the semicircle but outside the triangle?',
    figure: {
      type: 'geometry',
      viewBox: '0 0 420 250',
      primitives: [
        { type: 'arc', cx: 210, cy: 190, r: 140, startAngle: 180, endAngle: 0, stroke: '#2563eb', fill: 'rgba(37, 99, 235, 0.2)', strokeWidth: 2.5 },
        { type: 'line', x1: 70, y1: 190, x2: 350, y2: 190, stroke: '#2563eb', strokeWidth: 2.5 },
        { type: 'polygon', points: '70,190 350,190 210,50', stroke: '#09090b', fill: '#ffffff', strokeWidth: 2 },
        { type: 'line', x1: 210, y1: 50, x2: 210, y2: 190, stroke: '#71717a', strokeWidth: 1.5, dashed: true },
        { type: 'right_angle', vertex: [210, 190], dir1: [1, 0], dir2: [0, -1], size: 14, stroke: '#71717a' },
        { type: 'label', text: 'h = 10', x: 232, y: 120, fontSize: 14, anchor: 'start', color: '#71717a' },
        { type: 'label', text: 'd = 20', x: 210, y: 215, fontSize: 15, anchor: 'middle', color: '#2563eb' },
        { type: 'label', text: 'Shaded', x: 110, y: 100, fontSize: 13, anchor: 'middle', color: '#2563eb' },
        { type: 'label', text: 'Shaded', x: 310, y: 100, fontSize: 13, anchor: 'middle', color: '#2563eb' },
      ],
    },
    options: [
      { id: 'A', text: '$100 - 50\\pi$' },
      { id: 'B', text: '$50(\\frac{\\pi}{2} - 1)$' },
      { id: 'C', text: '$50\\pi$' },
      { id: 'D', text: '$100(\\frac{\\pi}{2} - 1)$' },
    ],
    correctOption: 'D',
    speedShortcut:
      'Shaded Area = Semicircle Area - Triangle Area = (1/2 * pi * 10^2) - (1/2 * 20 * 10) = 50pi - 100 = 100(pi/2 - 1).',
    shortcutRule: 'Shaded = 1/2π(10²) - 1/2(20)(10) = 50π - 100 = 100(π/2 - 1).',
    derivationSteps: [
      'Radius of the semicircle: $r = 20 / 2 = 10$.',
      'Area of semicircle: $\\frac{1}{2}\\pi r^2 = \\frac{1}{2}\\pi (10^2) = 50\\pi$.',
      'Area of triangle: $\\frac{1}{2} \\times \\text{base} \\times \\text{height} = \\frac{1}{2} \\times 20 \\times 10 = 100$.',
      'Subtract areas: $50\\pi - 100 = 100\\left(\\frac{\\pi}{2} - 1\\right)$.',
    ],
  },

  // ─── Q-GEO-304: Rectangle ABCD with CD = 8 and AH = BH = 5 ─────────
  {
    id: 'q-batch-geo-304',
    type: 'multiple_choice',
    category: 'quantitative',
    topic: 'geometry',
    difficulty: 'target',
    prompt:
      'In rectangle $ABCD$, base $CD = 8$. Point $H$ lies on $\\overline{CD}$ such that $AH = BH = 5$. What is the area of rectangle $ABCD$?',
    figure: {
      type: 'geometry',
      viewBox: '0 0 420 240',
      primitives: [
        { type: 'polygon', points: '80,50 340,50 340,170 80,170', stroke: '#2563eb', fill: 'rgba(37, 99, 235, 0.04)', strokeWidth: 2.5 },
        { type: 'line', x1: 80, y1: 50, x2: 210, y2: 170, stroke: '#ea580c', strokeWidth: 2 },
        { type: 'line', x1: 340, y1: 50, x2: 210, y2: 170, stroke: '#ea580c', strokeWidth: 2 },
        { type: 'circle', cx: 210, cy: 170, r: 4, stroke: '#09090b', fill: '#09090b' },
        { type: 'label', text: 'A', x: 70, y: 45, fontSize: 16, anchor: 'middle' },
        { type: 'label', text: 'B', x: 350, y: 45, fontSize: 16, anchor: 'middle' },
        { type: 'label', text: 'C', x: 350, y: 185, fontSize: 16, anchor: 'middle' },
        { type: 'label', text: 'D', x: 70, y: 185, fontSize: 16, anchor: 'middle' },
        { type: 'label', text: 'H', x: 210, y: 195, fontSize: 16, anchor: 'middle', color: '#ea580c' },
        { type: 'label', text: '5', x: 130, y: 105, fontSize: 15, anchor: 'middle', color: '#ea580c' },
        { type: 'label', text: '5', x: 290, y: 105, fontSize: 15, anchor: 'middle', color: '#ea580c' },
        { type: 'label', text: 'CD = 8', x: 210, y: 220, fontSize: 14, anchor: 'middle' },
      ],
    },
    options: [
      { id: 'A', text: '$24$' },
      { id: 'B', text: '$45$' },
      { id: 'C', text: '$12$' },
      { id: 'D', text: '$20$' },
    ],
    correctOption: 'A',
    speedShortcut:
      'H is the midpoint of CD so HC = 4. Triangle HBC has hypotenuse 5 and leg 4, giving height BC = 3. Area = 8 * 3 = 24.',
    shortcutRule: 'Midpoint gives leg = 4. In 3-4-5 right triangle, height = 3. Area = 8 × 3 = 24.',
    derivationSteps: [
      'Because $\\triangle AHB$ is isosceles, $H$ is the midpoint of $\\overline{CD}$, so $HC = 8 / 2 = 4$.',
      'In right triangle $\\triangle HCB$, hypotenuse is $BH = 5$ and base is $HC = 4$.',
      'Using the 3-4-5 Pythagorean triple: $BC = \\sqrt{5^2 - 4^2} = 3$.',
      'Area of rectangle $ABCD = \\text{length} \\times \\text{width} = 8 \\times 3 = 24$.',
    ],
  },

  // ─── Q-GEO-305: Parallelogram with Equilateral Triangle ────────────
  {
    id: 'q-batch-geo-305',
    type: 'multiple_choice',
    category: 'quantitative',
    topic: 'geometry',
    difficulty: 'foundation',
    prompt:
      'Parallelogram $ABCD$ is divided along diagonal $\\overline{BD}$ such that $\\triangle ABD$ is an equilateral triangle with side length $3.5$. What is the perimeter of parallelogram $ABCD$?',
    figure: {
      type: 'geometry',
      viewBox: '0 0 420 240',
      primitives: [
        { type: 'polygon', points: '140,50 360,50 280,180 60,180', stroke: '#2563eb', fill: 'rgba(37, 99, 235, 0.04)', strokeWidth: 2.5 },
        { type: 'line', x1: 60, y1: 180, x2: 360, y2: 50, stroke: '#0284c7', strokeWidth: 2, dashed: true },
        { type: 'label', text: 'A', x: 130, y: 40, fontSize: 16, anchor: 'middle' },
        { type: 'label', text: 'B', x: 375, y: 45, fontSize: 16, anchor: 'middle' },
        { type: 'label', text: 'C', x: 290, y: 195, fontSize: 16, anchor: 'middle' },
        { type: 'label', text: 'D', x: 45, y: 190, fontSize: 16, anchor: 'middle' },
        { type: 'label', text: '3.5', x: 90, y: 110, fontSize: 15, anchor: 'middle', color: '#2563eb' },
        { type: 'label', text: '3.5', x: 240, y: 40, fontSize: 15, anchor: 'middle', color: '#2563eb' },
        { type: 'label', text: '3.5', x: 210, y: 125, fontSize: 14, anchor: 'middle', color: '#0284c7' },
      ],
    },
    options: [
      { id: 'A', text: '$28$' },
      { id: 'B', text: '$14$' },
      { id: 'C', text: '$20$' },
      { id: 'D', text: '$7.5$' },
    ],
    correctOption: 'B',
    speedShortcut:
      'All 4 sides of the parallelogram equal the equilateral triangle side: 4 * 3.5 = 14.',
    shortcutRule: 'All 4 sides equal 3.5: Perimeter = 4 × 3.5 = 14.',
    derivationSteps: [
      'Since $\\triangle ABD$ is equilateral, $AB = BD = DA = 3.5$.',
      'Opposite sides of a parallelogram are congruent, so all 4 sides measure $3.5$.',
      'Perimeter $= 4 \\times 3.5 = 14$.',
    ],
  },

  // ─── Q-GEO-306: Rectangle with Corner Triangle Cutout ──────────────
  {
    id: 'q-batch-geo-306',
    type: 'multiple_choice',
    category: 'quantitative',
    topic: 'geometry',
    difficulty: 'target',
    prompt:
      'A rectangle has a length of $8$ and a width of $6$. If an unshaded right triangle with perpendicular legs of lengths $3$ and $4$ is removed from one of its corners, what is the area of the remaining shaded shape?',
    figure: {
      type: 'geometry',
      viewBox: '0 0 400 260',
      primitives: [
        { type: 'polygon', points: '70,50 250,50 330,120 330,200 70,200', stroke: '#2563eb', fill: 'rgba(37, 99, 235, 0.2)', strokeWidth: 2.5 },
        { type: 'line', x1: 250, y1: 50, x2: 330, y2: 50, stroke: '#71717a', strokeWidth: 1.5, dashed: true },
        { type: 'line', x1: 330, y1: 50, x2: 330, y2: 120, stroke: '#71717a', strokeWidth: 1.5, dashed: true },
        { type: 'right_angle', vertex: [330, 50], dir1: [-1, 0], dir2: [0, 1], size: 14, stroke: '#71717a' },
        { type: 'label', text: 'Length = 8', x: 200, y: 220, fontSize: 15, anchor: 'middle' },
        { type: 'label', text: 'Width = 6', x: 45, y: 125, fontSize: 15, anchor: 'middle' },
        { type: 'label', text: '4', x: 290, y: 40, fontSize: 14, anchor: 'middle', color: '#71717a' },
        { type: 'label', text: '3', x: 345, y: 85, fontSize: 14, anchor: 'start', color: '#71717a' },
        { type: 'label', text: 'Shaded Area', x: 180, y: 130, fontSize: 15, anchor: 'middle', color: '#1e40af' },
      ],
    },
    options: [
      { id: 'A', text: '$42$' },
      { id: 'B', text: '$45$' },
      { id: 'C', text: '$56$' },
      { id: 'D', text: '$48$' },
    ],
    correctOption: 'A',
    speedShortcut:
      'Rectangle Area - Triangle Area = (8 * 6) - (1/2 * 3 * 4) = 48 - 6 = 42.',
    shortcutRule: 'Area = (8 × 6) - (1/2 × 3 × 4) = 48 - 6 = 42.',
    derivationSteps: [
      'Area of the full rectangle: $8 \\times 6 = 48$.',
      'Area of the removed corner triangle: $\\frac{1}{2} \\times 3 \\times 4 = 6$.',
      'Shaded area: $48 - 6 = 42$.',
    ],
  },

  // ─── Q-GEO-307: Triangle Midsegment Theorem ────────────────────────
  {
    id: 'q-batch-geo-307',
    type: 'multiple_choice',
    category: 'quantitative',
    topic: 'geometry',
    difficulty: 'foundation',
    prompt:
      'In $\\triangle ACE$, point $F$ is the midpoint of side $\\overline{AE}$ and point $B$ is the midpoint of side $\\overline{CE}$. What is the ratio of the length of segment $\\overline{FB}$ to the length of segment $\\overline{AC}$?',
    figure: {
      type: 'geometry',
      viewBox: '0 0 420 260',
      primitives: [
        { type: 'polygon', points: '210,40 350,210 70,210', stroke: '#2563eb', fill: 'rgba(37, 99, 235, 0.04)', strokeWidth: 2.5 },
        { type: 'line', x1: 140, y1: 125, x2: 280, y2: 125, stroke: '#ea580c', strokeWidth: 2.5 },
        { type: 'circle', cx: 140, cy: 125, r: 4, stroke: '#ea580c', fill: '#ea580c' },
        { type: 'circle', cx: 280, cy: 125, r: 4, stroke: '#ea580c', fill: '#ea580c' },
        { type: 'label', text: 'E', x: 210, y: 30, fontSize: 16, anchor: 'middle' },
        { type: 'label', text: 'F', x: 120, y: 125, fontSize: 16, anchor: 'end', color: '#ea580c' },
        { type: 'label', text: 'B', x: 300, y: 125, fontSize: 16, anchor: 'start', color: '#ea580c' },
        { type: 'label', text: 'A', x: 55, y: 220, fontSize: 16, anchor: 'middle' },
        { type: 'label', text: 'C', x: 365, y: 220, fontSize: 16, anchor: 'middle' },
      ],
    },
    options: [
      { id: 'A', text: '$2:1$' },
      { id: 'B', text: '$2:3$' },
      { id: 'C', text: '$1:2$' },
      { id: 'D', text: '$3:2$' },
    ],
    correctOption: 'C',
    speedShortcut:
      'Triangle Midsegment Theorem: A segment joining the midpoints of two sides is always half the length of the parallel base (1:2).',
    shortcutRule: 'Midsegment = 1/2 Base, so ratio FB : AC is 1 : 2.',
    derivationSteps: [
      'Segment $\\overline{FB}$ joins the midpoints of sides $\\overline{AE}$ and $\\overline{CE}$.',
      'By the Triangle Midsegment Theorem, $FB = \\frac{1}{2}AC$.',
      'Therefore, the ratio of $FB$ to $AC$ is $1:2$.',
    ],
  },

  // ─── Q-GEO-308: Adjacent Angles Sharing Vertex ─────────────────────
  {
    id: 'q-batch-geo-308',
    type: 'multiple_choice',
    category: 'quantitative',
    topic: 'geometry',
    difficulty: 'foundation',
    prompt:
      'Two adjacent angles share a vertex $X$ such that $m\\angle AXB + m\\angle BXC = 130^\\circ$. If $m\\angle BXC = 55^\\circ$, what is the measure of $\\angle AXB$?',
    figure: {
      type: 'geometry',
      viewBox: '0 0 400 240',
      primitives: [
        { type: 'line', x1: 90, y1: 160, x2: 320, y2: 160, stroke: '#2563eb', strokeWidth: 2.5, arrowEnd: true },
        { type: 'line', x1: 90, y1: 160, x2: 260, y2: 50, stroke: '#2563eb', strokeWidth: 2.5, arrowEnd: true },
        { type: 'line', x1: 90, y1: 160, x2: 170, y2: 40, stroke: '#0284c7', strokeWidth: 2.5, arrowEnd: true },
        { type: 'circle', cx: 90, cy: 160, r: 4, stroke: '#09090b', fill: '#09090b' },
        { type: 'angle_arc', vertex: [90, 160], from: [320, 160], to: [260, 50], radius: 45, stroke: '#2563eb', fill: 'rgba(37,99,235,0.08)', strokeWidth: 2, label: '55°', labelOffset: 20 },
        { type: 'angle_arc', vertex: [90, 160], from: [260, 50], to: [170, 40], radius: 65, stroke: '#ea580c', fill: 'rgba(234,88,12,0.08)', strokeWidth: 2, label: 'x = ?', labelOffset: 22, labelColor: '#c2410c' },
        { type: 'label', text: 'X', x: 75, y: 175, fontSize: 16, anchor: 'middle' },
        { type: 'label', text: 'C', x: 330, y: 175, fontSize: 15, anchor: 'middle' },
        { type: 'label', text: 'B', x: 270, y: 40, fontSize: 15, anchor: 'middle' },
        { type: 'label', text: 'A', x: 170, y: 30, fontSize: 15, anchor: 'middle' },
      ],
    },
    options: [
      { id: 'A', text: '$135^\\circ$' },
      { id: 'B', text: '$15^\\circ$' },
      { id: 'C', text: '$75^\\circ$' },
      { id: 'D', text: '$35^\\circ$' },
    ],
    correctOption: 'C',
    speedShortcut:
      'Subtract directly: 130 - 55 = 75 degrees.',
    shortcutRule: 'Direct angle difference: 130° - 55° = 75°.',
    derivationSteps: [
      'Given: $m\\angle AXB + m\\angle BXC = 130^\\circ$.',
      'Substitute $55^\\circ$: $m\\angle AXB + 55^\\circ = 130^\\circ$.',
      'Subtract $55^\\circ$: $m\\angle AXB = 130^\\circ - 55^\\circ = 75^\\circ$.',
    ],
  },

  // ─── Q-GEO-309: Rectangle Transversal Angles ───────────────────────
  {
    id: 'q-batch-geo-309',
    type: 'multiple_choice',
    category: 'quantitative',
    topic: 'geometry',
    difficulty: 'target',
    prompt:
      'Inside a rectangle, a transversal creates an angle of $55^\\circ$ with the top horizontal edge. At the bottom horizontal edge, three consecutive angles meet along a straight line: an angle of $63^\\circ$, angle $x$, and the alternate interior angle corresponding to the top $55^\\circ$ angle. What is the value of $x$?',
    figure: {
      type: 'geometry',
      viewBox: '0 0 420 240',
      primitives: [
        { type: 'polygon', points: '60,50 360,50 360,190 60,190', stroke: '#2563eb', fill: 'rgba(37, 99, 235, 0.03)', strokeWidth: 2.5 },
        { type: 'line', x1: 130, y1: 50, x2: 270, y2: 190, stroke: '#09090b', strokeWidth: 2 },
        { type: 'line', x1: 270, y1: 190, x2: 200, y2: 90, stroke: '#0284c7', strokeWidth: 1.8, dashed: true },
        { type: 'label', text: '55°', x: 160, y: 72, fontSize: 14, anchor: 'middle', color: '#2563eb' },
        { type: 'label', text: '63°', x: 235, y: 180, fontSize: 14, anchor: 'middle', color: '#09090b' },
        { type: 'label', text: 'x', x: 265, y: 165, fontSize: 16, anchor: 'middle', color: '#ea580c' },
        { type: 'label', text: '55°', x: 305, y: 180, fontSize: 14, anchor: 'middle', color: '#2563eb' },
      ],
    },
    options: [
      { id: 'A', text: '$72^\\circ$' },
      { id: 'B', text: '$62^\\circ$' },
      { id: 'C', text: '$78^\\circ$' },
      { id: 'D', text: '$68^\\circ$' },
    ],
    correctOption: 'B',
    speedShortcut:
      'Straight line sum is 180 degrees: x = 180 - (63 + 55) = 180 - 118 = 62 degrees.',
    shortcutRule: 'Straight line sum = 180°: x = 180 - 118 = 62°.',
    derivationSteps: [
      'Because the opposite edges of the rectangle are parallel, the alternate interior angle is $55^\\circ$.',
      'The three angles form a straight line: $63^\\circ + x + 55^\\circ = 180^\\circ$.',
      'Combine known angles: $118^\\circ + x = 180^\\circ \\implies x = 62^\\circ$.',
    ],
  },

  // ─── Q-GEO-310: Composite Parallelogram + Triangle ─────────────────
  {
    id: 'q-batch-geo-310',
    type: 'multiple_choice',
    category: 'quantitative',
    topic: 'geometry',
    difficulty: 'target',
    prompt:
      'Parallelogram $AECB$ has a height of $4$. A right triangle $\\triangle CDE$ is attached to its right side with base $ED = 3$ sharing the common height of $4$. If base $CE = 4 \\times ED$, what is the total area of the combined figure?',
    figure: {
      type: 'geometry',
      viewBox: '0 0 440 240',
      primitives: [
        { type: 'polygon', points: '90,60 330,60 270,180 30,180', stroke: '#2563eb', fill: 'rgba(37, 99, 235, 0.05)', strokeWidth: 2.5 },
        { type: 'polygon', points: '330,60 410,180 330,180', stroke: '#0284c7', fill: 'rgba(2, 132, 199, 0.1)', strokeWidth: 2 },
        { type: 'line', x1: 330, y1: 60, x2: 330, y2: 180, stroke: '#71717a', strokeWidth: 1.5, dashed: true },
        { type: 'right_angle', vertex: [330, 180], dir1: [1, 0], dir2: [0, -1], size: 14, stroke: '#71717a' },
        { type: 'label', text: 'h = 4', x: 310, y: 120, fontSize: 14, anchor: 'end', color: '#71717a' },
        { type: 'label', text: 'ED = 3', x: 370, y: 200, fontSize: 14, anchor: 'middle', color: '#0284c7' },
        { type: 'label', text: 'CE = 12', x: 150, y: 200, fontSize: 14, anchor: 'middle', color: '#2563eb' },
        { type: 'label', text: 'A', x: 85, y: 50, fontSize: 16, anchor: 'middle' },
        { type: 'label', text: 'E', x: 335, y: 50, fontSize: 16, anchor: 'middle' },
        { type: 'label', text: 'D', x: 420, y: 195, fontSize: 16, anchor: 'middle' },
      ],
    },
    options: [
      { id: 'A', text: '$48$' },
      { id: 'B', text: '$54$' },
      { id: 'C', text: '$12$' },
      { id: 'D', text: '$60$' },
    ],
    correctOption: 'B',
    speedShortcut:
      'CE = 4 * 3 = 12. Total area = Parallelogram (12 * 4) + Triangle ((3 * 4) / 2) = 48 + 6 = 54.',
    shortcutRule: 'Parallelogram (12 × 4 = 48) + Triangle (1/2 × 3 × 4 = 6) = 54.',
    derivationSteps: [
      'Calculate base $CE = 4 \\times ED = 4 \\times 3 = 12$.',
      'Area of parallelogram $AECB = \\text{base} \\times \\text{height} = 12 \\times 4 = 48$.',
      'Area of right triangle $\\triangle CDE = \\frac{1}{2} \\times 3 \\times 4 = 6$.',
      'Total area $= 48 + 6 = 54$.',
    ],
  },

  // ─── Q-TRAP: Geometry - Trapezoid Area ──────────────────────────────
  {
    id: 'q-trap-01',
    type: 'multiple_choice',
    category: 'quantitative',
    topic: 'geometry',
    prompt:
      'The polygon is a trapezoid with top base = 5, bottom base = 7, and height = 5. What is the area of the polygon?',
    figure: {
      type: 'geometry',
      viewBox: '0 0 420 260',
      primitives: [
        {
          type: 'polygon',
          points: '120,60 270,60 340,210 70,210',
          stroke: '#2563eb',
          fill: 'rgba(37, 99, 235, 0.05)',
          strokeWidth: 2.5,
        },
        {
          type: 'line',
          x1: 120,
          y1: 60,
          x2: 120,
          y2: 210,
          stroke: '#71717a',
          strokeWidth: 2,
          dashed: true,
        },
        { type: 'label', text: 'Top base = 5', x: 195, y: 40, fontSize: 15, anchor: 'middle' },
        { type: 'label', text: 'Bottom base = 7', x: 205, y: 235, fontSize: 15, anchor: 'middle' },
        { type: 'label', text: 'h = 5', x: 100, y: 135, fontSize: 15, anchor: 'middle' },
      ],
    },
    options: [
      { id: 'A', text: '$25$' },
      { id: 'B', text: '$28$' },
      { id: 'C', text: '$30$' },
      { id: 'D', text: '$35$' },
    ],
    correctOption: 'C',
    speedShortcut:
      'Trapezoid Area = Average of bases × Height\nAverage of bases = (5 + 7) / 2 = 6\nArea = 6 × 5 = 30',
    shortcutRule: 'Area = ((5 + 7)/2) × 5 = 6 × 5 = 30.',
    explanationSteps: [
      'Use the area formula for a trapezoid: $A = \\frac{1}{2}(b_1 + b_2)h$.',
      'Substitute values: $A = \\frac{1}{2}(5 + 7)(5) = 6 \\times 5 = 30$.',
    ],
    derivationSteps: [
      'Formula: $A = \\frac{1}{2}(b_1 + b_2)h$',
      'Substitute: $A = \\frac{1}{2}(5 + 7)(5) = 30$',
    ],
  },

  // ─── Q-PARA: Parallelograms in Triangle Mosaic ───────────────────────
  {
    id: 'q-para-02',
    type: 'multiple_choice',
    category: 'quantitative',
    topic: 'geometry',
    prompt:
      'How many parallelograms are in the shape consisting of 5 congruent equilateral triangles forming a trapezoid?',
    figure: {
      type: 'geometry',
      viewBox: '0 0 460 220',
      primitives: [
        {
          type: 'polygon',
          points: '110,50 350,50 410,170 50,170',
          stroke: '#2563eb',
          fill: 'rgba(37, 99, 235, 0.04)',
          strokeWidth: 2.5,
        },
        { type: 'line', x1: 110, y1: 50, x2: 170, y2: 170, stroke: '#2563eb', strokeWidth: 2.5 },
        { type: 'line', x1: 230, y1: 50, x2: 170, y2: 170, stroke: '#2563eb', strokeWidth: 2.5 },
        { type: 'line', x1: 230, y1: 50, x2: 290, y2: 170, stroke: '#2563eb', strokeWidth: 2.5 },
        { type: 'line', x1: 350, y1: 50, x2: 290, y2: 170, stroke: '#2563eb', strokeWidth: 2.5 },
      ],
    },
    options: [
      { id: 'A', text: '$5$' },
      { id: 'B', text: '$6$' },
      { id: 'C', text: '$9$' },
      { id: 'D', text: '$12$' },
    ],
    correctOption: 'B',
    speedShortcut:
      'Any 2 adjacent triangles sharing a side form 1 parallelogram (size 2).\nThere are 4 adjacent pairs (size 2) + 2 larger combinations = 6 total.',
    shortcutRule: '4 small parallelograms (2 triangles each) + 2 composite = 6 total.',
    derivationSteps: [
      'Pairs of 2 adjacent triangles: 4 horizontal and tilted pairs.',
      'Larger combinations of 4 triangles: 2 configurations.',
      'Total parallelograms = 6.',
    ],
  },

  // ─── Q-ALG-1: Difference of Squares ─────────────────────────────────
  {
    id: 'q1-104',
    type: 'multiple_choice',
    category: 'quantitative',
    topic: 'algebra',
    difficulty: 'target',
    prompt:
      'If $x^2 - y^2 = 36$ and $x - y = 4$, what is the value of $(x + y)^2$?',
    options: [
      { id: 'A', text: '$9$' },
      { id: 'B', text: '$49$' },
      { id: 'C', text: '$81$' },
      { id: 'D', text: '$144$' },
    ],
    correctOption: 'C',
    speedShortcut:
      'Difference of Squares:\n(x - y)(x + y) = 36\n4(x + y) = 36 => x + y = 9\n(x + y)^2 = 9^2 = 81',
    shortcutRule: '(x + y) = 36 / 4 = 9. Then (x + y)² = 9² = 81.',
    derivationSteps: [
      'Recall identity: $x^2 - y^2 = (x - y)(x + y)$.',
      'Substitute given values: $36 = 4(x + y) \\implies x + y = 9$.',
      'Compute $(x + y)^2$: $9^2 = 81$.',
    ],
  },

  // ─── Q-ALG-2: Exponent Equation ─────────────────────────────────────
  {
    id: 'q-alg-exp-02',
    type: 'multiple_choice',
    category: 'quantitative',
    topic: 'algebra',
    difficulty: 'foundation',
    prompt:
      'If $2^{x+3} = 32$, what is the value of $x$?',
    options: [
      { id: 'A', text: '$1$' },
      { id: 'B', text: '$2$' },
      { id: 'C', text: '$3$' },
      { id: 'D', text: '$5$' },
    ],
    correctOption: 'B',
    speedShortcut: 'Express 32 as power of 2: 32 = 2^5 => x + 3 = 5 => x = 2.',
    shortcutRule: '2^(x+3) = 2^5 => x + 3 = 5 => x = 2.',
    derivationSteps: [
      'Convert 32 to base 2: $32 = 2^5$.',
      'Equate exponents: $x + 3 = 5$.',
      'Subtract 3 from both sides: $x = 2$.',
    ],
  },

  // ─── Q-RATIO: Speed & Distance Ratio ────────────────────────────────
  {
    id: 'q-ratio-speed-01',
    type: 'multiple_choice',
    category: 'quantitative',
    topic: 'ratio_and_proportions',
    difficulty: 'target',
    prompt:
      'A train travels from City A to City B at $60\\text{ km/h}$ and returns along the same route at $40\\text{ km/h}$. What is the train\'s average speed for the entire round trip?',
    options: [
      { id: 'A', text: '$50\\text{ km/h}$' },
      { id: 'B', text: '$48\\text{ km/h}$' },
      { id: 'C', text: '$52\\text{ km/h}$' },
      { id: 'D', text: '$45\\text{ km/h}$' },
    ],
    correctOption: 'B',
    speedShortcut:
      'Harmonic mean formula for equal distance round trip: 2ab / (a + b) = 2(60)(40) / (60 + 40) = 4800 / 100 = 48 km/h.',
    shortcutRule: 'Round-trip equal distance average speed = 2v₁v₂ / (v₁ + v₂) = 2(60)(40)/100 = 48 km/h.',
    derivationSteps: [
      'Average speed is total distance divided by total time: $\\text{Avg Speed} = \\frac{2d}{t_1 + t_2}$.',
      'Using the harmonic mean: $\\frac{2 \\times 60 \\times 40}{60 + 40} = \\frac{4800}{100} = 48\\text{ km/h}$.',
    ],
  },

  // ─── Q-STAT: Average & Sum Property ─────────────────────────────────
  {
    id: 'q-stat-avg-01',
    type: 'multiple_choice',
    category: 'quantitative',
    topic: 'statistics',
    difficulty: 'target',
    prompt:
      'The average of five consecutive integers is $23$. What is the largest of these integers?',
    options: [
      { id: 'A', text: '$23$' },
      { id: 'B', text: '$24$' },
      { id: 'C', text: '$25$' },
      { id: 'D', text: '$26$' },
    ],
    correctOption: 'C',
    speedShortcut:
      'For consecutive integers with an odd count, the average is the middle number. Middle = 23, so integers are 21, 22, 23, 24, 25. Largest = 25.',
    shortcutRule: 'Middle number = 23. Largest = 23 + 2 = 25.',
    derivationSteps: [
      'Let consecutive integers be $n-2, n-1, n, n+1, n+2$.',
      'The mean is the middle integer: $n = 23$.',
      'The largest integer is $n + 2 = 23 + 2 = 25$.',
    ],
  },

  // ─── Q-COMP: Quantitative Comparison - Reciprocals ──────────────────
  {
    id: 'q1-152',
    type: 'comparison',
    category: 'quantitative',
    topic: 'comparison',
    difficulty: 'target',
    prompt: 'Given that $0 < x < 1$, compare the two quantities below:',
    context: 'Given that $0 < x < 1$, compare the two quantities below:',
    columnA: '$\\frac{1}{x^2}$',
    columnB: '$\\frac{1}{x}$',
    correctOption: 'A',
    speedShortcut:
      'Pick x = 0.5 (between 0 and 1):\nColumn A: 1/(0.5)^2 = 1/0.25 = 4\nColumn B: 1/0.5 = 2\nSince 4 > 2, Column A is greater.',
    shortcutRule: 'For 0 < x < 1, squaring makes a fraction smaller, so its reciprocal is strictly greater: 1/x² > 1/x.',
    derivationSteps: [
      'For fractions between 0 and 1, squaring makes them smaller: $x^2 < x$.',
      'Taking reciprocals reverses inequality: $\\frac{1}{x^2} > \\frac{1}{x}$.',
      'Testing $x = 0.5$: Column A = 4, Column B = 2. $4 > 2$.',
    ],
  },

  // ─── Q-MULT: Basics - Divisibility & Multiples ───────────────────────
  {
    id: 'q-mult-12-25',
    type: 'multiple_choice',
    category: 'quantitative',
    topic: 'basics_and_founding',
    difficulty: 'target',
    prompt:
      'If $x$ is a multiple of $12$, and $y$ is a multiple of $25$, then $xy \\times \\frac{1}{30}$ must always be a multiple of which number?',
    options: [
      { id: 'A', text: '$10$' },
      { id: 'B', text: '$7$' },
      { id: 'C', text: '$35$' },
      { id: 'D', text: '$30$' },
    ],
    correctOption: 'A',
    speedShortcut:
      'Test smallest positive multiples: Let x = 12 and y = 25. Then xy/30 = (12 * 25)/30 = 300/30 = 10. Must be a multiple of 10.',
    shortcutRule: 'Product: (12 × 25)/30 = 300/30 = 10. Guaranteed multiple of 10.',
    derivationSteps: [
      'Let $x = 12a$ and $y = 25b$ where $a, b \\in \\mathbb{Z}$.',
      '$xy = (12a)(25b) = 300ab$.',
      '$xy \\times \\frac{1}{30} = \\frac{300ab}{30} = 10ab$.',
      'Because $a$ and $b$ are integers, $10ab$ is an integer multiple of $10$.',
    ],
  },

  // ─── V1: Verbal - Analogy: Tool to Worker ───────────────────────────
  {
    id: 'v1-analogy-01',
    type: 'multiple_choice',
    category: 'verbal',
    topic: 'analogy',
    difficulty: 'foundation',
    prompt:
      'SURGEON : SCALPEL ::\nDetermine the pair that expresses a relationship most similar to that in the given pair.',
    options: [
      { id: 'A', text: 'Sculptor : Chisel' },
      { id: 'B', text: 'Musician : Piano' },
      { id: 'C', text: 'Painter : Canvas' },
      { id: 'D', text: 'Author : Book' },
    ],
    correctOption: 'A',
    speedShortcut:
      'Relationship: Worker : Primary handheld cutting tool used to shape work.\nA surgeon uses a scalpel; a sculptor uses a chisel.',
    shortcutRule: 'Professional : Handheld cutting tool. Surgeon : Scalpel = Sculptor : Chisel.',
    derivationSteps: [
      'A surgeon is a professional who uses a scalpel as their essential cutting instrument.',
      'A sculptor uses a chisel as their primary carving hand tool.',
      'Choice (A) is the exact relationship match.',
    ],
  },

  // ─── V2: Verbal - Sentence Context Completion ───────────────────────
  {
    id: 'v1-context-02',
    type: 'multiple_choice',
    category: 'verbal',
    topic: 'sentence_completion',
    difficulty: 'target',
    prompt:
      'Despite the committee\'s initial skepticism, the researcher\'s experimental data was so ________ that all members unanimously voted to approve the grant.',
    options: [
      { id: 'A', text: 'ambiguous' },
      { id: 'B', text: 'compelling' },
      { id: 'C', text: 'preliminary' },
      { id: 'D', text: 'contentious' },
    ],
    correctOption: 'B',
    speedShortcut:
      'Context clue: "Despite skepticism" + "unanimously approved" requires a strongly persuasive and convincing adjective.',
    shortcutRule: 'Contrast clue "Despite skepticism" requires a positive word: compelling.',
    derivationSteps: [
      'The word "Despite" introduces a contrast to initial skepticism.',
      '"Compelling" means powerfully persuasive, explaining why all members approved the grant.',
    ],
  },

  // ─── V3: Verbal - Analogy: Inherent Characteristic ──────────────────
  {
    id: 'v1-analogy-03',
    type: 'multiple_choice',
    category: 'verbal',
    topic: 'analogy',
    difficulty: 'target',
    prompt:
      'HYPERBOLE : EXAGGERATED ::\nChoose the pair that best expresses a relationship similar to the capitalized pair.',
    options: [
      { id: 'A', text: 'Metaphor : Literal' },
      { id: 'B', text: 'Euphemism : Harsh' },
      { id: 'C', text: 'Paradox : Contradictory' },
      { id: 'D', text: 'Proverb : Lengthy' },
    ],
    correctOption: 'C',
    speedShortcut:
      'Relationship: Concept : Inherent Defining Characteristic.\nHyperbole is by definition exaggerated; a paradox is by definition contradictory.',
    shortcutRule: 'Inherent definition: Hyperbole is exaggerated; paradox is contradictory.',
    derivationSteps: [
      'Hyperbole is by definition exaggerated statement.',
      'A paradox is by definition a contradictory proposition.',
      'Matches Choice (C).',
    ],
  },

  // ─── V4: Verbal - Reading Comprehension ─────────────────────────────
  {
    id: 'v1-reading-04',
    type: 'multiple_choice',
    category: 'verbal',
    topic: 'reading_comprehension',
    difficulty: 'advanced',
    readingPassage:
      'In early Mediterranean civilizations, salt was not merely a culinary preservative; it served as a standard medium of commercial exchange and a universal symbol of civic hospitality across desert trading routes.',
    prompt:
      'It can be inferred from the passage that salt in early Mediterranean societies was:',
    options: [
      { id: 'A', text: 'valuable only in rural agricultural trade' },
      { id: 'B', text: 'both economically vital and culturally significant' },
      { id: 'C', text: 'strictly restricted to royal treasuries' },
      { id: 'D', text: 'less important than coined gold currency' },
    ],
    correctOption: 'B',
    speedShortcut:
      '"Medium of exchange" = economically vital. "Symbol of hospitality" = culturally significant.',
    shortcutRule: 'Commercial medium (economic) + civic hospitality symbol (cultural) = Choice B.',
    derivationSteps: [
      '"Medium of commercial exchange" establishes economic value.',
      '"Universal symbol of civic hospitality" establishes cultural importance.',
      'Choice (B) captures both aspects accurately.',
    ],
  },

  // ─── V5: Verbal - Contextual Error ─────────────────────────────────
  {
    id: 'v1-contextual-error-01',
    type: 'multiple_choice',
    category: 'verbal',
    topic: 'contextual_error',
    difficulty: 'target',
    prompt:
      'Identify the word that disrupts the logical meaning of the sentence:\n\n"To ensure complete fairness in judicial arbitration, the magistrate maintained a strictly biased perspective throughout the entire proceeding."',
    options: [
      { id: 'A', text: 'fairness' },
      { id: 'B', text: 'arbitration' },
      { id: 'C', text: 'biased' },
      { id: 'D', text: 'proceeding' },
    ],
    correctOption: 'C',
    speedShortcut:
      'Fairness and arbitration require an UNBIASED (neutral) judge, not "biased".',
    shortcutRule: 'Contextual Error: "fairness" contradicts "biased" - should be "neutral" or "unbiased".',
    derivationSteps: [
      'The purpose is "to ensure complete fairness".',
      'A judge who ensures fairness cannot have a "biased" perspective; the correct word would be "impartial" or "unbiased".',
      'Therefore, "biased" is the contextual error.',
    ],
  },

  // ─── V6: Verbal - Vocabulary in Context ─────────────────────────────
  {
    id: 'v1-vocab-05',
    type: 'multiple_choice',
    category: 'verbal',
    topic: 'sentence_completion',
    difficulty: 'target',
    prompt:
      'Unlike her predecessor who was infamous for delivering convoluted and verbose speeches, the newly appointed CEO was celebrated for her ________ communication style.',
    options: [
      { id: 'A', text: 'succinct' },
      { id: 'B', text: 'erratic' },
      { id: 'C', text: 'flamboyant' },
      { id: 'D', text: 'evasive' },
    ],
    correctOption: 'A',
    speedShortcut:
      'Contrast clue: "Unlike convoluted and verbose (wordy)", the CEO was "succinct" (concise, direct).',
    shortcutRule: 'Antonym of verbose (wordy) is succinct (concise).',
    derivationSteps: [
      'The sentence contrasts the predecessor\'s "verbose" speeches with the CEO\'s style.',
      '"Succinct" means briefly and clearly expressed.',
    ],
  },
];
