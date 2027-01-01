import React from 'react';
import MathText from '@/components/math/MathText';

export interface NotebookLine {
  text: string;
  tag?: string;
  highlight?: boolean;
}

/**
 * Safely splits a string at top-level sentence boundaries outside `$...$` math spans
 * and outside braces, so decimals (0.25) and inline KaTeX are never broken.
 */
function splitOutsideMath(input: string): string[] {
  const parts: string[] = [];
  let buf = '';
  let inMath = false;
  let braceDepth = 0;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ch === '\\' && i + 1 < input.length) {
      buf += ch + input[i + 1];
      i++;
      continue;
    }
    if (ch === '$') {
      inMath = !inMath;
      buf += ch;
      continue;
    }
    if (ch === '{') {
      braceDepth++;
      buf += ch;
      continue;
    }
    if (ch === '}') {
      braceDepth = Math.max(0, braceDepth - 1);
      buf += ch;
      continue;
    }

    if (!inMath && braceDepth === 0) {
      // Split at `; ` or sentence punctuation (`. `, `! `, `? `) followed by a clear new step
      const prev = input[i - 1] || '';
      const next = input[i + 1] || '';
      const afterSpace = input[i + 2] || '';
      const isDecimal = ch === '.' && /\d/.test(prev) && /\d/.test(next);
      const isEllipsis = ch === '.' && (prev === '.' || next === '.');
      if (ch === ';' && next === ' ') {
        const trimmed = buf.trim();
        if (trimmed) parts.push(trimmed);
        buf = '';
        i++; // skip space
        continue;
      }
      if (
        (ch === '.' || ch === '!' || ch === '?') &&
        !isDecimal &&
        !isEllipsis &&
        next === ' ' &&
        /[A-Z$*(0-9]/.test(afterSpace)
      ) {
        buf += ch;
        const trimmed = buf.trim();
        if (trimmed) parts.push(trimmed);
        buf = '';
        i++; // skip space
        continue;
      }
    }

    buf += ch;
  }

  const tail = buf.trim();
  if (tail) parts.push(tail);
  return parts;
}

/**
 * Splits chained `\Rightarrow` / `\implies` derivations inside a single inline `$...$`
 * span into separate vertical notebook lines while keeping every `$...$` balanced.
 */
function splitMathArrows(segment: string): string[] {
  const arrowRegex = /\\(?:Rightarrow|implies)\b/g;
  if (!arrowRegex.test(segment)) return [segment];

  const results: string[] = [];
  let inMath = false;
  let braceDepth = 0;
  let current = '';

  for (let i = 0; i < segment.length; i++) {
    const ch = segment[i];

    // Check top-level \Rightarrow or \implies inside inline math
    if (braceDepth === 0 && ch === '\\') {
      const rest = segment.slice(i);
      const match = rest.match(/^\\(Rightarrow|implies)\b\s*/);
      if (match) {
        const raw = current.trim();
        if (raw) {
          if (inMath) {
            const cleaned = raw.replace(/\s*$/, '');
            if (cleaned && cleaned !== '$') {
              results.push(`${cleaned}$`);
            }
            current = '$';
          } else {
            results.push(raw);
            current = '';
          }
        }
        i += match[0].length - 1;
        continue;
      }
    }

    if (ch === '\\' && i + 1 < segment.length) {
      current += ch + segment[i + 1];
      i++;
      continue;
    }
    if (ch === '$') {
      inMath = !inMath;
      current += ch;
      continue;
    }
    if (ch === '{') {
      braceDepth++;
      current += ch;
      continue;
    }
    if (ch === '}') {
      braceDepth = Math.max(0, braceDepth - 1);
      current += ch;
      continue;
    }

    current += ch;
  }

  const tail = current.trim();
  if (tail && tail !== '$') {
    results.push(inMath ? `${tail}$` : tail);
  }

  // Strip empty math pairs (`$$`) or trailing dangling punctuation, and verify balance
  const cleaned = results
    .map((line) => line.replace(/^\$\s*\$/, '').replace(/,\s*\$$/, '$').trim())
    .filter((line) => line.length > 0 && line !== '$');

  // Safety guard: never return any line with an odd count of unescaped `$`
  for (const line of cleaned) {
    const dollars = line.match(/(?<!\\)\$/g) || [];
    if (dollars.length % 2 !== 0) {
      return [segment];
    }
  }

  return cleaned.length > 0 ? cleaned : [segment];
}

