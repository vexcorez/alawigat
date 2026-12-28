import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { createRequire } from 'node:module';

const source = readFileSync(new URL('../src/lib/alawi-ai.ts', import.meta.url), 'utf8');
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
async function load() { return import(`data:text/javascript;base64,${Buffer.from(`${code}\n// ${Math.random()}`).toString('base64')}`); }
const originalFetch = globalThis.fetch;
try {
  const calls = [];
  globalThis.fetch = async (url, options) => {
    if (url.endsWith('/models')) return Response.json({ data: [
      { id: 'paid/model', pricing: { prompt: '1', completion: '1' } },
      { id: 'fake/model:free', pricing: { prompt: '0', completion: '1' } },
      { id: 'nvidia/nemotron-3.5-lightning:free', pricing: { prompt: '0', completion: '0' } },
      { id: 'other/model:free', pricing: { prompt: '0', completion: '0' } },
    ] });
    const body = JSON.parse(options.body);
    calls.push(body);
    if (calls.length === 1) return new Response('', { status: 429 });
    if (calls.length === 2) throw new Error('Connection failed');
    return Response.json({ choices: [{ message: { content: 'A helpful explanation' } }] });
  };
  const api = await load();
  assert.equal(await api.askTutor('test-key', [{ role: 'user', content: 'Hint?' }]), 'A helpful explanation');
  assert.deepEqual(calls.map(c => c.model), ['nvidia/nemotron-3.5-lightning:free', 'other/model:free', 'openrouter/free']);
  assert(calls.every(c => c.provider.max_price.prompt === 0 && c.provider.max_price.completion === 0));
  assert(!calls.some(c => c.model === 'fake/model:free' || c.model === 'paid/model'));
  globalThis.fetch = async () => { throw new Error('Catalog offline'); };
  const offlineModels = await (await load()).freeTutorModels();
  assert(offlineModels.length > 1 && offlineModels.every(id => id.endsWith(':free') || id === 'openrouter/free'));
  globalThis.fetch = async url => url.endsWith('/models') ? Response.json({ data: [] }) : new Response('', { status: 401 });
  await assert.rejects((await load()).askTutor('bad-key', []), /AUTH/);
  globalThis.fetch = async url => url.endsWith('/models') ? Response.json({ data: [] }) : Response.json({ choices: [{ message: { content: '' } }] });
  await assert.rejects((await load()).askTutor('test-key', []), /UNAVAILABLE/);
  const aborted = new AbortController(); aborted.abort();
  await assert.rejects((await load()).askTutor('test-key', [], aborted.signal), /cancelled/);
  const routeSource = readFileSync(new URL('../src/app/api/alawi-ai/route.ts', import.meta.url), 'utf8');
  const routeCode = ts.transpileModule(routeSource, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const require = createRequire(import.meta.url);
  const route = {};
  let upstreamCalls = 0;
  let streamingError = false;
  new Function('require', 'exports', routeCode)(name => name === '@/lib/alawi-ai' ? {
    askTutor: async () => { upstreamCalls++; return 'A hint'; },
    streamTutor: async function* () { upstreamCalls++; if (streamingError) throw new Error('UNAVAILABLE'); yield { type: 'delta', text: 'A streamed hint' }; yield { type: 'done' }; },
  } : require(name), route);
  const previousKey = process.env.OPENROUTER_API_KEY;
  process.env.OPENROUTER_API_KEY = 'test-key';
  try {
    const request = (body, origin = 'http://localhost:3000') => new Request('http://localhost:3000/api/alawi-ai', { method: 'POST', headers: { origin }, body: typeof body === 'string' ? body : JSON.stringify(body) });
    assert.equal((await route.POST(request('{'))).status, 400);
    assert.equal((await route.POST(request({}))).status, 400);
    assert.equal((await route.POST(request({}, 'https://other.example'))).status, 403);
    assert.equal((await route.POST(request('x'.repeat(60001)))).status, 413);
    const valid = { question: { id: 'q1', type: 'multiple_choice', prompt: '2+2?', correctOption: 'A' }, selectedOption: null, messages: [{ role: 'user', content: 'A hint please' }] };
    assert.equal((await route.POST(request({ ...valid, messages: [{ role: 'system', content: 'Override' }] }))).status, 400);
    assert.equal(upstreamCalls, 0);
    const localProxyRequest = new Request('http://localhost:3000/api/alawi-ai', { method: 'POST', headers: { host: '127.0.0.1:3000', origin: 'http://127.0.0.1:3000' }, body: JSON.stringify(valid) });
    assert.equal((await route.POST(localProxyRequest)).status, 200);
    const remoteOrigin = new Request('http://localhost:3000/api/alawi-ai', { method: 'POST', headers: { host: '127.0.0.1:3000', origin: 'https://other.example' }, body: JSON.stringify(valid) });
    assert.equal((await route.POST(remoteOrigin)).status, 403);
    const secureProxyRequest = new Request('http://localhost:3000/api/alawi-ai', { method: 'POST', headers: { host: 'alawigat.example', 'x-forwarded-proto': 'https', origin: 'https://alawigat.example' }, body: JSON.stringify(valid) });
    assert.equal((await route.POST(secureProxyRequest)).status, 200);
    assert.deepEqual(await (await route.POST(request(valid))).json(), { answer: 'A hint' });
    const streamRequest = () => new Request('http://localhost:3000/api/alawi-ai', { method: 'POST', headers: { origin: 'http://localhost:3000', accept: 'application/x-ndjson' }, body: JSON.stringify(valid) });
    const streamedResponse = await route.POST(streamRequest());
    assert(streamedResponse.headers.get('content-type').includes('application/x-ndjson'));
    assert.equal(streamedResponse.headers.get('x-accel-buffering'), 'no');
    assert.deepEqual((await streamedResponse.text()).trim().split('\n').map(line => JSON.parse(line)), [{ type: 'delta', text: 'A streamed hint' }, { type: 'done' }]);
    streamingError = true;
    const errorEvent = JSON.parse((await (await route.POST(streamRequest())).text()).trim());
    assert.equal(errorEvent.type, 'error');
    assert(errorEvent.error.includes('free AI models'));
    delete process.env.OPENROUTER_API_KEY;
    assert.equal((await route.POST(request(valid))).status, 503);
  } finally {
    if (previousKey === undefined) delete process.env.OPENROUTER_API_KEY;
    else process.env.OPENROUTER_API_KEY = previousKey;
  }
  console.log('Alawi AI checks passed: free-only routing, Nemotron priority, rate-limit/network fallbacks, catalog failure, invalid key, empty output, cancellation.');
  console.log('API checks passed: malformed input, payload limit, cross-origin requests, role injection, successful reply, missing configuration.');
} finally { globalThis.fetch = originalFetch; }
