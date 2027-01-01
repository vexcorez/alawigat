import type { CurriculumChapter } from './types';

/**
 * Quantitative (Math) Curriculum: 6 chapters numbered 1 to 6 (18 structured lessons).
 * Ordered strictly from core foundations to exam-day applications and comparisons.
 * Every idea builds on the previous one. Zero em dashes.
 */
export const QUANT_CHAPTERS: CurriculumChapter[] = [
  {
    id: 'quant-ch1-foundations',
    chapterNumber: 1,
    section: 'quantitative',
    title: 'Foundations & Number Sense',
    summary: 'Build mental speed with divisibility tests, primes, fraction-decimal swaps, powers, roots, and units-digit cycles.',
    relatedTopic: 'basics_and_founding',
    lessons: [
      {
        id: 'quant-1-1-divisibility',
        number: '1.1',
        title: 'Divisibility, Primes & GCD/LCM',
        goal: 'Eliminate wrong choices in 2 seconds using divisibility tests and prime checks instead of long division.',
        estMinutes: 6,
        steps: [
          {
            id: 'q1-1-s1',
            title: 'Fast Digit Tests (2, 3, 4, 5, 6, 8, 9, 11)',
            explanation:
              'Never divide a 4-digit number by hand on Qiyas. Test the **last digits** for powers of 2 and 5, and test the **digit sum** for 3 and 9. Combine them for 6 (must pass both 2 and 3).',
            formula: {
              expression: '\\text{Alt. sum for } 11 = (d_1 + d_3 + \\dots) - (d_2 + d_4 + \\dots)',
              note: 'Divisible by 11 when the alternating sum is 0 or a multiple of 11.',
            },
            miniExample: {
              problem: 'Is $1,353$ divisible by $3$ and $11$?',
              solution: 'Digit sum: $1+3+5+3 = 12$ (divisible by $3$). Alternating sum: $(1+5)-(3+3) = 0$ (divisible by $11$). Yes to both!',
            },
          },
          {
            id: 'q1-1-s2',
            title: 'Spotting True Primes Under 120',
            explanation:
              'Memorize primes up to $47$: **$2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47$**. Remember that **$2$** is the only even prime, and **$1$** is NOT prime. To test a bigger number like $101$, only test prime divisors up to $\\sqrt{101} \\approx 10$ ($2, 3, 5, 7$).',
            miniExample: {
              problem: 'Which of $111$ and $101$ is prime?',
              solution: '$111$ has digit sum $1+1+1 = 3$, so $111 = 3 \\times 37$ (not prime). For $101$, none of $2, 3, 5, 7$ divide it evenly, so **$101$ is prime**.',
            },
            trapWarning:
              '$111$ and $201$ look prime at a glance, yet both are divisible by $3$. Always check the digit sum first.',
          },
          {
            id: 'q1-1-s3',
            title: 'When to Use GCD vs. LCM in Word Problems',
            explanation:
              'Read the question verb: **GCD** cuts items into the **largest equal pieces** (answer is smaller or equal). **LCM** syncs repeating cycles to find when events **happen together again** (answer is larger or equal).',
            miniExample: {
              problem: 'Two bells ring every $6$ and $8$ minutes. When do they ring together again?',
              solution: 'This asks when repeating events meet, so take $\\text{lcm}(6, 8) = \\mathbf{24}$ minutes.',
            },
          },
        ],
        walkthrough: {
          problem: 'What is the **smallest number** you must subtract from $1,357$ to make it divisible by $9$?',
          shortcutLabel: 'DIGIT SUM MOD 9',
          shortcutText: 'A number leaves the **exact same remainder when divided by 9** as the sum of its digits. No long division needed.',
          steps: [
            {
              title: 'SUM THE DIGITS',
              body: '$1 + 3 + 5 + 7 = 16$.',
            },
            {
              title: 'FIND REMAINDER MOD 9',
              body: '$16 \\div 9 = 1$ remainder **$7$**. Subtracting **$7$** leaves $1,350$, which is divisible by $9$.',
            },
          ],
          correctValue: '7',
        },
        quiz: [
          {
            id: 'qq-1-1-easy',
            difficulty: 'easy',
            prompt: 'Which number is divisible by **6**?',
            options: ['1,235', '2,418', '3,115', '4,022'],
            correctIndex: 1,
            shortcutHint: 'Must be even AND digit sum divisible by 3.',
            explanation: '$2,418$ is even and $2+4+1+8 = 15$, which is divisible by $3$.',
          },
          {
            id: 'qq-1-1-med',
            difficulty: 'medium',
            prompt: 'Which of the following is a **prime number**?',
            options: ['201', '111', '101', '1,111'],
            correctIndex: 2,
            shortcutHint: 'Check digit sum (3) and alternating sum (11).',
            explanation: '$201$ and $111$ are multiples of $3$, and $1,111 = 11 \\times 101$. Only **$101$** is prime.',
          },
          {
            id: 'qq-1-1-hard',
            difficulty: 'hard',
            prompt: 'Three buses depart every $3$, $5$, and $6$ days. How many times do all three depart **together** during a $360$-day year?',
            options: ['6', '8', '10', '12'],
            correctIndex: 3,
            shortcutHint: 'Find $\\text{lcm}(3, 5, 6)$ and divide $360$.',
            explanation: '$\\text{lcm}(3, 5, 6) = 30$ days. $360 \\div 30 = \\mathbf{12}$ times.',
          },
        ],
        relatedTopic: 'basics_and_founding',
      },
      {
        id: 'quant-1-2-fractions-decimals',
        number: '1.2',
        title: 'Fractions, Decimals & Mental Benchmarks',
        goal: 'Swap between common fractions, decimals, and percents instantly to cut calculation time in half.',
        estMinutes: 5,
        steps: [
          {
            id: 'q1-2-s1',
            title: 'The Core Benchmark Table',
            explanation:
              'Once you know the unit fractions, every multiple comes by simple addition: $\\frac{1}{8} = 0.125 \\Rightarrow \\frac{3}{8} = 0.375$, $\\frac{5}{8} = 0.625$, $\\frac{7}{8} = 0.875$. Also lock $\\frac{1}{4} = 0.25$, $\\frac{1}{5} = 0.2$, $\\frac{1}{3} \\approx 0.333$, and $\\frac{1}{20} = 0.05$.',
            miniExample: {
              problem: 'Convert $\\frac{5}{8}$ to a decimal and a percentage.',
              solution: '$\\frac{5}{8} = 5 \\times 0.125 = \\mathbf{0.625} = \\mathbf{62.5\\%}$.',
            },
          },
          {
            id: 'q1-2-s2',
            title: 'Turn Awkward Decimals into Fractions',
            explanation:
              'Multiplying by $0.25$ is slow. Dividing by $4$ is instant. Same for $0.125$ (divide by $8$) and dividing by $0.5$ (double the number).',
            miniExample: {
              problem: 'Compute $64 \\times 0.125 + 36 \\times 0.25$.',
              solution: 'Rewrite as $\\frac{64}{8} + \\frac{36}{4} = 8 + 9 = \\mathbf{17}$.',
            },
            trapWarning:
              'Dividing by a number **between $0$ and $1$** makes the answer **BIGGER**, not smaller (e.g. $12 \\div 0.5 = 24$).',
          },
          {
            id: 'q1-2-s3',
            title: 'Smart Grouping & Mixed-Number Remainders',
            explanation:
              'In long sums or fractions, pair numbers that make clean rounds ($1$, $10$, $100$, $1000$). When converting an improper fraction, pick the closest easy multiple of the denominator.',
            miniExample: {
              problem: 'Sum $\\frac{1}{8} + \\frac{7}{8} + \\frac{16}{9} + \\frac{2}{9}$.',
              solution: 'Pair matching denominators: $(\\frac{1}{8}+\\frac{7}{8}) + (\\frac{16}{9}+\\frac{2}{9}) = 1 + 2 = \\mathbf{3}$.',
            },
          },
        ],
        walkthrough: {
          problem: 'Evaluate mentally: $0.499 \\times 0.76 \\times 8$ (closest integer).',
          shortcutLabel: 'BENCHMARK ROUNDING',
          shortcutText: 'Replace **$0.499 \\approx \\frac{1}{2}$** and **$0.76 \\approx \\frac{3}{4}$**. Cancel denominators with $8$!',
          steps: [
            {
              title: 'SWAP TO FRACTIONS',
              body: '$0.499 \\approx \\frac{1}{2}$ and $0.76 \\approx \\frac{3}{4}$.',
            },
            {
              title: 'CANCEL & MULTIPLY',
              body: '$\\frac{1}{2} \\times \\frac{3}{4} \\times 8 = \\frac{3}{8} \\times 8 = \\mathbf{3}$.',
            },
          ],
          correctValue: '3',
        },
        quiz: [
          {
            id: 'qq-1-2-easy',
            difficulty: 'easy',
            prompt: 'What is $\\frac{3}{8}$ expressed as a **percentage**?',
            options: ['32.5%', '37.5%', '38%', '42.5%'],
            correctIndex: 1,
            shortcutHint: '$\\frac{1}{8} = 12.5\\%$, multiply by $3$.',
            explanation: '$3 \\times 12.5\\% = \\mathbf{37.5\\%}$.',
          },
          {
            id: 'qq-1-2-med',
            difficulty: 'medium',
            prompt: 'Write $\\frac{885}{29}$ as a mixed number.',
            options: ['$30\\frac{11}{29}$', '$30\\frac{12}{29}$', '$30\\frac{15}{29}$', '$30\\frac{10}{29}$'],
            correctIndex: 2,
            shortcutHint: '$30 \\times 29 = 870$. Subtract from $885$.',
            explanation: '$885 - 870 = 15$, giving $30\\frac{15}{29}$.',
          },
          {
            id: 'qq-1-2-hard',
            difficulty: 'hard',
            prompt: 'Evaluate: $0.125 \\times 64 + 0.25 \\times 36$.',
            options: ['17', '15', '18', '19'],
            correctIndex: 0,
            shortcutHint: 'Rewrite as $\\frac{64}{8} + \\frac{36}{4}$.',
            explanation: '$8 + 9 = \\mathbf{17}$.',
          },
        ],
        relatedTopic: 'basics_and_founding',
      },
      {
        id: 'quant-1-3-powers-units',
        number: '1.3',
        title: 'Powers, Roots & Units-Digit Cycles',
        goal: 'Memorize core powers/squares and find the last digit of huge exponents in under 10 seconds.',
        estMinutes: 6,
        interactiveLab: 'exponent_rules',
        steps: [
          {
            id: 'q1-3-s1',
            title: 'Core Powers & Squares Worth Knowing Cold',
            explanation:
              'Memorizing small powers prevents wasting time multiplying repeatedly: **$2^1=2, \\dots, 2^{10}=1024$**; **$3^2=9, 3^3=27, 3^4=81, 3^5=243$**; **$5^2=25, 5^3=125, 5^4=625$**. Memorize perfect squares **$11^2=121$ up to $20^2=400$**.',
            miniExample: {
              problem: 'Simplify $\\sqrt{196} - \\sqrt{81}$.',
              solution: '$\\sqrt{196} = 14$ and $\\sqrt{81} = 9$, so $14 - 9 = \\mathbf{5}$.',
            },
            trapWarning:
              'Never split a root over addition: $\\sqrt{9 + 16} = \\sqrt{25} = 5$, NOT $3 + 4 = 7$.',
          },
          {
            id: 'q1-3-s2',
            title: 'The Units-Digit Pattern Rule (Divide by 4)',
            explanation:
              'To find the **last digit** of $a^n$, ignore everything except the **last digit of $a$**. Digits **$0, 1, 5, 6$** never change. Digits **$4, 9$** repeat every $2$ powers. Digits **$2, 3, 7, 8$** repeat every $4$ powers.',
            formula: {
              expression: 'r = \\text{remainder of } (n \\div 4) \\quad (\\text{if } r = 0, \\text{ use } r = 4)',
              note: 'Look up the last digit of (units digit)^r.',
            },
            miniExample: {
              problem: 'Find the units digit of $3^{25}$.',
              solution: '$25 \\div 4$ leaves remainder $1$, so the last digit equals $3^1 = \\mathbf{3}$.',
            },
          },
        ],
        walkthrough: {
          problem: 'What is the **units digit** of $7^{43} + 2^{18}$?',
          shortcutLabel: 'DIVIDE EXPONENTS BY 4',
          shortcutText: 'Find the remainder when each exponent is divided by $4$, compute each tiny power, and add only the last digits.',
          steps: [
            {
              title: 'FIND REMAINDERS (÷ 4)',
              body: '$43 \\div 4$ leaves remainder $3 \\Rightarrow 7^3 = 343$ (ends in **$3$**). $18 \\div 4$ leaves remainder $2 \\Rightarrow 2^2 = 4$ (ends in **$4$**).',
            },
            {
              title: 'ADD LAST DIGITS',
              body: '$3 + 4 = \\mathbf{7}$.',
            },
          ],
          correctValue: '7',
        },
        quiz: [
          {
            id: 'qq-1-3-easy',
            difficulty: 'easy',
            prompt: 'Evaluate $\\sqrt{196} - \\sqrt{81}$.',
            options: ['3', '5', '6', '7'],
            correctIndex: 1,
            shortcutHint: '$14^2 = 196$.',
            explanation: '$14 - 9 = \\mathbf{5}$.',
          },
          {
            id: 'qq-1-3-med',
            difficulty: 'medium',
            prompt: 'What is the **units digit** of $3^{25}$?',
            options: ['1', '7', '3', '9'],
            correctIndex: 2,
            shortcutHint: 'Pattern repeats every 4: $25 \\div 4$ leaves remainder $1$.',
            explanation: '$3^{25}$ ends in the same digit as $3^1 = \\mathbf{3}$.',
          },
          {
            id: 'qq-1-3-hard',
            difficulty: 'hard',
            prompt: 'What is the **units digit** of $7^{43} + 2^{18}$?',
            options: ['5', '7', '9', '3'],
            correctIndex: 1,
            shortcutHint: '$7^3$ ends in 3; $2^2$ ends in 4.',
            explanation: '$3 + 4 = \\mathbf{7}$.',
          },
        ],
        relatedTopic: 'basics_and_founding',
      },
    ],
  },
  {
    id: 'quant-ch2-algebra',
    chapterNumber: 2,
    section: 'quantitative',
    title: 'Algebra & Equations',
    summary: 'Solve linear equations, collapse systems without wasting steps, deploy the 4 core identities, and tame exponents and sequences.',
    relatedTopic: 'algebra',
    lessons: [
      {
        id: 'quant-2-1-linear-systems',
        number: '2.1',
        title: 'Linear Equations & Adding Systems',
        goal: 'Stop solving for individual variables when Qiyas only asks for $x + y$ or $x - y$.',
        estMinutes: 5,
        steps: [
          {
            id: 'q2-1-s1',
            title: 'Distribute Negative Signs Carefully',
            explanation:
              'The single most common algebra slip on Qiyas is forgetting to distribute a negative sign across parentheses. Always multiply **every term inside** before combining like terms.',
            miniExample: {
              problem: 'Simplify $4x - 3(2 - x)$.',
              solution: '$-3 \\times 2 = -6$ and $-3 \\times (-x) = +3x$, giving $4x - 6 + 3x = \\mathbf{7x - 6}$.',
            },
          },
          {
            id: 'q2-1-s2',
            title: 'Add or Subtract Equations Directly',
            explanation:
              'When given two equations like $2a + b = 13$ and $a + 2b = 11$, **pause before substituting**. If the prompt asks for $a + b$, adding both equations solves it in ONE step.',
            formula: {
              expression: '(2a + b) + (a + 2b) = 3(a + b) = 24 \\implies a + b = 8',
              note: 'Always inspect what the prompt actually asks for.',
            },
            miniExample: {
              problem: 'If $x + y = 14$ and $x - y = 6$, find $xy$.',
              solution: 'Add: $2x = 20 \\Rightarrow x = 10$. Then $y = 4$. Product $xy = \\mathbf{40}$.',
            },
            trapWarning:
              'Even when solving for $x$ and $y$, eliminate with addition/subtraction instead of messy fractions from substitution.',
          },
        ],
        walkthrough: {
          problem: 'If $2a + b = 13$ and $a + 2b = 11$, what is **$a + b$**?',
          shortcutLabel: 'ADD EQUATIONS',
          shortcutText: 'Do NOT isolate $a$ or $b$! Add the left sides and right sides straight down, then divide by $3$.',
          steps: [
            {
              title: 'ADD BOTH EQUATIONS',
              body: '$(2a + a) + (b + 2b) = 13 + 11 \\implies 3a + 3b = 24$.',
            },
            {
              title: 'DIVIDE BY 3',
              body: '$3(a + b) = 24 \\implies a + b = \\mathbf{8}$.',
            },
          ],
          correctValue: '8',
        },
        quiz: [
          {
            id: 'qq-2-1-easy',
            difficulty: 'easy',
            prompt: 'Solve for $x$: $2x - 1 = 4x - 3(2 - x)$.',
            options: ['1', '2', '5', '7'],
            correctIndex: 0,
            shortcutHint: 'Distribute $-3$ to both terms inside.',
            explanation: '$2x - 1 = 7x - 6 \\Rightarrow 5 = 5x \\Rightarrow x = \\mathbf{1}$.',
          },
          {
            id: 'qq-2-1-med',
            difficulty: 'medium',
            prompt: 'If $x + y = 14$ and $x - y = 6$, what is **$xy$**?',
            options: ['20', '32', '40', '48'],
            correctIndex: 2,
            shortcutHint: 'Add to get $2x = 20$.',
            explanation: '$x = 10$ and $y = 4$, so $xy = 10 \\times 4 = \\mathbf{40}$.',
          },
          {
            id: 'qq-2-1-hard',
            difficulty: 'hard',
            prompt: 'If $2a + b = 13$ and $a + 2b = 11$, find **$a + b$**.',
            options: ['6', '8', '9', '12'],
            correctIndex: 1,
            shortcutHint: 'Add both equations and factor out $3$.',
            explanation: '$3(a + b) = 24 \\Rightarrow a + b = \\mathbf{8}$.',
          },
        ],
        relatedTopic: 'algebra',
      },
      {
        id: 'quant-2-2-identities',
        number: '2.2',
        title: 'The 4 High-Yield Algebraic Identities',
        goal: 'Turn intimidating squares and fractions into 5-second mental factoring.',
        estMinutes: 6,
        steps: [
          {
            id: 'q2-2-s1',
            title: 'Difference of Squares: $a^2 - b^2$',
            explanation:
              'Whenever you see two large numbers squared and subtracted, NEVER square them separately. Factor them into **(difference)(sum)**.',
            formula: {
              expression: 'a^2 - b^2 = (a - b)(a + b)',
            },
            miniExample: {
              problem: 'Evaluate $99^2 - 1^2$.',
              solution: '$(99 - 1)(99 + 1) = 98 \\times 100 = \\mathbf{9,800}$.',
            },
          },
          {
            id: 'q2-2-s2',
            title: 'Square of a Sum/Difference & Reciprocal Trick',
            explanation:
              'Expand $(a \\pm b)^2 = a^2 \\pm 2ab + b^2$. When $b = \\frac{1}{a}$, the middle term $2ab$ simplifies to just **$2$** because $x \\cdot \\frac{1}{x} = 1$.',
            formula: {
              expression: 'x + \\frac{1}{x} = k \\implies x^2 + \\frac{1}{x^2} = k^2 - 2',
              note: 'If given x - 1/x = k, then x^2 + 1/x^2 = k^2 + 2.',
            },
            miniExample: {
              problem: 'If $x + \\frac{1}{x} = 4$, find $x^2 + \\frac{1}{x^2}$.',
              solution: '$4^2 - 2 = 16 - 2 = \\mathbf{14}$.',
            },
            trapWarning:
              '$(a + b)^2$ is **NOT** $a^2 + b^2$. Never drop the middle term $2ab$.',
          },
        ],
        walkthrough: {
          problem: 'The sum of two numbers is $25$, and the difference of their squares is $125$. Find the **larger number**.',
          shortcutLabel: 'FACTOR $a^2 - b^2$',
          shortcutText: 'Divide $125$ by $25$ to reveal $a - b = 5$ in one second.',
          steps: [
            {
              title: 'FIND $a - b$',
              body: '$(a + b)(a - b) = 125 \\implies 25(a - b) = 125 \\implies a - b = 5$.',
            },
            {
              title: 'ADD EQUATIONS',
              body: '$(a + b) + (a - b) = 25 + 5 \\implies 2a = 30 \\implies a = \\mathbf{15}$.',
            },
          ],
          correctValue: '15',
        },
        quiz: [
          {
            id: 'qq-2-2-easy',
            difficulty: 'easy',
            prompt: 'Evaluate $51^2 - 49^2$ mentally.',
            options: ['100', '200', '400', '500'],
            correctIndex: 1,
            shortcutHint: 'Use $(a - b)(a + b)$.',
            explanation: '$(51 - 49)(51 + 49) = 2 \\times 100 = \\mathbf{200}$.',
          },
          {
            id: 'qq-2-2-med',
            difficulty: 'medium',
            prompt: 'If $x + \\frac{1}{x} = 5$, find $x^2 + \\frac{1}{x^2}$.',
            options: ['21', '23', '25', '27'],
            correctIndex: 1,
            shortcutHint: 'Square $5$ and subtract $2$.',
            explanation: '$5^2 - 2 = 25 - 2 = \\mathbf{23}$.',
          },
          {
            id: 'qq-2-2-hard',
            difficulty: 'hard',
            prompt: 'If $a + b = 25$ and $a^2 - b^2 = 125$, find the **greater number** $a$.',
            options: ['10', '12', '15', '20'],
            correctIndex: 2,
            shortcutHint: 'First get $a - b = 125 \\div 25 = 5$.',
            explanation: 'Adding $a + b = 25$ and $a - b = 5$ gives $2a = 30 \\Rightarrow a = \\mathbf{15}$.',
          },
        ],
        relatedTopic: 'algebra',
      },
      {
        id: 'quant-2-3-exponents-sequences',
        number: '2.3',
        title: 'Same-Base Exponents, Inequalities & Sequences',
        goal: 'Rewrite exponential equations with the same base, remember the inequality sign flip, and add long sequences fast.',
        estMinutes: 6,
        steps: [
          {
            id: 'q2-3-s1',
            title: 'Match the Prime Base to Drop Exponents',
            explanation:
              'When an unknown sits in the exponent, rewrite **both sides** using the smallest shared base ($2, 3,$ or $5$). Once bases match, set the exponents equal.',
            miniExample: {
              problem: 'Solve $4^x = 8^{x - 1}$.',
              solution: 'Base $2$: $(2^2)^x = (2^3)^{x-1} \\Rightarrow 2x = 3x - 3 \\Rightarrow x = \\mathbf{3}$.',
            },
          },
          {
            id: 'q2-3-s2',
            title: 'Inequality Sign Flip',
            explanation:
              'Solve inequalities just like equations, with **one rule**: multiplying or dividing both sides by a **negative** number reverses the inequality sign ($<$ becomes $>$, and vice versa).',
            miniExample: {
              problem: 'Solve $-3x + 5 > 14$.',
              solution: 'Subtract $5$: $-3x > 9$. Divide by **$-3$** (flip sign!): $x \\mathbf{< -3}$.',
            },
            trapWarning:
              'Only flip the sign when multiplying or dividing by a **negative**. Subtracting a number never flips it.',
          },
          {
            id: 'q2-3-s3',
            title: 'Arithmetic Sequences & Fast Sum Formula',
            explanation:
              'For any evenly spaced list, pair the first and last terms instead of adding one by one. Count inclusive integers from $A$ to $B$ using **$B - A + 1$**.',
            formula: {
              expression: 'S_n = \\frac{n(\\text{First} + \\text{Last})}{2} \\qquad a_n = a_1 + (n-1)d',
              note: 'n = count of terms, d = constant difference between consecutive terms.',
            },
            miniExample: {
              problem: 'Sum the integers from $1$ to $20$.',
              solution: '$\\frac{20(1 + 20)}{2} = 10 \\times 21 = \\mathbf{210}$.',
            },
          },
        ],
        walkthrough: {
          problem: 'Find the **sum of all integers** from $1$ to $100$.',
          shortcutLabel: 'GAUSS PAIRING',
          shortcutText: 'Pair $1 + 100 = 101$, $2 + 99 = 101$, ..., for **$50$ pairs**.',
          steps: [
            {
              title: 'COUNT TERMS',
              body: '$n = 100 - 1 + 1 = 100$ integers.',
            },
            {
              title: 'APPLY GAUSS SUM',
              body: '$S = \\frac{100(1 + 100)}{2} = 50 \\times 101 = \\mathbf{5,050}$.',
            },
          ],
          correctValue: '5,050',
        },
        quiz: [
          {
            id: 'qq-2-3-easy',
            difficulty: 'easy',
            prompt: 'Solve for $x$: $9^{x+1} = 27^x$.',
            options: ['1', '2', '3', '4'],
            correctIndex: 1,
            shortcutHint: 'Rewrite both in base $3$.',
            explanation: '$3^{2(x+1)} = 3^{3x} \\Rightarrow 2x + 2 = 3x \\Rightarrow x = \\mathbf{2}$.',
          },
          {
            id: 'qq-2-3-med',
            difficulty: 'medium',
            prompt: 'Solve the inequality: $-3x + 5 > 14$.',
            options: ['$x > -3$', '$x > 3$', '$x < -3$', '$x < 3$'],
            correctIndex: 2,
            shortcutHint: 'Dividing by $-3$ flips $>$ to $<$.',
            explanation: '$-3x > 9 \\Rightarrow x < \\mathbf{-3}$.',
          },
          {
            id: 'qq-2-3-hard',
            difficulty: 'hard',
            prompt: 'What is the sum of all integers from $1$ to $100$?',
            options: ['4,950', '5,000', '5,050', '5,150'],
            correctIndex: 2,
            shortcutHint: '$50$ pairs summing to $101$.',
            explanation: '$\\frac{100 \\times 101}{2} = \\mathbf{5,050}$.',
          },
        ],
        relatedTopic: 'algebra',
      },
    ],
  },
  {
    id: 'quant-ch3-ratios',
    chapterNumber: 3,
    section: 'quantitative',
    title: 'Ratios, Proportions & Percentages',
    summary: 'Separate direct from inverse scaling, master percent multipliers and reverse discounts, and solve successive shifts and mixtures.',
    relatedTopic: 'ratio_and_proportions',
    lessons: [
      {
        id: 'quant-3-1-proportions',
        number: '3.1',
        title: 'Part-to-Whole Splits & Direct vs. Inverse Proportion',
        goal: 'Choose the right proportion setup every time by asking one 2-second test question.',
        estMinutes: 5,
        steps: [
          {
            id: 'q3-1-s1',
            title: 'Part-to-Whole: Find 1 Part First',
            explanation:
              'When a total is split in the ratio $a : b$, there are **$a + b$ total parts**. Divide the real total by $(a + b)$ to get **1 part**, then multiply to answer whatever the question asks.',
            miniExample: {
              problem: 'Two people share $140$ SAR in the ratio $3 : 4$. Find the smaller share.',
              solution: 'Total parts $= 3 + 4 = 7$. One part $= 140 \\div 7 = 20$ SAR. Smaller share $= 3 \\times 20 = \\mathbf{60}$ SAR.',
            },
          },
          {
            id: 'q3-1-s2',
            title: 'Direct vs. Inverse Proportion Test',
            explanation:
              'Ask: **"If this doubles, does the answer double or cut in half?"** Both up together = **Direct** (cross-multiply). One up, one down (workers/days, speed/time) = **Inverse** (multiply straight across).',
            formula: {
              expression: '\\text{Direct: } \\frac{x_1}{y_1} = \\frac{x_2}{y_2} \\qquad \\text{Inverse: } x_1 y_1 = x_2 y_2',
            },
            miniExample: {
              problem: 'A car takes $3$ hours at $80\\text{ km/h}$. How long at $60\\text{ km/h}$?',
              solution: 'Slower speed means MORE time (inverse!): $80 \\times 3 = 60 \\times t \\Rightarrow t = \\mathbf{4}$ hours.',
            },
            trapWarning:
              'Cross-multiplying workers and days is the #1 ratio trap on Qiyas. Always verify direction first.',
          },
        ],
        walkthrough: {
          problem: 'The ratio of two numbers is $4 : 3$ and their **difference** is $150$. Find their **sum**.',
          shortcutLabel: 'PARTS DIFFERENCE',
          shortcutText: 'Difference $= 4 - 3 = 1$ part $= 150$. Sum $= 4 + 3 = 7$ parts. Multiply directly!',
          steps: [
            {
              title: 'FIND VALUE OF 1 PART',
              body: '$4 - 3 = 1$ part $= 150$.',
            },
            {
              title: 'MULTIPLY FOR SUM',
              body: 'Total parts $= 4 + 3 = 7 \\implies 7 \\times 150 = \\mathbf{1,050}$.',
            },
          ],
          correctValue: '1,050',
        },
        quiz: [
          {
            id: 'qq-3-1-easy',
            difficulty: 'easy',
            prompt: 'Simplify the ratio $1,200 : 400$.',
            options: ['2 : 1', '3 : 1', '4 : 1', '1 : 3'],
            correctIndex: 1,
            shortcutHint: 'Cancel trailing zeros, then divide by $4$.',
            explanation: '$12 : 4 = \\mathbf{3 : 1}$.',
          },
          {
            id: 'qq-3-1-med',
            difficulty: 'medium',
            prompt: 'If **6 workers** paint a hall in **12 days**, how many days will **9 workers** take?',
            options: ['6', '8', '9', '18'],
            correctIndex: 1,
            shortcutHint: 'Inverse: $6 \\times 12 = 9 \\times d$.',
            explanation: '$72 = 9d \\Rightarrow d = \\mathbf{8}$ days.',
          },
          {
            id: 'qq-3-1-hard',
            difficulty: 'hard',
            prompt: 'Two numbers are in the ratio $4 : 3$ and their difference is $150$. What is their **sum**?',
            options: ['900', '1,000', '1,050', '1,200'],
            correctIndex: 2,
            shortcutHint: '$1$ part $= 150$; sum $= 7$ parts.',
            explanation: '$7 \\times 150 = \\mathbf{1,050}$.',
          },
        ],
        relatedTopic: 'ratio_and_proportions',
      },
      {
        id: 'quant-3-2-percentages',
        number: '3.2',
        title: 'Percentages, Multipliers & Reverse Discounts',
        goal: 'Compute percents mentally and undo discounts or markups without falling for the reverse-percent trap.',
        estMinutes: 5,
        steps: [
          {
            id: 'q3-2-s1',
            title: 'The Dual Percent Method',
            explanation:
              'Either use the fraction setup $\\frac{\\text{Part}}{\\text{Whole}} = \\frac{p}{100}$ OR convert directly to a **decimal multiplier** ($20\\%$ of $x = 0.2x$). For mental math, anchor on **$10\\%$** (move decimal left once) and **$5\\%$** (half of $10\\%$).',
            miniExample: {
              problem: 'If $20\\%$ of a number is $48$, find $50\\%$ of that number.',
              solution: 'Halve to get $10\\% = 24$, then multiply by $5$ to get $50\\% = \\mathbf{120}$.',
            },
          },
          {
            id: 'q3-2-s2',
            title: 'Profit, Loss & Reverse Discount Multipliers',
            explanation:
              'A **$+p\\%$** increase multiplies by $(1 + \\frac{p}{100})$. A **$-p\\%$** discount multiplies by $(1 - \\frac{p}{100})$. To work **backwards** to the original price, **DIVIDE** by that multiplier.',
            formula: {
              expression: '\\text{Original} = \\frac{\\text{Final Price}}{1 \\pm \\frac{p}{100}} \\qquad \\% \\text{ Change} = \\frac{\\text{New} - \\text{Old}}{\\text{Old}} \\times 100',
            },
            miniExample: {
              problem: 'A jacket costs $240$ SAR after a $20\\%$ discount. What was the original price?',
              solution: '$240$ is $80\\%$ ($0.8$) of the original. Divide: $240 \\div 0.8 = \\mathbf{300}$ SAR.',
            },
            trapWarning:
              'Never add $20\\%$ of $240$ ($48$) to get $288$. A discount is taken from the **original**, larger price.',
          },
        ],
        walkthrough: {
          problem: 'A shop buys a lamp for $200$ SAR and sells it for $250$ SAR. What is the **percentage profit**?',
          shortcutLabel: 'DIVIDE BY COST',
          shortcutText: 'Profit % always divides by the **starting / cost price**, never the selling price.',
          steps: [
            {
              title: 'FIND PROFIT AMOUNT',
              body: '$250 - 200 = 50$ SAR profit.',
            },
            {
              title: 'DIVIDE BY OLD (COST)',
              body: '$\\frac{50}{200} \\times 100 = \\frac{1}{4} \\times 100 = \\mathbf{25\\%}$.',
            },
          ],
          correctValue: '25%',
        },
        quiz: [
          {
            id: 'qq-3-2-easy',
            difficulty: 'easy',
            prompt: 'If $20\\%$ of a number is $48$, what is **$50\\%$** of that number?',
            options: ['100', '120', '160', '240'],
            correctIndex: 1,
            shortcutHint: '$10\\% = 24$, multiply by $5$.',
            explanation: '$5 \\times 24 = \\mathbf{120}$.',
          },
          {
            id: 'qq-3-2-med',
            difficulty: 'medium',
            prompt: 'After a **20% discount**, a jacket costs **$240$ SAR**. What was its original price?',
            options: ['288 SAR', '300 SAR', '280 SAR', '320 SAR'],
            correctIndex: 1,
            shortcutHint: 'Divide $240$ by $0.8$.',
            explanation: '$\\frac{240}{0.8} = \\mathbf{300}$ SAR.',
          },
          {
            id: 'qq-3-2-hard',
            difficulty: 'hard',
            prompt: 'An item bought for $200$ SAR is sold for $250$ SAR. What is the **percentage profit**?',
            options: ['25%', '20%', '30%', '50%'],
            correctIndex: 0,
            shortcutHint: '$\\frac{50}{200} = \\frac{1}{4}$.',
            explanation: 'Profit is $50$ SAR on cost $200$ SAR: $\\frac{50}{200} \\times 100 = \\mathbf{25\\%}$.',
          },
        ],
        relatedTopic: 'ratio_and_proportions',
      },
      {
        id: 'quant-3-3-successive-mixtures',
        number: '3.3',
        title: 'Successive Percent Changes & Weighted Mixtures',
        goal: 'Combine back-to-back percentage changes accurately and compute mixture concentrations in one line.',
        estMinutes: 5,
        steps: [
          {
            id: 'q3-3-s1',
            title: 'Never Add Two Discounts Directly',
            explanation:
              'A $+20\\%$ rise followed by a $-20\\%$ drop does **NOT** cancel back to $0\\%$, because the second change acts on the **new** base ($120$). Use either the **plug-in-$100$** trick or the net formula.',
            formula: {
              expression: '\\text{Net } \\% = a + b + \\frac{ab}{100}',
              note: 'Use negative signs for discounts or decreases.',
            },
            miniExample: {
              problem: 'Price rises $20\\%$, then drops $20\\%$. Net change?',
              solution: '$+20 - 20 + \\frac{(20)(-20)}{100} = \\mathbf{-4\\%}$ (a $4\\%$ decrease).',
            },
          },
          {
            id: 'q3-3-s2',
            title: 'Weighted Mixtures: Total Pure / Total Volume',
            explanation:
              'When combining two solutions of different strengths, NEVER average the two percentages unless their volumes are equal. Always compute **total pure ingredient divided by total volume**.',
            formula: {
              expression: 'C_{\\text{mix}} = \\frac{V_1 C_1 + V_2 C_2}{V_1 + V_2}',
            },
            miniExample: {
              problem: 'Mix $2\\text{ L}$ of $10\\%$ juice with $3\\text{ L}$ of $20\\%$ juice.',
              solution: 'Pure juice $= 2(0.10) + 3(0.20) = 0.2 + 0.6 = 0.8\\text{ L}$. Divide by $5\\text{ L}$: $\\frac{0.8}{5} = \\mathbf{16\\%}$.',
            },
          },
        ],
        walkthrough: {
          problem: 'A store raises a price by **$20\\%$** and then increases it by another **$10\\%$**. What is the **total percentage increase**?',
          shortcutLabel: 'PLUG IN 100',
          shortcutText: 'Start at **$100$** -> **$120$** -> **$132$**. Net increase is **$32\\%$**!',
          steps: [
            {
              title: 'APPLY FORMULA',
              body: '$a = 20,\\; b = 10 \\implies 20 + 10 + \\frac{20 \\times 10}{100}$.',
            },
            {
              title: 'SIMPLIFY',
              body: '$30 + 2 = \\mathbf{32\\%}$ increase.',
            },
          ],
          correctValue: '32% increase',
        },
        quiz: [
          {
            id: 'qq-3-3-easy',
            difficulty: 'easy',
            prompt: 'A price goes **up $10\\%$** and then **down $10\\%$**. What is the net change?',
            options: ['0% (no change)', '1% decrease', '1% increase', '2% decrease'],
            correctIndex: 1,
            shortcutHint: '$100 \\to 110 \\to 99$.',
            explanation: '$10 - 10 + \\frac{(10)(-10)}{100} = -1\\%$ (**1% decrease**).',
          },
          {
            id: 'qq-3-3-med',
            difficulty: 'medium',
            prompt: 'Two successive increases of **$20\\%$** and **$10\\%$** equal what single increase?',
            options: ['28%', '30%', '32%', '35%'],
            correctIndex: 2,
            shortcutHint: '$20 + 10 + \\frac{200}{100}$.',
            explanation: '$20 + 10 + 2 = \\mathbf{32\\%}$.',
          },
          {
            id: 'qq-3-3-hard',
            difficulty: 'hard',
            prompt: 'Mixing $2\\text{ L}$ of a $10\\%$ salt solution with $3\\text{ L}$ of a $20\\%$ salt solution gives what concentration?',
            options: ['15%', '16%', '17%', '18%'],
            correctIndex: 1,
            shortcutHint: 'Total salt $\\div$ total liters.',
            explanation: '$\\frac{2(10) + 3(20)}{2 + 3} = \\frac{80}{5} = \\mathbf{16\\%}$.',
          },
        ],
        relatedTopic: 'ratio_and_proportions',
      },
    ],
  },
  {
    id: 'quant-ch4-geometry',
    chapterNumber: 4,
    section: 'quantitative',
    title: 'Geometry & Spatial Reasoning',
    summary: 'Master parallel-line angles, polygon sums, Pythagorean triples, special triangles, circles, quadrilaterals, and 3D solids.',
    relatedTopic: 'geometry',
    lessons: [
      {
        id: 'quant-4-1-angles-polygons',
        number: '4.1',
        title: 'Parallel Lines, Angles & Polygon Sums',
        goal: 'Find any missing angle using straight-line sums, parallel-line Z/F/C rules, and regular polygon formulas.',
        estMinutes: 5,
        steps: [
          {
            id: 'q4-1-s1',
            title: 'Straight Lines & Parallel-Line Transversals',
            explanation:
              'Angles on a straight line sum to **$180^\\circ$**. Vertical (opposite) angles are **equal**. When a transversal cuts two **parallel** lines, it creates only TWO angle sizes: **acute** and **obtuse**, and any acute + obtuse pair sums to **$180^\\circ$**.',
            miniExample: {
              problem: 'Two consecutive interior angles between parallel lines are $(2x + 10)^\\circ$ and $(x + 50)^\\circ$. Find $x$.',
              solution: 'Consecutive interior (C-shape) angles sum to $180^\\circ$: $3x + 60 = 180 \\Rightarrow 3x = 120 \\Rightarrow x = \\mathbf{40}$.',
            },
          },
          {
            id: 'q4-1-s2',
            title: 'Interior & Exterior Polygon Angle Formulas',
            explanation:
              'The exterior angles of ANY convex polygon always sum to **$360^\\circ$**. For a **regular** polygon (all sides and angles equal), finding the exterior angle first is much faster than summing interiors.',
            formula: {
              expression: '\\text{Interior Sum} = (n - 2) \\times 180^\\circ \\qquad \\text{Exterior Angle} = \\frac{360^\\circ}{n}',
              note: 'For any vertex: Interior + Exterior = 180 degrees.',
            },
            miniExample: {
              problem: 'Find one interior angle of a regular hexagon ($n = 6$).',
              solution: 'Exterior $= 360^\\circ \\div 6 = 60^\\circ$. Interior $= 180^\\circ - 60^\\circ = \\mathbf{120^\\circ}$.',
            },
            trapWarning:
              'A single interior angle of a triangle must be strictly less than $180^\\circ$, and a simple quadrilateral cannot have an angle above $360^\\circ$.',
          },
        ],
        walkthrough: {
          problem: 'Each exterior angle of a regular polygon measures **$40^\\circ$**. How many **sides** does the polygon have?',
          shortcutLabel: '360 / EXTERIOR',
          shortcutText: 'Exterior angles always sum to **$360^\\circ$**. Divide $360$ by one exterior angle immediately.',
          steps: [
            {
              title: 'SET UP EXTERIOR RULE',
              body: '$n \\times 40^\\circ = 360^\\circ$.',
            },
            {
              title: 'SOLVE FOR $n$',
              body: '$n = \\frac{360}{40} = \\mathbf{9}$ sides (a nonagon).',
            },
          ],
          correctValue: '9 sides',
        },
        quiz: [
          {
            id: 'qq-4-1-easy',
            difficulty: 'easy',
            prompt: 'What is the measure of one **interior angle** of a regular hexagon ($6$ sides)?',
            options: ['90°', '108°', '120°', '135°'],
            correctIndex: 2,
            shortcutHint: 'Exterior $= 360^\\circ \\div 6 = 60^\\circ$.',
            explanation: '$180^\\circ - 60^\\circ = \\mathbf{120^\\circ}$.',
          },
          {
            id: 'qq-4-1-med',
            difficulty: 'medium',
            prompt: 'Each exterior angle of a regular polygon is $40^\\circ$. How many **sides** does it have?',
            options: ['8', '9', '10', '12'],
            correctIndex: 1,
            shortcutHint: '$360 \\div 40$.',
            explanation: '$n = \\frac{360}{40} = \\mathbf{9}$ sides.',
          },
          {
            id: 'qq-4-1-hard',
            difficulty: 'hard',
            prompt: 'Two consecutive interior angles between parallel lines measure $(2x + 10)^\\circ$ and $(x + 50)^\\circ$. Find **$x$**.',
            options: ['30', '40', '45', '60'],
            correctIndex: 1,
            shortcutHint: 'They are supplementary (sum to $180^\\circ$).',
            explanation: '$3x + 60 = 180 \\Rightarrow 3x = 120 \\Rightarrow x = \\mathbf{40}$.',
          },
        ],
        relatedTopic: 'geometry',
      },
      {
        id: 'quant-4-2-triangles',
        number: '4.2',
        title: 'Triangles, Triples & Special Right Ratios',
        goal: 'Skip the Pythagorean theorem on 90% of Qiyas triangles by spotting triples and 30-60-90 / 45-45-90 ratios.',
        estMinutes: 6,
        interactiveLab: 'special_triangles',
        steps: [
          {
            id: 'q4-2-s1',
            title: 'Triangle Inequality & Exterior Angle Theorem',
            explanation:
              'Any three lengths form a triangle **only if** the sum of the two shorter sides is **strictly greater** than the longest side. Also, an exterior angle of a triangle equals the **sum of the two opposite interior angles**.',
            miniExample: {
              problem: 'Can side lengths $1, 3, 4$ form a triangle?',
              solution: '$1 + 3 = 4$, which is NOT greater than $4$. **No**, the sides collapse flat.',
            },
          },
          {
            id: 'q4-2-s2',
            title: 'Memorize the 4 Pythagorean Triples',
            explanation:
              'Instead of computing $a^2 + b^2 = c^2$, spot these four families and their multiples: **$(3, 4, 5)$**, **$(6, 8, 10)$**, **$(5, 12, 13)$**, and **$(8, 15, 17)$**.',
            miniExample: {
              problem: 'A right triangle has legs $6$ and $8$. Find its hypotenuse and area.',
              solution: 'Triple $(6, 8, 10)$ gives hypotenuse $= \\mathbf{10}$. Area $= \\frac{1}{2}(6)(8) = \\mathbf{24}$.',
            },
          },
          {
            id: 'q4-2-s3',
            title: 'Special Right Triangles & Equilateral Area',
            explanation:
              'Use the interactive lab above to test how side ratios scale automatically.',
            formula: {
              expression: '45\\text{-}45\\text{-}90: x : x : x\\sqrt{2} \\qquad 30\\text{-}60\\text{-}90: x : x\\sqrt{3} : 2x \\qquad A_{\\text{eq}} = \\frac{s^2\\sqrt{3}}{4}',
            },
            miniExample: {
              problem: 'An equilateral triangle has perimeter $18$. Find its area.',
              solution: 'Side $s = 18 \\div 3 = 6$. Area $= \\frac{6^2\\sqrt{3}}{4} = \\mathbf{9\\sqrt{3}}$.',
            },
          },
        ],
        walkthrough: {
          problem: 'In a $30^\\circ\\text{-}60^\\circ\\text{-}90^\\circ$ right triangle, the **hypotenuse** is $12$. What is the length of the side opposite **$60^\\circ$**?',
          shortcutLabel: 'HALVE THEN $\\times \\sqrt{3}$',
          shortcutText: 'From hypotenuse ($2x$): **divide by $2$** for the short leg ($x$), then **multiply by $\\sqrt{3}$** for the long leg.',
          steps: [
            {
              title: 'FIND SHORT LEG ($x$)',
              body: '$2x = 12 \\implies x = 6$ (side opposite $30^\\circ$).',
            },
            {
              title: 'FIND LONG LEG ($x\\sqrt{3}$)',
              body: 'Side opposite $60^\\circ = x\\sqrt{3} = \\mathbf{6\\sqrt{3}}$.',
            },
          ],
          correctValue: '$6\\sqrt{3}$',
        },
        quiz: [
          {
            id: 'qq-4-2-easy',
            difficulty: 'easy',
            prompt: 'A right triangle has legs of lengths $6$ and $8$. What is its **hypotenuse**?',
            options: ['9', '10', '12', '14'],
            correctIndex: 1,
            shortcutHint: 'Classic $3\\text{-}4\\text{-}5$ family doubled.',
            explanation: '$6^2 + 8^2 = 36 + 64 = 100 \\Rightarrow c = \\mathbf{10}$.',
          },
          {
            id: 'qq-4-2-med',
            difficulty: 'medium',
            prompt: 'The perimeter of an equilateral triangle is $18$. What is its **area**?',
            options: ['$6\\sqrt{3}$', '$9$', '$9\\sqrt{3}$', '$18\\sqrt{3}$'],
            correctIndex: 2,
            shortcutHint: '$s = 6$, plug into $\\frac{s^2\\sqrt{3}}{4}$.',
            explanation: '$\\frac{36\\sqrt{3}}{4} = \\mathbf{9\\sqrt{3}}$.',
          },
          {
            id: 'qq-4-2-hard',
            difficulty: 'hard',
            prompt: 'In a $30^\\circ\\text{-}60^\\circ\\text{-}90^\\circ$ triangle, the hypotenuse is $12$. What is the leg opposite $60^\\circ$?',
            options: ['6', '$6\\sqrt{3}$', '$6\\sqrt{2}$', '$12\\sqrt{3}$'],
            correctIndex: 1,
            shortcutHint: 'Short leg is half the hypotenuse ($6$).',
            explanation: 'Short leg $= 6$, so opposite $60^\\circ$ is $\\mathbf{6\\sqrt{3}}$.',
          },
        ],
        relatedTopic: 'geometry',
      },
      {
        id: 'quant-4-3-circles-solids',
        number: '4.3',
        title: 'Circles, Quadrilaterals & 3D Solids',
        goal: 'Link inscribed shapes to circle diameters and compute areas/volumes without memorizing redundant formulas.',
        estMinutes: 6,
        interactiveLab: 'circle_angles',
        steps: [
          {
            id: 'q4-3-s1',
            title: 'Circles, Inscribed Quads & Equation',
            explanation:
              'Keep $C = 2\\pi r = \\pi d$ and $A = \\pi r^2$ locked. An **inscribed angle** equals **half** its intercepted arc; opposite angles of an **inscribed quadrilateral** sum to **$180^\\circ$**. The circle equation with center $(h, k)$ is $(x - h)^2 + (y - k)^2 = r^2$.',
            miniExample: {
              problem: 'If a circle diameter doubles from $4\\text{ cm}$ to $8\\text{ cm}$, what happens to its area?',
              solution: 'Area scales by the **square** of the linear factor: $2^2 = \\mathbf{4\\times}$ (a $300\\%$ increase, NOT $200\\%$!).',
            },
            trapWarning:
              'Doubling the radius multiplies area by **$4$**, which is a **$300\\%$ increase** (new minus old $= 4 - 1 = 3$).',
          },
          {
            id: 'q4-3-s2',
            title: 'Quadrilaterals & 3D Solids',
            explanation:
              'Notice how **Rhombus** and **Kite** share the exact same diagonal area rule. For prisms and cylinders, volume is always **Base Area $\\times$ Height**.',
            formula: {
              expression: 'A_{\\text{rhombus}} = \\frac{d_1 d_2}{2} \\qquad V_{\\text{cyl}} = \\pi r^2 h \\qquad V_{\\text{cube}} = s^3',
              note: 'Cube surface area = 6s^2. Inscribed square diagonal = circle diameter.',
            },
            miniExample: {
              problem: 'A rhombus has diagonals $10$ and $14$. Find its area.',
              solution: '$\\frac{10 \\times 14}{2} = \\mathbf{70}$.',
            },
          },
        ],
        walkthrough: {
          problem: 'A **square** of area $64\\text{ cm}^2$ is inscribed inside a circle. What is the **circumference** of the circle?',
          shortcutLabel: 'DIAGONAL = DIAMETER',
          shortcutText: 'Whenever a square touches a circle from inside, the square diagonal **$s\\sqrt{2}$** equals the circle diameter **$d$**.',
          steps: [
            {
              title: 'FIND SQUARE SIDE & DIAGONAL',
              body: '$s = \\sqrt{64} = 8\\text{ cm} \\implies d = 8\\sqrt{2}\\text{ cm}$.',
            },
            {
              title: 'APPLY $C = \\pi d$',
              body: '$C = \\mathbf{8\\sqrt{2}\\pi\\text{ cm}}$.',
            },
          ],
          correctValue: '$8\\sqrt{2}\\pi$',
        },
        quiz: [
          {
            id: 'qq-4-3-easy',
            difficulty: 'easy',
            prompt: 'If the radius of a circle is **doubled**, its area is multiplied by what factor?',
            options: ['2', '3', '4', '8'],
            correctIndex: 2,
            shortcutHint: 'Area scales by $k^2$.',
            explanation: '$2^2 = \\mathbf{4}$.',
          },
          {
            id: 'qq-4-3-med',
            difficulty: 'medium',
            prompt: 'A rhombus has diagonals of lengths $10$ and $14$. What is its **area**?',
            options: ['60', '70', '120', '140'],
            correctIndex: 1,
            shortcutHint: '$\\frac{d_1 d_2}{2}$.',
            explanation: '$\\frac{10 \\times 14}{2} = \\mathbf{70}$.',
          },
          {
            id: 'qq-4-3-hard',
            difficulty: 'hard',
            prompt: 'A square of area $64$ is inscribed inside a circle. What is the circle **circumference**?',
            options: ['$8\\sqrt{2}\\pi$', '$16\\pi$', '$8\\pi$', '$64\\pi$'],
            correctIndex: 0,
            shortcutHint: 'Diameter equals diagonal $8\\sqrt{2}$.',
            explanation: '$C = \\pi d = \\mathbf{8\\sqrt{2}\\pi}$.',
          },
        ],
        relatedTopic: 'geometry',
      },
    ],
  },
  {
    id: 'quant-ch5-applications',
    chapterNumber: 5,
    section: 'quantitative',
    title: 'Word Problems & Applications',
    summary: 'Translate stories into fast equations: motion and relative speed, combined work, ages, clock angles, queues, and cycles.',
    relatedTopic: 'arithmetic',
    lessons: [
      {
        id: 'quant-5-1-motion',
        number: '5.1',
        title: 'Speed, Distance, Time & Relative Motion',
        goal: 'Keep units synchronized and solve meeting, catch-up, and round-trip speed problems in seconds.',
        estMinutes: 5,
        steps: [
          {
            id: 'q5-1-s1',
            title: 'The D-S-T Triangle & Unit Sync',
            explanation:
              'Always match units BEFORE dividing: convert **minutes to hours** by dividing by $60$. Never divide km by minutes and call it km/h.',
            formula: {
              expression: 'd = s \\times t \\qquad s_{\\text{avg (equal distance)}} = \\frac{2 s_1 s_2}{s_1 + s_2}',
              note: 'Harmonic mean applies ONLY when both legs cover the exact same distance.',
            },
            miniExample: {
              problem: 'Drive out at $60\\text{ km/h}$ and return the same route at $40\\text{ km/h}$. Average speed?',
              solution: '$\\frac{2(60)(40)}{60 + 40} = \\frac{4800}{100} = \\mathbf{48\\text{ km/h}}$ (NOT $50$!).',
            },
            trapWarning:
              'When distances are equal, the average speed is ALWAYS **less** than the simple average of the two speeds.',
          },
          {
            id: 'q5-1-s2',
            title: 'Relative Speed: Opposite vs. Same Direction',
            explanation:
              'Two objects moving **toward each other** close the gap fast (**ADD** speeds). Two objects moving in the **same direction** close the gap slowly (**SUBTRACT** speeds).',
            miniExample: {
              problem: 'Two cars $300\\text{ km}$ apart drive toward each other at $60$ and $40\\text{ km/h}$. When do they meet?',
              solution: 'Combined speed $= 60 + 40 = 100\\text{ km/h}$. Time $= \\frac{300}{100} = \\mathbf{3}$ hours.',
            },
          },
        ],
        walkthrough: {
          problem: 'A train travels **$360\\text{ km}$** in **$240$ minutes**. What is its speed in **km/h**?',
          shortcutLabel: 'CONVERT MINUTES FIRST',
          shortcutText: 'Divide $240$ minutes by $60$ to get **$4$ hours**, then divide $360$ by $4$.',
          steps: [
            {
              title: 'SYNC UNITS',
              body: '$240 \\div 60 = 4$ hours.',
            },
            {
              title: 'COMPUTE SPEED',
              body: '$s = \\frac{360}{4} = \\mathbf{90\\text{ km/h}}$.',
            },
          ],
          correctValue: '90 km/h',
        },
        quiz: [
          {
            id: 'qq-5-1-easy',
            difficulty: 'easy',
            prompt: 'A train covers $360\\text{ km}$ in $240$ minutes. What is its speed in **km/h**?',
            options: ['60', '75', '90', '100'],
            correctIndex: 2,
            shortcutHint: '$240$ min $= 4$ hours.',
            explanation: '$360 \\div 4 = \\mathbf{90\\text{ km/h}}$.',
          },
          {
            id: 'qq-5-1-med',
            difficulty: 'medium',
            prompt: 'A car drives to a city at $60\\text{ km/h}$ and returns along the **same route** at $40\\text{ km/h}$. What is its average speed?',
            options: ['45 km/h', '48 km/h', '50 km/h', '52 km/h'],
            correctIndex: 1,
            shortcutHint: '$\\frac{2 s_1 s_2}{s_1 + s_2}$.',
            explanation: '$\\frac{4,800}{100} = \\mathbf{48\\text{ km/h}}$.',
          },
          {
            id: 'qq-5-1-hard',
            difficulty: 'hard',
            prompt: 'Two cars are $300\\text{ km}$ apart and travel **toward each other** at $60\\text{ km/h}$ and $40\\text{ km/h}$. After how many hours do they meet?',
            options: ['2', '3', '4', '5'],
            correctIndex: 1,
            shortcutHint: 'Opposite directions -> ADD speeds.',
            explanation: '$\\frac{300}{60 + 40} = \\mathbf{3}$ hours.',
          },
        ],
        relatedTopic: 'arithmetic',
      },
      {
        id: 'quant-5-2-work-ages',
        number: '5.2',
        title: 'Combined Work, Pipes & Working Backwards',
        goal: 'Solve joint-work rate questions with the product-over-sum rule and reverse multi-step money/age stories cleanly.',
        estMinutes: 5,
        steps: [
          {
            id: 'q5-2-s1',
            title: 'Combined Work & Pipes Formula',
            explanation:
              'Never average two workers\' times! Add their **rates** ($\\frac{1}{A} + \\frac{1}{B}$). For two workers or pipes, use the instant shortcut below (subtract for a draining pipe).',
            formula: {
              expression: 'T_{\\text{together}} = \\frac{A \\times B}{A + B} \\qquad \\text{Drain: } T = \\frac{A \\times B}{B - A}',
            },
            miniExample: {
              problem: 'Pipe A fills a tank in $6$ h; Pipe B fills it in $3$ h. Together?',
              solution: '$\\frac{6 \\times 3}{6 + 3} = \\frac{18}{9} = \\mathbf{2}$ hours.',
            },
          },
          {
            id: 'q5-2-s2',
            title: 'Working Backwards & Age Anchor Rule',
            explanation:
              'In "gave half, then received $8$, ended with $50$" stories, **undo each step in reverse order**. For age problems, remember the **difference between two ages never changes**.',
            miniExample: {
              problem: 'A father is $8$ times as old as his son. In $19$ years, the son will be $24$. Father\'s age now?',
              solution: 'Son now $= 24 - 19 = 5$. Father now $= 8 \\times 5 = \\mathbf{40}$.',
            },
          },
        ],
        walkthrough: {
          problem: 'Hind gave **half** of her money to her sister and then **received $8$ SAR**. She ended up with **$50$ SAR**. How much did she start with?',
          shortcutLabel: 'UNDO IN REVERSE',
          shortcutText: 'Reverse the last action first ($-8$), then reverse giving half ($\\times 2$).',
          steps: [
            {
              title: 'UNDO +8 SAR',
              body: '$50 - 8 = 42$ SAR (amount right after giving half).',
            },
            {
              title: 'UNDO HALF',
              body: '$42 \\times 2 = \\mathbf{84}$ SAR starting amount.',
            },
          ],
          correctValue: '84 SAR',
        },
        quiz: [
          {
            id: 'qq-5-2-easy',
            difficulty: 'easy',
            prompt: 'A father is $8$ times as old as his son. In $19$ years, the son will be $24$. How old is the **father now**?',
            options: ['32', '36', '40', '48'],
            correctIndex: 2,
            shortcutHint: 'Find son\'s age now first ($24 - 19$).',
            explanation: 'Son now $= 5$; father now $= 8 \\times 5 = \\mathbf{40}$.',
          },
          {
            id: 'qq-5-2-med',
            difficulty: 'medium',
            prompt: 'Pipe A fills a pool in $6$ hours and Pipe B fills it in $3$ hours. How long to fill it **together**?',
            options: ['2 h', '3 h', '4 h', '4.5 h'],
            correctIndex: 0,
            shortcutHint: '$\\frac{6 \\times 3}{6 + 3}$.',
            explanation: '$\\frac{18}{9} = \\mathbf{2}$ hours.',
          },
          {
            id: 'qq-5-2-hard',
            difficulty: 'hard',
            prompt: 'Hind gave half of her money away, then received $8$ SAR, leaving her with $50$ SAR. How much did she **start with**?',
            options: ['48 SAR', '68 SAR', '84 SAR', '92 SAR'],
            correctIndex: 2,
            shortcutHint: 'Undo $+8$, then $\\times 2$.',
            explanation: '$(50 - 8) \\times 2 = 42 \\times 2 = \\mathbf{84}$ SAR.',
          },
        ],
        relatedTopic: 'arithmetic',
      },
      {
        id: 'quant-5-3-clocks-queues-cycles',
        number: '5.3',
        title: 'Clocks, Queues, Counting & Repeating Cycles',
        goal: 'Apply four compact formulas that appear constantly in Qiyas word problems.',
        estMinutes: 5,
        steps: [
          {
            id: 'q5-3-s1',
            title: 'Clock Angles & Queue Lineups',
            explanation:
              'If a clock angle formula returns a value over $180^\\circ$, subtract it from $360^\\circ$ for the smaller angle. For queues, subtracting **$1$** prevents double-counting the student.',
            formula: {
              expression: '\\theta = |30H - 5.5M| \\qquad \\text{Queue Total} = \\text{front} + \\text{back} - 1',
            },
            miniExample: {
              problem: 'Ali stands 7th from the front and 12th from the back of a line. How many students are in the line?',
              solution: '$7 + 12 - 1 = \\mathbf{18}$ students.',
            },
          },
          {
            id: 'q5-3-s2',
            title: 'Counting Choices & Repeating Cycles',
            explanation:
              'When choices are independent (pies $\\times$ drinks), **multiply**. For repeating patterns of length $k$, divide the target position by $k$ and match the **remainder** (remainder $0$ means the **last** item in the cycle).',
            miniExample: {
              problem: 'Pattern: **orange, apple, lemon, mango** ($k = 4$). What is the **135th** item?',
              solution: '$135 \\div 4 = 33$ remainder **$3$**. The 3rd item is **lemon**.',
            },
          },
        ],
        walkthrough: {
          problem: 'At **09:06**, what is the **smaller angle** between the hour and minute hands of a clock?',
          shortcutLabel: 'CLOCK FORMULA',
          shortcutText: 'Plug $H = 9,\\; M = 6$ into $|30H - 5.5M|$, then subtract from $360^\\circ$ since it exceeds $180^\\circ$.',
          steps: [
            {
              title: 'COMPUTE RAW ANGLE',
              body: '$|30(9) - 5.5(6)| = |270 - 33| = 237^\\circ$.',
            },
            {
              title: 'TAKE SMALLER ANGLE',
              body: '$360^\\circ - 237^\\circ = \\mathbf{123^\\circ}$.',
            },
          ],
          correctValue: '123°',
        },
        quiz: [
          {
            id: 'qq-5-3-easy',
            difficulty: 'easy',
            prompt: 'A cafe offers $4$ pies and $3$ drinks. How many different **1 pie + 1 drink** combos exist?',
            options: ['7', '12', '16', '24'],
            correctIndex: 1,
            shortcutHint: 'Multiply independent choices.',
            explanation: '$4 \\times 3 = \\mathbf{12}$ combos.',
          },
          {
            id: 'qq-5-3-med',
            difficulty: 'medium',
            prompt: 'A machine repeats: **orange, apple, lemon, mango**. What is the **135th** item?',
            options: ['Orange', 'Apple', 'Lemon', 'Mango'],
            correctIndex: 2,
            shortcutHint: '$135 \\div 4$ leaves remainder $3$.',
            explanation: 'Remainder $3$ matches the 3rd item: **Lemon**.',
          },
          {
            id: 'qq-5-3-hard',
            difficulty: 'hard',
            prompt: 'At **09:06**, what is the **smaller angle** between the hour and minute hands?',
            options: ['117°', '123°', '129°', '237°'],
            correctIndex: 1,
            shortcutHint: '$|270 - 33| = 237^\\circ$; subtract from $360^\\circ$.',
            explanation: '$360^\\circ - 237^\\circ = \\mathbf{123^\\circ}$.',
          },
        ],
        relatedTopic: 'arithmetic',
      },
    ],
  },
  {
    id: 'quant-ch6-stats-compare',
    chapterNumber: 6,
    section: 'quantitative',
    title: 'Statistics, Probability & Comparisons',
    summary: 'Manipulate averages by totals, count with factorials and nCr, compute probability fast, and crack Comparison questions with 4 test cases.',
    relatedTopic: 'comparison',
    lessons: [
      {
        id: 'quant-6-1-averages',
        number: '6.1',
        title: 'Averages, Medians & Shift Shortcuts',
        goal: 'Turn every average problem into a total sum immediately and spot median vs. mean traps.',
        estMinutes: 5,
        steps: [
          {
            id: 'q6-1-s1',
            title: 'Always Switch Averages into Totals',
            explanation:
              'You cannot add or average averages directly. Multiply **Average $\\times$ Count = Total Sum** the moment you read the problem.',
            formula: {
              expression: '\\text{Sum} = \\text{Mean} \\times n \\qquad \\Delta \\text{Mean} = \\frac{\\text{Total Change}}{n}',
            },
            miniExample: {
              problem: 'The average of $5$ numbers is $12$. Add the number $24$. New average?',
              solution: 'Old sum $= 5 \\times 12 = 60$. New sum $= 60 + 24 = 84$. New mean $= 84 \\div 6 = \\mathbf{14}$.',
            },
          },
          {
            id: 'q6-1-s2',
            title: 'Median Requires Sorting First',
            explanation:
              'The **median** is the exact middle value **after sorting** from smallest to largest (or the average of the two middle values if $n$ is even). The **mode** is the most frequent number. The **range** is Max minus Min.',
            miniExample: {
              problem: 'Find the median of $\\{4, 1, 9, 2, 7\\}$.',
              solution: 'Sort first: $\\{1, 2, \\mathbf{4}, 7, 9\\}$. The middle value is **4**.',
            },
            trapWarning:
              'Never pick the middle value of an **unsorted** list. Sorting takes 2 seconds and saves easy points.',
          },
        ],
        walkthrough: {
          problem: 'The average of **$6$ numbers** is **$6$**. If we subtract **$3$** from **$4$** of those numbers, what is the **new average**?',
          shortcutLabel: 'CHANGE / COUNT',
          shortcutText: 'Skip finding the original sum! Divide the **total drop ($12$)** by the **total count ($6$)**.',
          steps: [
            {
              title: 'FIND TOTAL DROP',
              body: '$4 \\times 3 = 12$ subtracted in total.',
            },
            {
              title: 'ADJUST AVERAGE',
              body: 'Average drops by $\\frac{12}{6} = 2 \\implies 6 - 2 = \\mathbf{4}$.',
            },
          ],
          correctValue: '4',
        },
        quiz: [
          {
            id: 'qq-6-1-easy',
            difficulty: 'easy',
            prompt: 'What is the **median** of $\\{4, 1, 9, 2, 7\\}$?',
            options: ['2', '4', '7', '9'],
            correctIndex: 1,
            shortcutHint: 'Sort ascending first.',
            explanation: 'Sorted: $\\{1, 2, \\mathbf{4}, 7, 9\\}$. Middle value is **4**.',
          },
          {
            id: 'qq-6-1-med',
            difficulty: 'medium',
            prompt: 'The average of $5$ numbers is $12$. When $24$ is added, what is the **new average**?',
            options: ['13', '13.5', '14', '15'],
            correctIndex: 2,
            shortcutHint: 'New sum $= 60 + 24 = 84$.',
            explanation: '$84 \\div 6 = \\mathbf{14}$.',
          },
          {
            id: 'qq-6-1-hard',
            difficulty: 'hard',
            prompt: 'The average of $6$ numbers is $6$. Subtract $3$ from $4$ of them. What is the **new average**?',
            options: ['3', '4', '4.5', '5'],
            correctIndex: 1,
            shortcutHint: 'Drop $= 12 \\div 6 = 2$.',
            explanation: '$6 - 2 = \\mathbf{4}$.',
          },
        ],
        relatedTopic: 'statistics',
      },
      {
        id: 'quant-6-2-counting-probability',
        number: '6.2',
        title: 'Permutations, Combinations & Probability',
        goal: 'Know instantly when order matters (nPr) vs. when it does not (nCr), and compute clean probabilities.',
        estMinutes: 5,
        steps: [
          {
            id: 'q6-2-s1',
            title: 'Order Matters (nPr) vs. Order Does NOT Matter (nCr)',
            explanation:
              'Roles, podiums, and passwords **care about order** ($nP_r$). Handshakes, teams, and committees **do NOT care about order** ($nC_r$).',
            formula: {
              expression: 'nP_r = \\frac{n!}{(n-r)!} \\qquad nC_r = \\frac{n!}{r!(n-r)!} \\qquad P(E) = \\frac{\\text{Favorable}}{\\text{Total}}',
              note: 'Quick shortcut: 5C2 = (5 x 4) / (2 x 1) = 10.',
            },
            miniExample: {
              problem: 'How many ways to pick $2$ co-captains from $5$ players?',
              solution: 'Order does not matter: $5C_2 = \\frac{5 \\times 4}{2} = \\mathbf{10}$.',
            },
          },
          {
            id: 'q6-2-s2',
            title: 'The Complement Shortcut: 1 - P(not E)',
            explanation:
              'Whenever a prompt says **"at least one"** or **"NOT blue,"** subtract the unwanted event from **$1$** instead of adding three separate cases.',
            miniExample: {
              problem: 'A bag has $3$ red, $2$ blue, and $5$ green balls. Probability of NOT drawing blue?',
              solution: '$1 - \\frac{2}{10} = \\frac{8}{10} = \\mathbf{\\frac{4}{5}}$.',
            },
          },
        ],
        walkthrough: {
          problem: 'How many different ways can **$5$ students** line up in a row for a photo?',
          shortcutLabel: 'FACTORIAL $n!$',
          shortcutText: 'Arranging all $n$ distinct items in order is simply **$n!$**.',
          steps: [
            {
              title: 'SET UP SLOTS',
              body: '$5 \\times 4 \\times 3 \\times 2 \\times 1$.',
            },
            {
              title: 'MULTIPLY',
              body: '$5! = 20 \\times 6 = \\mathbf{120}$ arrangements.',
            },
          ],
          correctValue: '120',
        },
        quiz: [
          {
            id: 'qq-6-2-easy',
            difficulty: 'easy',
            prompt: 'Evaluate $5!$ (5 factorial).',
            options: ['25', '60', '120', '720'],
            correctIndex: 2,
            shortcutHint: '$5 \\times 4 \\times 3 \\times 2 \\times 1$.',
            explanation: '$5! = \\mathbf{120}$.',
          },
          {
            id: 'qq-6-2-med',
            difficulty: 'medium',
            prompt: 'How many ways can you choose **2 captains** from **5 students** (order does not matter)?',
            options: ['8', '10', '15', '20'],
            correctIndex: 1,
            shortcutHint: '$\\frac{5 \\times 4}{2}$.',
            explanation: '$5C_2 = \\mathbf{10}$.',
          },
          {
            id: 'qq-6-2-hard',
            difficulty: 'hard',
            prompt: 'A bag holds $3$ red, $2$ blue, and $5$ green marbles. What is the probability of drawing a marble that is **NOT blue**?',
            options: ['$\\frac{1}{5}$', '$\\frac{3}{5}$', '$\\frac{4}{5}$', '$\\frac{7}{10}$'],
            correctIndex: 2,
            shortcutHint: '$1 - \\frac{2}{10}$.',
            explanation: '$\\frac{8}{10} = \\mathbf{\\frac{4}{5}}$.',
          },
        ],
        relatedTopic: 'probability',
      },
      {
        id: 'quant-6-3-comparisons',
        number: '6.3',
        title: 'Quantitative Comparison Strategy',
        goal: 'Avoid choosing A or B too fast by always testing the 4 trap values: positive, zero, negative, and fraction.',
        estMinutes: 6,
        steps: [
          {
            id: 'q6-3-s1',
            title: 'Never Calculate What You Can Cancel',
            explanation:
              'Treat **Quantity A** and **Quantity B** like two sides of a balance scale. You can **add or subtract the same value** from both sides, or **divide both sides by a positive number** (or matching $\\pi$, $\\sqrt{3}$), to shrink giant expressions.',
            miniExample: {
              problem: 'Compare $3^{75}$ vs. $2^{100}$.',
              solution: 'Divide both exponents by $\\gcd(75, 100) = 25$: compare $3^3 = \\mathbf{27}$ vs. $2^4 = \\mathbf{16}$. **A is greater!**',
            },
          },
          {
            id: 'q6-3-s2',
            title: 'The 4-Case Plug-In Test (Preventing D Mistakes)',
            explanation:
              'Whenever variables appear without tight limits, test **more than one number**. If one valid input makes **A bigger** and another makes **B bigger** (or equal), the answer is automatically **D (Not Sufficient)**.',
            miniExample: {
              problem: 'Given $x > 0$, compare $\\frac{1}{x}$ vs. $x^2$.',
              solution: 'Test $x = 0.5$: $A = 2 > B = 0.25$. Test $x = 2$: $A = 0.5 < B = 4$. Results flipped $\\Rightarrow$ **D**!',
            },
            trapWarning:
              'When given $y^2 = 25$, remember **$y$ can be $+5$ OR $-5$**. Even roots only give positive values, **squared variables** give BOTH signs.',
          },
        ],
        walkthrough: {
          problem: 'Given **$0 > m > h$**, compare **Quantity A:** $\\frac{1}{m}$ and **Quantity B:** $\\frac{1}{h}$.',
          shortcutLabel: 'PLUG NEGATIVES',
          shortcutText: 'Pick two easy negative integers matching $0 > m > h$: **$m = -1$** and **$h = -2$**.',
          steps: [
            {
              title: 'SUBSTITUTE VALUES',
              body: 'Quantity A $= \\frac{1}{-1} = -1$. Quantity B $= \\frac{1}{-2} = -0.5$.',
            },
            {
              title: 'COMPARE ON NUMBER LINE',
              body: '$-0.5$ sits to the RIGHT of $-1$, so **$-0.5 > -1$**. **Quantity B is greater.**',
            },
          ],
          correctValue: 'B) Quantity B is greater',
        },
        quiz: [
          {
            id: 'qq-6-3-easy',
            difficulty: 'easy',
            prompt: 'Given $0 > m > h$, compare **A:** $\\frac{1}{m}$ and **B:** $\\frac{1}{h}$.',
            options: ['Quantity A is greater', 'Quantity B is greater', 'The two quantities are equal', 'Information is not sufficient'],
            correctIndex: 1,
            shortcutHint: 'Test $m = -1, h = -2$.',
            explanation: '$-0.5 > -1$, so **Quantity B is greater**.',
          },
          {
            id: 'qq-6-3-med',
            difficulty: 'medium',
            prompt: 'Given $y^2 = 25$, compare **A:** $y$ and **B:** $3$.',
            options: ['Quantity A is greater', 'Quantity B is greater', 'The two quantities are equal', 'Information is not sufficient'],
            correctIndex: 3,
            shortcutHint: 'Check BOTH $+5$ and $-5$.',
            explanation: '$y = +5 > 3$, while $y = -5 < 3$, so the information is **not sufficient (D)**.',
          },
          {
            id: 'qq-6-3-hard',
            difficulty: 'hard',
            prompt: 'Compare **A:** $3^{75}$ and **B:** $2^{100}$.',
            options: ['Quantity A is greater', 'Quantity B is greater', 'The two quantities are equal', 'Information is not sufficient'],
            correctIndex: 0,
            shortcutHint: 'Divide exponents by $25$.',
            explanation: '$3^{75} = (3^3)^{25} = 27^{25} > 16^{25} = (2^4)^{25} = 2^{100}$. **Quantity A is greater.**',
          },
        ],
        relatedTopic: 'comparison',
      },
    ],
  },
];