/**
 * Turns a compact worked solution string into crisp ruled-notebook lines.
 * Always guarantees balanced `$...$` delimiters on every emitted line.
 */
export function splitSolutionIntoNoteLines(solution: string): NotebookLine[] {
  const safe = (solution || '').trim();
  if (!safe) return [];

  // Preserve explicit newlines first
  const explicitLines = safe
    .split(/\r?\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  const rawLines: string[] = [];
  for (const line of explicitLines) {
    const sentences = splitOutsideMath(line);
    for (const s of sentences) {
      const steps = splitMathArrows(s);
      for (const st of steps) {
        if (st.trim()) rawLines.push(st.trim());
      }
    }
  }

  // Final safety check: if any line ended up unbalanced, fall back to original string
  for (const l of rawLines) {
    const dollars = l.match(/(?<!\\)\$/g) || [];
    if (dollars.length % 2 !== 0) {
      return [{ text: safe, highlight: false }];
    }
  }

  return rawLines.map((text, idx) => ({
    text,
    highlight: rawLines.length >= 2 && idx === rawLines.length - 1,
  }));
}

export default function NotebookExampleCard({
  title = 'Quick Example',
  problem,
  solution,
  lines,
  footerNote,
}: {
  title?: string;
  problem?: string;
  solution?: string;
  lines?: NotebookLine[];
  footerNote?: string;
}) {
  const noteLines = lines ?? (solution ? splitSolutionIntoNoteLines(solution) : []);

  return (
    <div className="rounded-xl border-2 border-[var(--ink-border)] overflow-hidden shadow-[3px_3px_0px_var(--shadow-ink)]">
      {/* Notebook Top Bar */}
      <div className="px-4 py-2 bg-[var(--panel-subtle)] border-b-2 border-[var(--ink-border)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1" aria-hidden="true">
            <span className="w-2 h-2 rounded-full bg-[var(--ink-border)]/45" />
            <span className="w-2 h-2 rounded-full bg-[var(--ink-border)]/45" />
            <span className="w-2 h-2 rounded-full bg-[var(--ink-border)]/45" />
          </div>
          <span className="font-mono text-[10px] font-black uppercase tracking-wider text-[var(--text-primary)] truncate">
            {title}
          </span>
        </div>
        <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-[var(--text-muted)] shrink-0">
          Notes
        </span>
      </div>

      {/* Ruled Notebook Paper Body */}
      <div className="nb-notebook-paper">
        {problem && (
          <div className="flex items-stretch border-b-2 border-dashed border-[var(--ink-border)]/25">
            <div className="w-10 shrink-0 nb-notebook-margin flex items-center justify-center font-mono text-[10px] font-black text-rose-500/80 select-none">
              Q
            </div>
            <div className="flex-1 min-w-0 px-3.5 py-2.5 text-sm font-bold text-[var(--text-primary)] leading-[2]">
              <MathText text={problem} />
            </div>
          </div>
        )}

        <div className="divide-y divide-transparent">
          {noteLines.map((line, idx) => (
            <div key={idx} className="flex items-stretch min-h-[32px]">
              <div className="w-10 shrink-0 nb-notebook-margin flex items-center justify-center font-mono text-[10px] font-extrabold text-[var(--text-muted)] select-none">
                {idx + 1}
              </div>
              <div className="flex-1 min-w-0 px-3.5 py-1.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <div
                  className={`text-sm leading-relaxed min-w-0 ${
                    line.highlight
                      ? 'font-black text-[#0D120F] bg-[var(--accent)]/65 dark:bg-[var(--accent)] dark:text-[#0D120F] px-2 py-0.5 rounded-md border border-[#0D120F]/20'
                      : 'font-semibold text-[var(--text-primary)]'
                  }`}
                >
                  <MathText text={line.text} />
                </div>
                {line.tag && (
                  <span className="font-mono text-[10px] font-bold text-[var(--accent-strong)] shrink-0 whitespace-nowrap">
                    &larr; {line.tag}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {footerNote && (
          <div className="flex items-stretch border-t border-dashed border-[var(--ink-border)]/25 bg-[var(--warm)]/25">
            <div className="w-10 shrink-0 nb-notebook-margin flex items-center justify-center font-mono text-[10px] font-black text-amber-600 dark:text-amber-400 select-none">
              !
            </div>
            <div className="flex-1 min-w-0 px-3.5 py-2 text-xs font-bold text-[var(--text-primary)]">
              <MathText text={footerNote} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
