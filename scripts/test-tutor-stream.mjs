import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const compile = path => ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const code = compile('../src/lib/alawi-ai.ts');
const load = () => import(`data:text/javascript;base64,${Buffer.from(`${code}\n// ${Math.random()}`).toString('base64')}`);
const frame = value => `data: ${JSON.stringify(value)}\r\n\r\n`;
const delta = (content, finish_reason = null) => ({ choices: [{ delta: { content }, finish_reason }] });
const models = () => Response.json({ data: [
  { id: 'nvidia/nemotron-3.5-lightning:free', pricing: { prompt: '0', completion: '0' } },
  { id: 'google/gemma-4-26b-a4b-it:free', pricing: { prompt: '0', completion: '0' } },
  { id: 'fee/model:free', pricing: { prompt: '0', completion: '0', request: '1' } },
  { id: 'coding/model-code:free', pricing: { prompt: '0', completion: '0' } },
] });
function streamed(text, signal, hang = false) {
  let abortHandler;
  const bytes = new TextEncoder().encode(text);
  return new Response(new ReadableStream({
    start(controller) {
      for (let offset = 0; offset < bytes.length; offset += 7) controller.enqueue(bytes.slice(offset, offset + 7));
      if (hang) {
        abortHandler = () => controller.error(new Error('Aborted'));
        signal.addEventListener('abort', abortHandler, { once: true });
        if (signal.aborted) abortHandler();
      } else controller.close();
    },
    cancel() { if (abortHandler) signal.removeEventListener('abort', abortHandler); },
  }), { headers: { 'content-type': 'text/event-stream' } });
}
const collect = async generator => { const result = []; for await (const event of generator) result.push(event); return result; };
const limits = { firstTokenMs: 35, idleMs: 35, attemptMs: 300, totalMs: 1000 };
const originalFetch = globalThis.fetch;
try {
  let calls = [];
  globalThis.fetch = async (url, options) => {
    if (url.endsWith('/models')) return models();
    const body = JSON.parse(options.body); calls.push(body);
    if (calls.length === 1) return new Response('', { status: 429, headers: { 'retry-after': '60' } });
    return streamed(': PROCESSING\r\n\r\n' + frame(delta('مرحبا ')) + frame(delta('**step one**', 'stop')) + 'data: [DONE]\r\n\r\n', options.signal);
  };
  const api = await load();
  const events = await collect(api.streamTutor('test-key', [], undefined, limits));
  assert.equal(events.filter(e => e.type === 'delta').map(e => e.text).join(''), 'مرحبا **step one**');
  assert.equal(events.at(-1).type, 'done');
  assert.equal(calls[1].model, 'google/gemma-4-26b-a4b-it:free');
  assert(calls.every(c => c.stream && c.reasoning.enabled === false && c.provider.sort === 'latency' && c.provider.max_price.request === 0));
  calls = [];
  await api.askTutor('test-key', []);
  assert.equal(calls[0].model, 'google/gemma-4-26b-a4b-it:free', 'Cooling models must be skipped on subsequent requests');
  assert(!(await api.freeTutorModels()).some(id => id === 'fee/model:free' || id === 'coding/model-code:free'));

  for (const kind of ['startup', 'stall', 'mid-error', 'truncated', 'forbidden', 'empty', 'removed']) {
    calls = [];
    globalThis.fetch = async (url, options) => {
      if (url.endsWith('/models')) return models();
      calls.push(JSON.parse(options.body));
      if (calls.length === 1) {
        if (kind === 'startup') return streamed(': still waiting\n\n' + frame({ choices: [{ delta: { reasoning: 'hidden thinking' } }] }), options.signal, true);
        if (kind === 'stall') return streamed(frame(delta('Discarded partial')), options.signal, true);
        if (kind === 'mid-error') return streamed(frame(delta('Discarded partial')) + frame({ error: { code: 503 } }), options.signal);
        if (kind === 'truncated') return streamed(frame(delta('Discarded partial')), options.signal);
        if (kind === 'forbidden') return new Response('', { status: 403 });
        if (kind === 'removed') return new Response('', { status: 404 });
        if (kind === 'empty') return streamed(frame(delta('   ', 'stop')), options.signal);
      }
      return streamed(frame(delta('Replacement answer', 'stop')), options.signal);
    };
    const result = await collect((await load()).streamTutor('test-key', [], undefined, limits));
    assert.equal(calls.length, 2, `${kind} must immediately try the next model`);
    const reset = result.findIndex(e => e.type === 'reset');
    const text = result.slice(reset >= 0 ? reset + 1 : 0).filter(e => e.type === 'delta').map(e => e.text).join('');
    assert.equal(text, 'Replacement answer', `${kind} must not mix partial answers`);
    assert.equal(result.at(-1).type, 'done');
  }

  calls = [];
  globalThis.fetch = async (url, options) => { if (url.endsWith('/models')) return models(); calls.push(JSON.parse(options.body)); return new Response('', { status: 401 }); };
  await assert.rejects(collect((await load()).streamTutor('bad-key', [], undefined, limits)), /AUTH/);
  assert.equal(calls.length, 1, 'Invalid credentials should not fan out across models');
  calls = [];
  const abort = new AbortController(); abort.abort();
  await assert.rejects(collect((await load()).streamTutor('test-key', [], abort.signal, limits)), /cancelled/);
  assert.equal(calls.length, 0);

  calls = [];
  globalThis.fetch = async (url, options) => {
    if (url.endsWith('/models')) return models();
    calls.push(JSON.parse(options.body));
    return streamed(frame(delta('Visible partial')), options.signal, true);
  };
  const stop = new AbortController();
  const running = (await load()).streamTutor('test-key', [], stop.signal, limits);
  assert.equal((await running.next()).value.type, 'delta');
  stop.abort();
  await assert.rejects(running.next(), /cancelled/);
  assert.equal(calls.length, 1, 'Stopping an active reply must not launch a fallback');

  globalThis.fetch = async (url, options) => url.endsWith('/models') ? models() : streamed(': waiting\n\n', options.signal, true);
  const started = Date.now();
  await assert.rejects(collect((await load()).streamTutor('test-key', [], undefined, { firstTokenMs: 300, idleMs: 300, attemptMs: 300, totalMs: 30 })), /UNAVAILABLE/);
  assert(Date.now() - started < 250, 'The overall budget must bound a hung provider');

  const clientCode = compile('../src/lib/tutor-stream.ts');
  const { readTutorEvents } = await import(`data:text/javascript;base64,${Buffer.from(clientCode).toString('base64')}`);
  const payload = new TextEncoder().encode(JSON.stringify({ type: 'delta', text: 'مرحبا 🌊' }) + '\n' + JSON.stringify({ type: 'reset' }) + '\n' + JSON.stringify({ type: 'done' }) + '\n');
  const response = new Response(new ReadableStream({ start(c) { for (let i = 0; i < payload.length; i += 3) c.enqueue(payload.slice(i, i + 3)); c.close(); } }));
  assert.deepEqual(await collect(readTutorEvents(response)), [{ type: 'delta', text: 'مرحبا 🌊' }, { type: 'reset' }, { type: 'done' }]);
  console.log('Streaming checks passed: incremental Unicode, fragmented SSE/JSON, provider selection, zero-price gates, cooldowns, startup/idle timeouts, mid-stream errors, partial reset, removed models, empty output, 403 fallback, authentication, cancellation.');
} finally { globalThis.fetch = originalFetch; }
