import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const storage = new Map();
globalThis.window = {};
globalThis.localStorage = { get length() { return storage.size; }, key: index => [...storage.keys()][index] ?? null, getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key) };
let user = 'student-a';
let fail = false;
let duringRequest;
const deliveries = [];
const client = {
  auth: { getSession: async () => ({ data: { session: user ? { user: { id: user } } : null } }) },
  rpc: async (_name, payload) => {
    if (duringRequest) { const callback = duringRequest; duringRequest = undefined; callback(); }
    if (fail) return { error: new Error('Offline') };
    deliveries.push(payload);
    return { error: null };
  },
};
const source = readFileSync(new URL('../src/lib/learning-activity.ts', import.meta.url), 'utf8');
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const activity = {};
new Function('require', 'exports', code)(() => ({ getSupabaseBrowserClient: () => client }), activity);
const answer = { id: 'answer-1', type: 'practice', questionId: 'q1', selectedOption: 'A', isCorrect: true, seconds: 10, createdAt: new Date().toISOString() };
const originalWarn = console.warn;
try {
  console.warn = () => {};
  fail = true;
  await activity.queueLearningEvent(answer);
  assert.equal(storage.size, 1, 'Offline answer remains durable');
  fail = false;
  await activity.flushLearningActivity();
  assert.equal(deliveries[0].events[0].id, 'answer-1');
  assert.equal(deliveries[0].expected_user_id, 'student-a');
  assert.equal(storage.size, 0);

  activity.enqueueActivity('student-a', { id: 'time', type: 'site_time', seconds: 10 });
  duringRequest = () => activity.enqueueActivity('student-a', { id: 'time', type: 'site_time', seconds: 20 });
  await activity.flushLearningActivity();
  assert.equal(JSON.parse([...storage.values()][0]).event.seconds, 20, 'In-flight sync cannot discard newer heartbeat');
  await activity.flushLearningActivity();
  activity.enqueueActivity('student-a', answer);
  user = 'student-b';
  const before = deliveries.length;
  await activity.flushLearningActivity();
  assert.equal(deliveries.length, before, 'Another account cannot send pending answers');
  user = null;
  await activity.queueLearningEvent({ ...answer, id: 'guest-answer' });
  assert.equal(storage.size, 1, 'Guest answer stays out of authenticated telemetry');
  user = 'student-a';
  await activity.flushLearningActivity();

  assert.equal(activity.foregroundDelta(5000, true), 5);
  assert.equal(activity.foregroundDelta(300000, false), 0);
  assert.equal(activity.foregroundDelta(300000, true), 5, 'Sleep/suspension is not counted as study time');
  assert.equal(activity.formatSiteTime(3660), '1h 1m');
  assert.equal(activity.formatSiteTime(59), '59s');
  console.log('Activity checks passed: offline persistence, retry ownership, guest isolation, in-flight heartbeats, background/sleep handling, time formatting.');
} finally { console.warn = originalWarn; }
