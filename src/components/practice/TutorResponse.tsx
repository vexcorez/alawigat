'use client';

import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import styles from './AlawiAI.module.css';

export function normalizeTutorMath(text: string) {
  // Models commonly return either TeX delimiters or Markdown math delimiters.
  return text
    .replace(/\\\[([\s\S]*?)\\\]/g, (_, math: string) => `\n\n$$\n${math.trim()}\n$$\n\n`)
    .replace(/\\\(([\s\S]*?)\\\)/g, (_, math: string) => `$${math.trim()}$`);
}

export default function TutorResponse({ text, animate = false }: { text: string; animate?: boolean }) {
  return <div className={`${styles.prose} ${animate ? styles.reveal : ''}`}>
    <Markdown
      remarkPlugins={[remarkGfm, remarkMath]}
      rehypePlugins={[[rehypeKatex, { trust: false, strict: false, maxExpand: 200, maxSize: 20 }]]}
      skipHtml
      components={{
        a: ({ children }) => <span>{children}</span>,
        img: () => null,
      }}
    >{normalizeTutorMath(text)}</Markdown>
  </div>;
}
