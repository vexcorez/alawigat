import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const source = readFileSync(new URL('../src/components/practice/TutorResponse.tsx', import.meta.url), 'utf8');
let code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
// Substitute CSS modules only; exercise the actual React/Markdown/math renderer.
code = code.replace(/import ['"]katex\/dist\/katex.min.css['"];?/, '')
  .replace(/import styles from ['"].*?\.module\.css['"];?/, 'const styles = { prose: "prose", reveal: "reveal" };')
  .replace(/from ['"]([^'"]+)['"]/g, (_, specifier) => `from ${JSON.stringify(import.meta.resolve(specifier))}`);
const { default: TutorResponse, normalizeTutorMath } = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
const example = String.raw`Your answer is too small. Let’s work through it.

**Key idea:** A 10% increase multiplies the balance by \(1.10\).

### Step 1 — Work backward

\[
\text{Year 2 balance} = \frac{12{,}100}{1.10} = 11{,}000
\]

1. Divide by the growth factor.
2. Repeat for the previous year.

- Check the units.
- Verify your answer.

<img src=x onerror="alert(1)">
`;
const html = renderToStaticMarkup(createElement(TutorResponse, { text: example, animate: true }));
assert(html.includes('<strong>Key idea:</strong>'));
assert(html.includes('<h3>Step 1'));
assert(html.includes('<ol>') && html.includes('<ul>'));
assert(html.includes('katex-display'));
assert(html.includes('class="katex"'));
assert(!html.includes('**Key idea:**'));
assert(!html.includes('<img') && !html.includes('onerror'));
assert(html.includes('prose reveal'));
assert.equal(normalizeTutorMath(String.raw`Keep $x$ and $$x^2$$`), 'Keep $x$ and $$x^2$$');
assert(!renderToStaticMarkup(createElement(TutorResponse, { text: '**Ready**' })).includes('prose reveal'));
console.log('Tutor formatting checks passed: screenshot-style TeX, inline/display math, bold, headings, lists, HTML safety, reveal class, existing math delimiters.');
