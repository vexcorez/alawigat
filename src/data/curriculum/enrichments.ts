import type { InteractiveLabId, LessonTable, QuestionFormatCard } from './types';

export interface LessonEnrichment {
  interactiveLab?: InteractiveLabId;
  referenceTables: LessonTable[];
  questionFormats: QuestionFormatCard[];
}

/**
 * High-yield Reference Tables, Qiyas Question Format cards, and Interactive Lab
 * assignments for Quant Chapters 2 to 6 (15 lessons) and Verbal Chapters 1 to 4 (10 lessons).
 * Zero em dashes.
 */
export const LESSON_ENRICHMENTS: Record<string, LessonEnrichment> = {
  // ── QUANT CHAPTER 2: ALGEBRA ──
  'quant-2-1-linear-systems': {
    interactiveLab: 'algebra_identity_lab',
    referenceTables: [
      {
        id: 't-2-1-linear',
        title: 'Fast Linear System Moves',
        headers: ['When You See...', 'Do This Immediately', 'Why It Beats Substitution'],
        rows: [
          ['$x + y = a$ and $x - y = b$', 'Add equations: $2x = a + b$', 'Finds $x$ in 3 seconds'],
          ['Asked for $x + y$ (not $x, y$)', 'Add or subtract full equations directly', 'Never solve individually!'],
          ['Fractions in equation', 'Multiply entire line by LCD first', 'Kills fraction sign mistakes'],
        ],
      },
    ],
    questionFormats: [
      {
        id: 'qf-2-1-add',
        formatTag: 'FORMAT A // ADD SYSTEM',
        title: 'Find $x + y$ Without Finding $x$ or $y$',
        howToSpot: 'Two equations with symmetric coefficients like $3x + 2y = 19$ and $2x + 3y = 16$.',
        exampleProblem: 'If $3x + 2y = 19$ and $2x + 3y = 16$, find $x + y$.',
        shortcutMove: 'Add both equations vertically, then divide by the shared coefficient $5$.',
        workedSteps: ['$5x + 5y = 35$', 'Divide by $5$: $x + y = \\mathbf{7}$.'],
        answer: '7',
        commonTrap: 'Do not waste 45 seconds solving for $x$ and $y$ separately.',
      },
      {
        id: 'qf-2-1-neg',
        formatTag: 'FORMAT B // DISTRIBUTE MINUS',
        title: 'Hidden Negative Distribution',
        howToSpot: 'Equation contains $-(x - b)$ or $10 - 2(3 - x)$.',
        exampleProblem: 'Solve $12 - 2(x - 3) = 4$.',
        shortcutMove: 'Flip **every sign** inside the parentheses when distributing $-2$.',
        workedSteps: ['$12 - 2x + 6 = 4$', '$18 - 2x = 4 \\Rightarrow 2x = 14 \\Rightarrow x = \\mathbf{7}$.'],
        answer: '7',
        commonTrap: 'Writing $-2(x - 3)$ as $-2x - 6$ instead of $-2x + 6$.',
      },
    ],
  },
  'quant-2-2-identities': {
    interactiveLab: 'algebra_identity_lab',
    referenceTables: [
      {
        id: 't-2-2-id',
        title: 'The 4 High-Yield Qiyas Algebraic Identities',
        headers: ['Name', 'Identity', 'Top Exam Shortcut'],
        rows: [
          ['Difference of Squares', '$a^2 - b^2 = (a-b)(a+b)$', '$99^2 - 98^2 = (1)(197) = 197$'],
          ['Square of Sum', '$(a+b)^2 = a^2 + 2ab + b^2$', 'Find $a^2+b^2$ from $a+b$ and $ab$'],
          ['Square of Diff', '$(a-b)^2 = a^2 - 2ab + b^2$', 'Swap signs cleanly'],
          ['Reciprocal Square', '$x + \\frac{1}{x} = k \\Rightarrow x^2 + \\frac{1}{x^2} = k^2 - 2$', 'Also $x - \\frac{1}{x} = k \\Rightarrow k^2 + 2$'],
        ],
      },
    ],
    questionFormats: [
      {
        id: 'qf-2-2-num',
        formatTag: 'FORMAT A // BIG SQUARES',
        title: 'Difference of Consecutive Squares',
        howToSpot: 'Asks for $1001^2 - 999^2$ or $55^2 - 45^2$.',
        exampleProblem: 'Evaluate $55^2 - 45^2$.',
        shortcutMove: 'Factor as $(a - b)(a + b)$ instantly.',
        workedSteps: ['$(55 - 45)(55 + 45) = 10 \\times 100 = \\mathbf{1,000}$.'],
        answer: '1,000',
        commonTrap: 'Never square 2-digit or 3-digit numbers by hand.',
      },
      {
        id: 'qf-2-2-rec',
        formatTag: 'FORMAT B // RECIPROCAL TRICK',
        title: 'Given $x + \\frac{1}{x}$, Find $x^2 + \\frac{1}{x^2}$',
        howToSpot: 'Appears in almost every hard Qiyas algebra block.',
        exampleProblem: 'If $x + \\frac{1}{x} = 6$, find $x^2 + \\frac{1}{x^2}$.',
        shortcutMove: 'Compute **$k^2 - 2$** immediately.',
        workedSteps: ['$6^2 - 2 = 36 - 2 = \\mathbf{34}$.'],
        answer: '34',
        commonTrap: 'Forgetting to subtract $2$ (answering $36$) or adding $2$ when given $+$.',
      },
    ],
  },
  'quant-2-3-exponents-sequences': {
    interactiveLab: 'exponent_rules',
    referenceTables: [
      {
        id: 't-2-3-seq',
        title: 'Sequences & Inequalities Quick Reference',
        headers: ['Concept', 'Formula / Rule', 'Trap Alert'],
        rows: [
          ['Fast Sequence Sum', '$S_n = \\frac{n(\\text{First} + \\text{Last})}{2}$', 'Check $n$ carefully'],
          ['Term Count', '$n = \\frac{\\text{Last} - \\text{First}}{d} + 1$', 'Always add $+1$!'],
          ['Inequality Flip', 'Multiplying/dividing by **negative** flips $<$ to $>$', 'Watch $-2x > 6 \\Rightarrow x < -3$'],
          ['Same-Base Equation', '$b^x = b^y \\Rightarrow x = y$ ($b>1$)', 'Rewrite $4, 8, 9, 27$ first'],
        ],
      },
    ],
    questionFormats: [
      {
        id: 'qf-2-3-gauss',
        formatTag: 'FORMAT A // GAUSS SUM',
        title: 'Sum of Arithmetic Series',
        howToSpot: 'Long sum like $1 + 2 + 3 + \\dots + 100$ or even numbers from $2$ to $40$.',
        exampleProblem: 'Find $2 + 4 + 6 + \\dots + 40$.',
        shortcutMove: 'Count terms ($40/2 = 20$), multiply by average of ends ($21$).',
        workedSteps: ['$n = 20$. Average $= \\frac{2 + 40}{2} = 21$.', 'Sum $= 20 \\times 21 = \\mathbf{420}$.'],
        answer: '420',
        commonTrap: 'Using $40$ as term count instead of $20$.',
      },
      {
        id: 'qf-2-3-ineq',
        formatTag: 'FORMAT B // SIGN FLIP',
        title: 'Solve Linear Inequality with $-x$',
        howToSpot: 'Inequality has negative coefficient in front of $x$.',
        exampleProblem: 'If $-3x + 5 \\le 17$, what is the range of $x$?',
        shortcutMove: 'Subtract $5$, divide by $-3$, and **FLIP** the sign.',
        workedSteps: ['$-3x \\le 12$', 'Divide by $-3$: $x \\ge \\mathbf{-4}$.'],
        answer: '$x \\ge -4$',
        commonTrap: 'Forgetting to flip $\\le$ to $\\ge$.',
      },
    ],
  },

  // ── QUANT CHAPTER 3: RATIOS & PERCENTAGES ──
  'quant-3-1-proportions': {
    interactiveLab: 'percent_change_lab',
    referenceTables: [
      {
        id: 't-3-1-prop',
        title: 'Direct vs. Inverse Proportion Matrix',
        headers: ['Type', 'Clue', 'Equation', 'Classic Qiyas Example'],
        rows: [
          ['Direct', 'Both go UP together', '$\\frac{x_1}{y_1} = \\frac{x_2}{y_2}$', 'Books & Price, Distance & Time'],
          ['Inverse', 'One UP, other DOWN', '$x_1 y_1 = x_2 y_2$', 'Workers & Days, Speed & Time'],
          ['Part-to-Whole', 'Ratio $a : b$ with total $T$', '1 part $= \\frac{T}{a + b}$', 'Angles of triangle ($2:3:4$)'],
        ],
      },
    ],
    questionFormats: [
      {
        id: 'qf-3-1-split',
        formatTag: 'FORMAT A // RATIO SPLIT',
        title: 'Divide Total by Ratio $a : b : c$',
        howToSpot: 'Total sum or triangle angles given with ratio like $2 : 3 : 4$.',
        exampleProblem: 'A triangle has angles in ratio $2 : 3 : 4$. Find the **largest** angle.',
        shortcutMove: 'Sum parts ($2+3+4=9$), divide $180^\\circ$ by $9$ to get $1$ part ($20^\\circ$).',
        workedSteps: ['1 part $= 180^\\circ \\div 9 = 20^\\circ$.', 'Largest $= 4 \\times 20^\\circ = \\mathbf{80^\\circ}$.'],
        answer: '$80^\\circ$',
        commonTrap: 'Dividing by only one ratio number instead of the sum of parts.',
      },
      {
        id: 'qf-3-1-inv',
        formatTag: 'FORMAT B // WORKERS & DAYS',
        title: 'Inverse Proportion Trap',
        howToSpot: 'More workers finish in **fewer** days; faster speed takes **less** time.',
        exampleProblem: '$6$ workers paint a house in $10$ days. How many days for $15$ workers?',
        shortcutMove: 'Multiply straight across: **$W_1 D_1 = W_2 D_2$**.',
        workedSteps: ['$6 \\times 10 = 15 \\times D_2$', '$D_2 = 60 \\div 15 = \\mathbf{4}$ days.'],
        answer: '4 days',
        commonTrap: 'Cross-multiplying by habit gives $25$ days (impossible!).',
      },
    ],
  },
  'quant-3-2-percentages': {
    interactiveLab: 'percent_change_lab',
    referenceTables: [
      {
        id: 't-3-2-pct',
        title: 'Percent Multipliers & Reverse Formulas',
        headers: ['Scenario', 'Formula / Multiplier', 'Example'],
        rows: [
          ['Increase by $p\\%$', '$\\text{New} = \\text{Old} \\times (1 + \\frac{p}{100})$', '$+15\\% \\to \\times 1.15$'],
          ['Discount by $p\\%$', '$\\text{New} = \\text{Old} \\times (1 - \\frac{p}{100})$', '$-20\\% \\to \\times 0.80$'],
          ['Find Original (Reverse)', '$\\text{Old} = \\frac{\\text{Final}}{1 \\pm p/100}$', '$80$ after $20\\%$ off $\\to \\frac{80}{0.8} = 100$'],
          ['Percent Change', '$\\frac{\\text{New} - \\text{Old}}{\\text{Old}} \\times 100$', 'From $40$ to $50$: $\\frac{10}{40} = +25\\%$'],
        ],
      },
    ],
    questionFormats: [
      {
        id: 'qf-3-2-rev',
        formatTag: 'FORMAT A // REVERSE DISCOUNT',
        title: 'Find Original Price After Sale',
        howToSpot: 'Gives final sale price and says "after a $p\\%$ discount, find **original** price".',
        exampleProblem: 'A jacket costs $160$ SAR **after** a $20\\%$ discount. What was its original price?',
        shortcutMove: '$160$ is **$80\\%$** of original. Divide by $0.8$ (or divide by $4$ and multiply by $5$).',
        workedSteps: ['$0.8P = 160$', '$P = 160 \\div 0.8 = \\mathbf{200\\text{ SAR}}$.'],
        answer: '200 SAR',
        commonTrap: 'NEVER add $20\\%$ of $160$ ($160 + 32 = 192$ is WRONG!).',
      },
      {
        id: 'qf-3-2-dual',
        formatTag: 'FORMAT B // MENTAL 10% / 5% / 1%',
        title: 'Find Any Weird Percent Fast',
        howToSpot: 'Prompts asking for $15\\%, 35\\%,$ or $12\\%$ of a round number.',
        exampleProblem: 'Find $35\\%$ of $240$.',
        shortcutMove: 'Build from $10\\% = 24$ and $5\\% = 12$.',
        workedSteps: ['$30\\% = 3 \\times 24 = 72$.', '$5\\% = 12$. Total $= 72 + 12 = \\mathbf{84}$.'],
        answer: '84',
        commonTrap: 'Always double-check whether the prompt asks for the **discount amount** or the **final price**.',
      },
    ],
  },
  'quant-3-3-successive-mixtures': {
    interactiveLab: 'percent_change_lab',
    referenceTables: [
      {
        id: 't-3-3-succ',
        title: 'Successive Percent & Mixture Rules',
        headers: ['Case', 'Shortcut Formula', 'Classic Result'],
        rows: [
          ['$+a\\%$ then $+b\\%$', '$a + b + \\frac{ab}{100}$', '$+20\\%$ then $+10\\% = +32\\%$'],
          ['$+p\\%$ then $-p\\%$', '$-\\frac{p^2}{100}\\%$ (ALWAYS a loss!)', '$+20\\%$ then $-20\\% = -4\\%$'],
          ['Mixture Concentration', '$\\frac{\\text{Total Pure}}{\\text{Total Volume}} \\times 100$', 'Never average unequal volumes'],
        ],
      },
    ],
    questionFormats: [
      {
        id: 'qf-3-3-succ',
        formatTag: 'FORMAT A // DOUBLE CHANGE',
        title: 'Up $p\\%$ Then Down $p\\%$ Trap',
        howToSpot: 'Price rises by $20\\%$ then drops by $20\\%$, asking for net change.',
        exampleProblem: 'A stock goes up $30\\%$ then drops $30\\%$. What is the net percent change?',
        shortcutMove: 'Use **$-p^2 / 100$** immediately: it ALWAYS drops!',
        workedSteps: ['$-\\frac{30^2}{100} = -\\frac{900}{100} = \\mathbf{-9\\%}$ (9% decrease).'],
        answer: '9% decrease',
        commonTrap: 'Picking "0% / unchanged" is the #1 Qiyas trap.',
      },
    ],
  },

  // ── QUANT CHAPTER 4: GEOMETRY ──
  'quant-4-1-angles-polygons': {
    interactiveLab: 'special_triangles',
    referenceTables: [
      {
        id: 't-4-1-poly',
        title: 'Polygon Angle Formulas (n Sides)',
        headers: ['Polygon ($n$)', 'Interior Sum $(n-2)180^\\circ$', 'One Regular Angle', 'Regular Exterior $\\frac{360^\\circ}{n}$'],
        rows: [
          ['Triangle ($3$)', '$180^\\circ$', '$60^\\circ$', '$120^\\circ$'],
          ['Quadrilateral ($4$)', '$360^\\circ$', '$90^\\circ$', '$90^\\circ$'],
          ['Pentagon ($5$)', '$540^\\circ$', '$108^\\circ$', '$72^\\circ$'],
          ['Hexagon ($6$)', '$720^\\circ$', '$120^\\circ$', '$60^\\circ$'],
          ['Octagon ($8$)', '$1080^\\circ$', '$135^\\circ$', '$45^\\circ$'],
        ],
      },
    ],
    questionFormats: [
      {
        id: 'qf-4-1-ext',
        formatTag: 'FORMAT A // EXTERIOR ANGLE',
        title: 'Find Sides $n$ from Interior Angle',
        howToSpot: 'Gives one interior angle of a regular polygon (e.g. $144^\\circ$) and asks for number of sides.',
        exampleProblem: 'Each interior angle of a regular polygon is $150^\\circ$. How many sides does it have?',
        shortcutMove: 'Find exterior $= 180^\\circ - 150^\\circ = 30^\\circ$, then divide **$360^\\circ \\div 30^\\circ$**.',
        workedSteps: ['Exterior $= 30^\\circ$.', '$n = 360^\\circ \\div 30^\\circ = \\mathbf{12}$ sides.'],
        answer: '12 sides',
        commonTrap: 'Setting $\\frac{(n-2)180}{n} = 150$ wastes 30 seconds compared to $360 / \\text{ext}$.',
      },
    ],
  },
  'quant-4-2-triangles': {
    interactiveLab: 'special_triangles',
    referenceTables: [
      {
        id: 't-4-2-tri',
        title: 'Pythagorean Triples & Special Right Ratios',
        headers: ['Type', 'Side Ratio', 'Scaled Examples / Area'],
        rows: [
          ['3-4-5 Family', '$3 : 4 : 5$', '$6-8-10$, $9-12-15$, $12-16-20$'],
          ['5-12-13 Family', '$5 : 12 : 13$', '$10-24-26$'],
          ['$45$-$45$-$90$', '$x : x : x\\sqrt{2}$', 'Square diagonal $= s\\sqrt{2}$'],
          ['$30$-$60$-$90$', '$x : x\\sqrt{3} : 2x$', 'Equilateral height $= \\frac{s\\sqrt{3}}{2}$'],
          ['Equilateral Area', '$\\frac{s^2\\sqrt{3}}{4}$', 'Triangle inequality: $a + b > c$'],
        ],
      },
    ],
    questionFormats: [
      {
        id: 'qf-4-2-spec',
        formatTag: 'FORMAT A // 30-60-90',
        title: 'Find Hypotenuse or Height Using Ratios',
        howToSpot: 'Any right triangle labeled $30^\\circ$ or $60^\\circ$, or altitude of an equilateral triangle.',
        exampleProblem: 'An equilateral triangle has side $8$. Find its **height** and **area**.',
        shortcutMove: 'Half-base $= 4$ (opp. $30^\\circ$), height $= 4\\sqrt{3}$ (opp. $60^\\circ$).',
        workedSteps: ['Height $= 4\\sqrt{3}$.', 'Area $= \\frac{1}{2}(8)(4\\sqrt{3}) = \\mathbf{16\\sqrt{3}}$.'],
        answer: '$4\\sqrt{3}$ and $16\\sqrt{3}$',
        commonTrap: 'Mixing up $x\\sqrt{2}$ ($45$-$45$-$90$) with $x\\sqrt{3}$ ($30$-$60$-$90$).',
      },
    ],
  },
  'quant-4-3-circles-solids': {
    interactiveLab: 'circle_angles',
    referenceTables: [
      {
        id: 't-4-3-circ',
        title: 'Circles, Quadrilaterals & 3D Solids',
        headers: ['Shape', 'Perimeter / Circumference', 'Area / Volume'],
        rows: [
          ['Circle', '$C = 2\\pi r = \\pi d$', '$A = \\pi r^2$'],
          ['Square inside Circle', 'Diagonal $= 2r$', '$A_{\\text{sq}} = \\frac{d^2}{2} = 2r^2$'],
          ['Circle inside Square', 'Side $= 2r$', '$A_{\\text{shaded}} = s^2 - \\pi r^2$'],
          ['Rhombus / Kite', '$4s$', '$A = \\frac{d_1 d_2}{2}$'],
          ['Cylinder', 'Lateral $= 2\\pi rh$', '$V = \\pi r^2 h$'],
        ],
      },
    ],
    questionFormats: [
      {
        id: 'qf-4-3-inscr',
        formatTag: 'FORMAT A // SHADED REGION',
        title: 'Outer Shape Minus Inner Shape',
        howToSpot: 'Shaded corners between a circle and a square or triangle.',
        exampleProblem: 'A circle of radius $5$ is inscribed in a square. Find the **shaded area** outside the circle.',
        shortcutMove: 'Square side $= 2r = 10$. Subtract $\\pi r^2$ from $s^2$.',
        workedSteps: ['Square area $= 10^2 = 100$.', 'Circle area $= 25\\pi$.', 'Shaded $= \\mathbf{100 - 25\\pi}$.'],
        answer: '$100 - 25\\pi$',
        commonTrap: 'Using radius $5$ as the square side instead of diameter $10$.',
      },
    ],
  },

  // ── QUANT CHAPTER 5: APPLICATIONS ──
  'quant-5-1-motion': {
    interactiveLab: 'clock_angle_lab',
    referenceTables: [
      {
        id: 't-5-1-sd',
        title: 'Motion & Relative Speed Cheat Table',
        headers: ['Situation', 'Formula', 'Tip'],
        rows: [
          ['Basic', '$D = S \\times T$', 'Convert min to hr ($\\div 60$)'],
          ['Opposite Directions', '$S_{\\text{rel}} = S_1 + S_2$', 'Gap closes fast (meeting)'],
          ['Same Direction', '$S_{\\text{rel}} = |S_1 - S_2|$', 'Chasing / overtaking'],
          ['Equal-Distance Avg Speed', '$S_{\\text{avg}} = \\frac{2S_1 S_2}{S_1 + S_2}$', 'NEVER take simple mean!'],
        ],
      },
    ],
    questionFormats: [
      {
        id: 'qf-5-1-avg',
        formatTag: 'FORMAT A // AVERAGE SPEED TRAP',
        title: 'Round-Trip Average Speed',
        howToSpot: 'Goes to a city at $S_1$ and returns along the **same route** at $S_2$.',
        exampleProblem: 'A car drives to Jeddah at $60$ km/h and returns at $40$ km/h. Find average speed.',
        shortcutMove: 'Use harmonic mean $\\frac{2S_1 S_2}{S_1 + S_2}$!',
        workedSteps: ['$\\frac{2 \\times 60 \\times 40}{60 + 40} = \\frac{4800}{100} = \\mathbf{48\\text{ km/h}}$.'],
        answer: '48 km/h',
        commonTrap: 'Picking $(60+40)/2 = 50$ is guaranteed wrong on Qiyas!',
      },
    ],
  },
  'quant-5-2-work-ages': {
    interactiveLab: 'clock_angle_lab',
    referenceTables: [
      {
        id: 't-5-2-work',
        title: 'Combined Work & Pipes Formulas',
        headers: ['Case', 'Shortcut Formula', 'Check'],
        rows: [
          ['2 Workers / Fill Pipes', '$T = \\frac{A \\times B}{A + B}$', 'Answer $<$ smaller time'],
          ['Fill Pipe + Drain Pipe', '$T = \\frac{A \\times B}{B - A}$', '$A =$ fill, $B =$ drain'],
          ['Ages Problem', 'Difference $(A - B)$ **never changes**', 'Test choices directly!'],
        ],
      },
    ],
    questionFormats: [
      {
        id: 'qf-5-2-pipes',
        formatTag: 'FORMAT A // TWO PIPES',
        title: 'Combined Rate Shortcut',
        howToSpot: 'Pipe A fills in $a$ hours, Pipe B fills in $b$ hours; how long together?',
        exampleProblem: 'Ali paints a room in $6$ hours, Omar in $3$ hours. Together?',
        shortcutMove: 'Use **Product / Sum** immediately.',
        workedSteps: ['$\\frac{6 \\times 3}{6 + 3} = \\frac{18}{9} = \\mathbf{2}$ hours.'],
        answer: '2 hours',
        commonTrap: 'Never average $6$ and $3$ ($4.5$ is slower than Omar alone!).',
      },
    ],
  },
  'quant-5-3-clocks-queues-cycles': {
    interactiveLab: 'clock_angle_lab',
    referenceTables: [
      {
        id: 't-5-3-clk',
        title: 'Clocks, Queues & Counting Shortcuts',
        headers: ['Pattern', 'Formula', 'Trap Check'],
        rows: [
          ['Clock Hand Angle', '$\\theta = |30H - 5.5M|$', 'If $> 180^\\circ$, take $360^\\circ - \\theta$'],
          ['Queue Total', '$\\text{Front} + \\text{Back} - 1$', 'Person counted twice'],
          ['Between Two Spots', '$\\text{Big} - \\text{Small} - 1$', 'Exclude both endpoints'],
          ['Handshakes ($n$ people)', '$\\frac{n(n - 1)}{2}$', 'Same as $nC_2$'],
        ],
      },
    ],
    questionFormats: [
      {
        id: 'qf-5-3-angle',
        formatTag: 'FORMAT A // CLOCK ANGLE',
        title: 'Smaller Angle Between Hour & Minute Hands',
        howToSpot: 'Exact clock time like $3:30$ or $4:20$.',
        exampleProblem: 'Find the smaller angle between clock hands at **$3:30$**.',
        shortcutMove: 'Plug into **$|30H - 5.5M|$** directly.',
        workedSteps: ['$|30(3) - 5.5(30)| = |90 - 165| = \\mathbf{75^\\circ}$.'],
        answer: '$75^\\circ$',
        commonTrap: 'Forgetting the hour hand moves $0.5^\\circ$ per minute (picking $90^\\circ$ is wrong!).',
      },
    ],
  },

  // ── QUANT CHAPTER 6: STATS, PROBABILITY & COMPARISONS ──
  'quant-6-1-averages': {
    interactiveLab: 'stats_shift_lab',
    referenceTables: [
      {
        id: 't-6-1-avg',
        title: 'Mean, Median, Mode & Range Summary',
        headers: ['Measure', 'Definition', 'Outlier Sensitivity'],
        rows: [
          ['Mean (Average)', '$\\frac{\\text{Sum}}{n}$ (so $\\text{Sum} = \\text{Mean} \\times n$)', 'HIGH (shifts by $\\Delta / n$)'],
          ['Median', 'Middle value after **sorting**', 'LOW (resists extremes)'],
          ['Mode', 'Most frequent value', 'NONE'],
          ['Range', '$\\text{Max} - \\text{Min}$', 'HIGH'],
        ],
      },
    ],
    questionFormats: [
      {
        id: 'qf-6-1-replace',
        formatTag: 'FORMAT A // REPLACE ONE VALUE',
        title: 'Find Missing Score from Average Shift',
        howToSpot: 'Replacing or adding one student changes the class mean by $k$.',
        exampleProblem: 'The average of $5$ tests is $80$. What score on test $6$ raises the average to $82$?',
        shortcutMove: 'New total minus old total (or $82 + 5 \\times 2$).',
        workedSteps: ['Old sum $= 5 \\times 80 = 400$.', 'New sum $= 6 \\times 82 = 492$.', 'Score $= 492 - 400 = \\mathbf{92}$.'],
        answer: '92',
        commonTrap: 'Always convert averages to **SUM** first.',
      },
    ],
  },
  'quant-6-2-counting-probability': {
    interactiveLab: 'stats_shift_lab',
    referenceTables: [
      {
        id: 't-6-2-prob',
        title: 'Permutations, Combinations & Probability',
        headers: ['Tool', 'When to Use', 'Formula'],
        rows: [
          ['Permutation ($nP_r$)', 'Order MATTERS (president/VP, PIN)', '$\\frac{n!}{(n-r)!}$'],
          ['Combination ($nC_r$)', 'Order does NOT matter (team, handshakes)', '$\\frac{n!}{r!(n-r)!}$'],
          ['Probability $P(E)$', 'Favorable / Total', '$0 \\le P(E) \\le 1$'],
          ['Complement', '"At least one" problems', '$1 - P(\\text{none})$'],
        ],
      },
    ],
    questionFormats: [
      {
        id: 'qf-6-2-ncr',
        formatTag: 'FORMAT A // TEAM / HANDSHAKES',
        title: 'Choose $r$ From $n$ (No Order)',
        howToSpot: 'Committee selection or round-robin games.',
        exampleProblem: 'In a room of $8$ people, each shakes hands once with everyone else. Total handshakes?',
        shortcutMove: '$n(n-1)/2$.',
        workedSteps: ['$\\frac{8 \\times 7}{2} = \\mathbf{28}$ handshakes.'],
        answer: '28',
        commonTrap: 'Forgetting to divide by $2$ (counting A-B and B-A twice).',
      },
    ],
  },
  'quant-6-3-comparisons': {
    interactiveLab: 'algebra_identity_lab',
    referenceTables: [
      {
        id: 't-6-3-cmp',
        title: 'The 4 Fixed Quantitative Comparison Choices',
        headers: ['Letter', 'Meaning', 'Fast Proof Move'],
        rows: [
          ['A', 'Column A is always greater', 'Subtract equal terms from both sides'],
          ['B', 'Column B is always greater', 'Divide by positive factors only'],
          ['C', 'Columns are always equal', 'Algebraically simplify both sides'],
          ['D', 'Not enough information', 'Find **2 valid plug-ins** that flip the winner!'],
        ],
      },
    ],
    questionFormats: [
      {
        id: 'qf-6-3-flip',
        formatTag: 'FORMAT A // FLIP TEST (D)',
        title: 'Prove Choice D in 10 Seconds',
        howToSpot: 'Variables with missing sign or decimal restriction.',
        exampleProblem: 'Compare **A:** $2x$ and **B:** $x^2$ (given $x > 0$).',
        shortcutMove: 'Test $x = 1$ and $x = 3$.',
        workedSteps: ['At $x = 1$: A = $2$, B = $1$ (A wins).', 'At $x = 3$: A = $6$, B = $9$ (B wins).', 'Winner flipped => **D**.'],
        answer: 'D',
        commonTrap: 'Testing only $x = 2$ (where both equal $4$) and picking C!',
      },
    ],
  },

  // ── VERBAL CHAPTER 1: ANALOGIES ──
  'verbal-1-1-bridge': {
    interactiveLab: 'analogy_bridge',
    referenceTables: [
      {
        id: 't-v1-1-rel',
        title: 'Top 8 Qiyas Analogy Relationship Types',
        headers: ['Relationship', 'Bridge Sentence', 'Example Pair'],
        rows: [
          ['Cause -> Effect', 'A causes B', 'VIRUS : ILLNESS'],
          ['Part -> Whole', 'A is a part of B', 'PAGE : BOOK'],
          ['Tool -> Function', 'A is used to B', 'SCALPEL : CUT'],
          ['Worker -> Workplace', 'A works in B', 'CHEF : KITCHEN'],
          ['Degree / Intensity', 'B is an extreme A', 'WARM : SCORCHING'],
          ['Object -> Location', 'A is stored in B', 'BOOK : LIBRARY'],
          ['Antonym', 'A is the opposite of B', 'SCARCE : ABUNDANT'],
          ['Synonym', 'A means the same as B', 'CANDID : HONEST'],
        ],
      },
    ],
    questionFormats: [
      {
        id: 'qf-v1-1-rev',
        formatTag: 'FORMAT A // REVERSED DIRECTION TRAP',
        title: 'Spot & Cut Backwards Pairs',
        howToSpot: 'One option uses the exact right link in the **opposite order**.',
        exampleProblem: 'ARCHITECT : BLUEPRINT :: (A) Recipe : Chef (B) Author : Manuscript',
        shortcutMove: 'Lock direction left-to-right: "An A creates a B."',
        workedSteps: ['(A) "A recipe creates a chef" -> REVERSED, cut.', '(B) "An author creates a manuscript" -> MATCH.'],
        answer: 'B',
        commonTrap: 'Picking reversed pairs when reading too quickly.',
      },
    ],
  },
  'verbal-1-2-meaning-pairs': {
    interactiveLab: 'analogy_bridge',
    referenceTables: [
      {
        id: 't-v1-2-deg',
        title: 'Synonym vs. Degree vs. Antonym Precision',
        headers: ['Test Check', 'Synonym', 'Degree / Intensity'],
        rows: [
          ['Strength shift?', 'Same strength', 'One is clearly stronger'],
          ['Order sensitive?', 'No', 'YES (Mild -> Extreme)'],
          ['Example', 'TIMID : SHY', 'DRIZZLE : DOWNPOUR'],
        ],
      },
    ],
    questionFormats: [
      {
        id: 'qf-v1-2-deg',
        formatTag: 'FORMAT A // INTENSITY CHECK',
        title: 'Distinguish Mild -> Extreme from Opposites',
        howToSpot: 'Both words share the same emotion/temperature/speed but differ in strength.',
        exampleProblem: 'TIRED : EXHAUSTED :: (A) Cold : Freezing (B) Cold : Hot',
        shortcutMove: 'Check: "Extremely A = B."',
        workedSteps: ['"Extremely cold = freezing" (MATCH).', '"Cold : Hot" is an antonym (CUT).'],
        answer: 'A',
        commonTrap: 'Falling for an antonym pair when the stem is degree.',
      },
    ],
  },
  'verbal-1-3-structure-pairs': {
    interactiveLab: 'analogy_bridge',
    referenceTables: [
      {
        id: 't-v1-3-pos',
        title: 'Part-of-Speech Lock Check',
        headers: ['Stem Pattern', 'Valid Choice Pattern', 'Trap'],
        rows: [
          ['Noun : Noun', 'Noun : Noun', 'Verb : Noun mismatch'],
          ['Noun : Verb', 'Tool : Action', 'Reversed Action : Tool'],
          ['Adjective : Noun', 'Trait : Holder', 'Noun : Adjective'],
        ],
      },
    ],
    questionFormats: [
      {
        id: 'qf-v1-3-act',
        formatTag: 'FORMAT A // SECONDARY MEANING',
        title: 'Eliminate When Two Options Seem Valid',
        howToSpot: 'Two pairs both look like Part-Whole or Worker-Tool.',
        exampleProblem: 'STETHOSCOPE : PHYSICIAN :: (A) Paintbrush : Artist (B) Hammer : Nail',
        shortcutMove: 'Tighten the bridge: "A is a signature **tool used by** B (a person)."',
        workedSteps: ['(A) Paintbrush used by Artist (person) -> MATCH.', '(B) Hammer hits Nail (object, not person) -> CUT.'],
        answer: 'A',
        commonTrap: 'Using a vague bridge like "related to".',
      },
    ],
  },

  // ── VERBAL CHAPTER 2: READING COMPREHENSION ──
  'verbal-2-1-structure': {
    interactiveLab: 'verbal_polarity_lab',
    referenceTables: [
      {
        id: 't-v2-1-skim',
        title: '60-Second Reading Comprehension Blueprint',
        headers: ['Pass', 'Where to Look', 'What You Extract'],
        rows: [
          ['1. Structure (20s)', 'First sentence of each paragraph + final sentence', 'Main topic + author angle'],
          ['2. Proof Hunt (25s)', 'Keyword scan from the question', 'Exact evidence sentence'],
          ['3. Trap Filter (15s)', 'Compare choices to evidence', 'Cut extreme / out-of-scope picks'],
        ],
      },
    ],
    questionFormats: [
      {
        id: 'qf-v2-1-main',
        formatTag: 'FORMAT A // MAIN IDEA',
        title: 'Best Title / Primary Purpose',
        howToSpot: 'Asks "The passage is primarily about..." or "Best title?".',
        exampleProblem: 'Paragraph 1 introduces solar desalination; Paragraph 2 explains costs; Paragraph 3 lists Red Sea plants.',
        shortcutMove: 'Pick the choice broad enough to cover **ALL paragraphs**, never just one detail.',
        workedSteps: ['Cut titles mentioning only cost (too narrow).', 'Keep the title covering solar desalination & regional application.'],
        answer: 'Broad All-Paragraph Summary',
        commonTrap: 'Picking a true detail that only appears in one sentence.',
      },
    ],
  },
  'verbal-2-2-proof-inference': {
    interactiveLab: 'verbal_polarity_lab',
    referenceTables: [
      {
        id: 't-v2-2-inf',
        title: 'Safe Inference vs. Overreach',
        headers: ['Marker Words', 'Usually Safe?', 'Why'],
        rows: [
          ['suggests, indicates, may', 'YES', 'Stays close to text evidence'],
          ['always, never, only, proves', 'NO (Trap)', 'Extreme claim rarely supported'],
        ],
      },
    ],
    questionFormats: [
      {
        id: 'qf-v2-2-pron',
        formatTag: 'FORMAT A // PRONOUN REFERENCE',
        title: 'What Does "it" / "they" Refer To?',
        howToSpot: 'Asks "The pronoun `they` in paragraph 2 refers to..."',
        shortcutMove: 'Substitute each choice directly back into the sentence and check **singular/plural + logic**.',
        exampleProblem: '"Scientists studied coral reefs in warm seas; **they** adapt slowly."',
        workedSteps: ['Match plural noun closest in logic: **coral reefs** (subject adapting biologically).'],
        answer: 'coral reefs',
        commonTrap: 'Blindly picking the closest noun instead of checking meaning.',
      },
    ],
  },
  'verbal-2-3-traps': {
    interactiveLab: 'verbal_polarity_lab',
    referenceTables: [
      {
        id: 't-v2-3-traps',
        title: 'The 4 Classic Qiyas Wrong-Answer Traps',
        headers: ['Trap Name', 'How Qiyas Builds It', 'How to Kill It'],
        rows: [
          ['Extreme Word', 'Adds *always, never, completely, only*', 'Demand 100% absolute proof'],
          ['Out of Scope', 'Sounds smart, never mentioned', 'Point to exact sentence or cut'],
          ['Reversed Cause', 'Swaps cause and effect', 'Verify arrow direction in text'],
          ['Half-True', 'Starts right, sneaks wrong tail', 'Read every single word to period'],
        ],
      },
    ],
    questionFormats: [
      {
        id: 'qf-v2-3-exc',
        formatTag: 'FORMAT A // EXCEPT / NOT',
        title: 'All of the Following Are True EXCEPT...',
        howToSpot: 'Contains uppercase **NOT** or **EXCEPT**.',
        exampleProblem: 'Which claim is **NOT** supported by the passage?',
        shortcutMove: 'Mark T next to 3 text-proven choices; the leftover unstated/false choice wins.',
        workedSteps: ['Check each option directly against the text.', 'Pick the single mismatch or extreme claim.'],
        answer: 'The single unsupported option',
        commonTrap: 'Forgetting the word NOT and picking the very first true statement.',
      },
    ],
  },

  // ── VERBAL CHAPTER 3: SENTENCE COMPLETION ──
  'verbal-3-1-signals': {
    interactiveLab: 'verbal_polarity_lab',
    referenceTables: [
      {
        id: 't-v3-1-sig',
        title: 'Signal Word Polarity Table',
        headers: ['Signal Type', 'Trigger Words', 'Polarity Action'],
        rows: [
          ['Contrast (Flip)', 'although, despite, however, yet, but, whereas', '$+ \\leftrightarrow -$ (Opposite)'],
          ['Cause / Effect (Keep)', 'because, therefore, thus, since, consequently', '$+ \\to +$ or $- \\to -$ (Same)'],
          ['Addition / Parallel', 'and, also, moreover, similarly, likewise', 'Same tone / idea'],
        ],
      },
    ],
    questionFormats: [
      {
        id: 'qf-v3-1-flip',
        formatTag: 'FORMAT A // CONTRAST PIVOT',
        title: 'Single-Blank Contrast Flip',
        howToSpot: 'Opens with *Although*, *Despite*, or pivots with *however*.',
        exampleProblem: 'Despite her **nervous** start (-), her closing argument was remarkably ______ (+).',
        shortcutMove: 'Predict your own `+` word (e.g. *confident*) **before** reading choices.',
        workedSteps: ['"nervous" is `-`. "Despite" flips to `+`.', 'Pick the positive word matching "closing argument" (e.g. **composed**).'],
        answer: 'Positive word (e.g. composed)',
        commonTrap: 'Matching the mood word in the same sentence without noticing the contrast pivot.',
      },
    ],
  },
  'verbal-3-2-two-blank': {
    interactiveLab: 'verbal_polarity_lab',
    referenceTables: [
      {
        id: 't-v3-2-2b',
        title: 'Two-Blank Elimination Order',
        headers: ['Step', 'Action', 'Speed Gain'],
        rows: [
          ['1', 'Solve the **easier blank first**', 'Cuts 2 to 3 choices instantly'],
          ['2', 'Verify the second blank only on survivors', 'Avoids distractor pairs'],
        ],
      },
    ],
    questionFormats: [
      {
        id: 'qf-v3-2-pair',
        formatTag: 'FORMAT A // BOTH BLANKS MUST FIT',
        title: 'Half-Right Pair Trap',
        howToSpot: 'Two blanks separated by *yet*, *so*, or *because*.',
        exampleProblem: 'Because the instructions were ______, many students felt ______ during the test.',
        shortcutMove: 'Lock tone match: `because` means BOTH blanks share polarity (`ambiguous / confused` or `clear / confident`).',
        workedSteps: ['Cut any pair mixing `+` and `-`.', 'Verify exact meaning on remaining choice.'],
        answer: 'Same-polarity matched pair',
        commonTrap: 'Picking a choice where Blank 1 sounds amazing even though Blank 2 contradicts the sentence.',
      },
    ],
  },

  // ── VERBAL CHAPTER 4: CONTEXTUAL ERROR ──
  'verbal-4-1-antonym-swap': {
    interactiveLab: 'verbal_polarity_lab',
    referenceTables: [
      {
        id: 't-v4-1-swap',
        title: 'The Antonym Swap Diagnostic',
        headers: ['Check', 'Action', 'Result'],
        rows: [
          ['Split clauses', 'Break sentence at *but, because, although, so*', 'Verify each half separately'],
          ['Swap suspect word', 'Replace bolded word with its **opposite**', 'If the whole sentence suddenly makes sense, you found the error!'],
        ],
      },
    ],
    questionFormats: [
      {
        id: 'qf-v4-1-err',
        formatTag: 'FORMAT A // ANTONYM ERROR',
        title: 'One Word Flips the Logic',
        howToSpot: '4 bolded/underlined words in one statement; one breaks meaning.',
        exampleProblem: '"Regular **exercise** helps **weaken** memory and **boost** overall **health**."',
        shortcutMove: 'Test opposite on each bold word: *weaken* -> *strengthen* fixes everything!',
        workedSteps: ['Exercise + boost health are positive.', '**weaken** contradicts both -> replace with *strengthen*.'],
        answer: 'weaken',
        commonTrap: 'Checking grammar instead of **logical meaning**.',
      },
    ],
  },
  'verbal-4-2-lookalikes': {
    interactiveLab: 'verbal_polarity_lab',
    referenceTables: [
      {
        id: 't-v4-2-look',
        title: 'Frequent Qiyas Lookalike Confusable Pairs',
        headers: ['Word A', 'Word B', 'Exact Difference'],
        rows: [
          ['components', 'compounds', 'Parts of a machine vs. chemical substances'],
          ['remind', 'remember', 'Help someone else recall vs. recall yourself'],
          ['beside', 'between', 'Next to (1) vs. in the middle of (2)'],
          ['increase', 'decrease', 'Classic polarity swap error'],
          ['temporary', 'permanent', 'Short-lived vs. lasting forever'],
          ['accept', 'except', 'Agree to take vs. exclude'],
        ],
      },
    ],
    questionFormats: [
      {
        id: 'qf-v4-2-look',
        formatTag: 'FORMAT A // LOOKALIKE TRAP',
        title: 'Near-Spelling Word Replacement',
        howToSpot: 'Sentence sounds mostly natural until you inspect exact word definition.',
        exampleProblem: '"Please **remember** me to submit my Qiyas registration before Friday."',
        shortcutMove: 'When followed by a person (`me`), use **remind**, not *remember*.',
        workedSteps: ['*remember* takes an event directly; **remind** takes a person.'],
        answer: 'remember (should be remind)',
        commonTrap: 'Skimming past words that look similar in shape.',
      },
    ],
  },
};
