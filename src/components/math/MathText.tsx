'use client';

import React, { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface MathTextProps {
  text: string;
  displayMode?: boolean;
  className?: string;
}

interface TextSegment {
  type: 'text' | 'inline_math' | 'display_math';
  content: string;
}

function cleanRawText(input: string): string {
  if (!input) return '';
  return input
    .replace(/\s*\[cite:\s*[^\]]+\]/gi, '')
    .replace(/\s*\[citation:[^\]]+\]/gi, '')
    .replace(/\s*\[span_\d+\]\((?:start_span|end_span)\)/gi, '')
    .replace(/\s*\[span_[^\]]*\]\([^\)]*\)/gi, '');
}

function parseLatexSegments(rawInput: string): TextSegment[] {
  const input = cleanRawText(rawInput);
  const segments: TextSegment[] = [];
  const regex = /(\$\$[\s\S]*?\$\$|\$[^$\n]+?\$)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: 'text',
        content: input.slice(lastIndex, match.index),
      });
    }

    const raw = match[0];
    if (raw.startsWith('$$') && raw.endsWith('$$')) {
      segments.push({
        type: 'display_math',
        content: raw.slice(2, -2),
      });
    } else {
      segments.push({
        type: 'inline_math',
        content: raw.slice(1, -1),
      });
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    segments.push({
      type: 'text',
      content: input.slice(lastIndex),
    });
  }

  return segments;
}

function renderKatexHtml(latex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(latex, {
      displayMode,
      throwOnError: false,
      trust: true,
      strict: false,
      output: 'htmlAndMathml',
    });
  } catch {
    return latex
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }
}

function KaTeXMarkup({
  latex,
  displayMode,
}: {
  latex: string;
  displayMode: boolean;
}) {
  const html = useMemo(() => renderKatexHtml(latex, displayMode), [latex, displayMode]);

  return (
    <span
      className={displayMode ? 'block overflow-x-auto' : 'inline'}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/**
 * Renders plain text with **bold** markers AND inline/display KaTeX math ($...$ / $$...$$).
 * Handles math inside bold (e.g. **$x = 12$**) and bold text next to math cleanly.
 */
function renderPlainWithBold(plain: string, keyPrefix: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const boldRegex = /\*\*([\s\S]+?)\*\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = boldRegex.exec(plain)) !== null) {
    if (match.index > lastIndex) {
      parts.push(
        <span key={`${keyPrefix}-t-${idx++}`}>{plain.slice(lastIndex, match.index)}</span>
      );
    }
    const inner = match[1];
    if (inner.includes('$')) {
      parts.push(
        <strong key={`${keyPrefix}-b-${idx++}`} className="font-extrabold text-[var(--text-primary)]">
          {parseLatexSegments(inner).map((seg, sIdx) =>
            seg.type === 'text' ? (
              <span key={sIdx}>{seg.content}</span>
            ) : (
              <KaTeXMarkup
                key={sIdx}
                latex={seg.content}
                displayMode={seg.type === 'display_math'}
              />
            )
          )}
        </strong>
      );
    } else {
      parts.push(
        <strong key={`${keyPrefix}-b-${idx++}`} className="font-extrabold text-[var(--text-primary)]">
          {inner}
        </strong>
      );
    }
    lastIndex = boldRegex.lastIndex;
  }

  if (lastIndex < plain.length) {
    parts.push(<span key={`${keyPrefix}-t-${idx++}`}>{plain.slice(lastIndex)}</span>);
  }
  return parts;
}

/** Splits on **bold** spans first so **$x = 5$** works, while leaving math-internal stars alone */
function renderRichText(rawInput: string): React.ReactNode[] {
  const cleaned = cleanRawText(rawInput);
  // First tokenize display/inline math vs text, then join consecutive non-math segments
  // while supporting **...** spanning across inline math like **Ratio = $3:1$**.
  const boldOuterRegex = /\*\*((?:(?!\*\*)[\s\S])+?)\*\*/g;
  const out: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  const renderMathAndText = (chunk: string, prefix: string) =>
    parseLatexSegments(chunk).map((seg, sIdx) => {
      if (seg.type === 'text') {
        return <span key={`${prefix}-s-${sIdx}`}>{seg.content}</span>;
      }
      return (
        <KaTeXMarkup
          key={`${prefix}-m-${sIdx}`}
          latex={seg.content}
          displayMode={seg.type === 'display_math'}
        />
      );
    });

  // Protect math blocks from being falsely matched as **bold** if a LaTeX expression ever has **
  while ((match = boldOuterRegex.exec(cleaned)) !== null) {
    const before = cleaned.slice(lastIndex, match.index);
    const openDollars = (before.match(/(?<!\\)\$/g) || []).length;
    if (openDollars % 2 === 1) {
      continue;
    }
    if (before) {
      out.push(...renderMathAndText(before, `pre-${keyIdx++}`));
    }
    out.push(
      <strong key={`bold-${keyIdx++}`} className="font-extrabold text-[var(--text-primary)]">
        {renderMathAndText(match[1], `bi-${keyIdx}`)}
      </strong>
    );
    lastIndex = boldOuterRegex.lastIndex;
  }

  if (lastIndex < cleaned.length) {
    const tail = cleaned.slice(lastIndex);
    if (tail.includes('**')) {
      out.push(
        ...parseLatexSegments(tail).map((seg, sIdx) =>
          seg.type === 'text' ? (
            <React.Fragment key={`tl-${sIdx}`}>
              {renderPlainWithBold(seg.content, `tlb-${sIdx}`)}
            </React.Fragment>
          ) : (
            <KaTeXMarkup
              key={`tlm-${sIdx}`}
              latex={seg.content}
              displayMode={seg.type === 'display_math'}
            />
          )
        )
      );
    } else {
      out.push(...renderMathAndText(tail, `tail-${keyIdx++}`));
    }
  }

  return out;
}

export default function MathText({
  text,
  displayMode = false,
  className = '',
}: MathTextProps) {
  const nodes = useMemo(() => (text && !displayMode ? renderRichText(text) : null), [text, displayMode]);

  if (!text) return null;

  if (displayMode) {
    const cleaned = cleanRawText(text).replace(/^\$\$|\$\$$/g, '').trim();
    return (
      <div className={`math-display ${className}`}>
        <KaTeXMarkup latex={cleaned} displayMode />
      </div>
    );
  }

  return <span className={`math-inline ${className}`}>{nodes}</span>;
}
