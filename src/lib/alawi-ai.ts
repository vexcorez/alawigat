import type { TutorEvent } from './tutor-stream';
export interface TutorMessage { role: 'user' | 'assistant'; content: string }

interface CatalogModel {
  id: string;
  pricing: { prompt: string; completion: string; request?: string };
  architecture?: { output_modalities?: string[] };
  reasoning?: { mandatory?: boolean };
}

// General-purpose models, with fast Nemotron first and a different provider next.
const PREFERRED = [
  'nvidia/nemotron-3.5-lightning:free',
  'nvidia/nemotron-3.5-super-vl:free',
  'recursive/flint-v1.1:free',
  'z-ai/glm-5.3:free',
  'google/gemma-4-26b-a4b-it:free',
  'google/gemma-4-31b-it:free',
  'nvidia/nemotron-3-ultra-550b-a55b:free',
];
const LIMITS = { firstTokenMs: 10000, idleMs: 12000, attemptMs: 28000, totalMs: 55000 };
interface ModelHealth { retryAt: number; firstTokenMs?: number }
const health = new Map<string, ModelHealth>();
let catalogCache: { expires: number; models: string[] } | undefined;
let catalogRequest: Promise<string[]> | undefined;

export async function freeTutorModels(): Promise<string[]> {
  if (catalogCache && catalogCache.expires > Date.now()) return catalogCache.models;
  if (catalogRequest) return catalogRequest;
  catalogRequest = (async () => {
    try {
      const response = await fetch('https://openrouter.ai/api/v1/models', { signal: AbortSignal.timeout(1500), cache: 'no-store' });
      if (!response.ok) throw new Error('Catalog unavailable');
      const { data } = await response.json() as { data: CatalogModel[] };
      const free = data.filter(m => m.id.endsWith(':free') && Number(m.pricing.prompt) === 0 && Number(m.pricing.completion) === 0 && Number(m.pricing.request ?? 0) === 0 && !/safety|guard|embed|coder|\bcode\b/i.test(m.id) && (!m.architecture?.output_modalities || m.architecture.output_modalities.includes('text')));
      const rank = (m: CatalogModel) => (PREFERRED.includes(m.id) ? PREFERRED.indexOf(m.id) : PREFERRED.length) + (m.reasoning?.mandatory ? 20 : 0);
      free.sort((a, b) => rank(a) - rank(b) || a.id.localeCompare(b.id));
      const models = [...free.map(m => m.id), 'openrouter/free'];
      catalogCache = { expires: Date.now() + 60_000, models };
      return models;
    } catch {
      // Known :free IDs still have the zero-price provider constraint. A stale
      // catalog or removed model can never silently become a paid request.
      return catalogCache?.models ?? [...PREFERRED.slice(0, 4), 'openrouter/free'];
    }
  })();
  try { return await catalogRequest; } finally { catalogRequest = undefined; }
}

async function* openRouterEvents(response: Response): AsyncGenerator<Record<string, unknown>> {
  if (!response.body) throw new Error('EMPTY');
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
      buffer = buffer.replace(/\r\n/g, '\n');
      if (buffer.length > 1_000_000) throw new Error('Invalid stream');
      let boundary;
      while ((boundary = buffer.indexOf('\n\n')) !== -1) {
        const frame = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);
        const data = frame.split('\n').filter(line => line.startsWith('data:')).map(line => line.slice(5).trimStart()).join('\n');
        if (!data) continue; // Ignore provider keep-alive comments.
        if (data === '[DONE]') { yield { done: true }; return; }
        yield JSON.parse(data);
      }
      if (done) break;
    }
    if (buffer.trim()) throw new Error('Truncated stream');
  } finally { await reader.cancel().catch(() => {}); reader.releaseLock(); }
}

export async function* streamTutor(key: string, messages: Array<{ role: string; content: string }>, signal?: AbortSignal, limits = LIMITS): AsyncGenerator<TutorEvent> {
  if (signal?.aborted) throw new Error('Request cancelled');
  const deadline = AbortSignal.timeout(limits.totalMs);
  const candidates = await freeTutorModels();
  const score = (id: string) => candidates.indexOf(id) + (health.get(id)?.firstTokenMs ?? 1000) / 1500;
  const models = candidates.filter(id => (health.get(id)?.retryAt ?? 0) <= Date.now());
  // Preserve a quality-aware order, adjusted by observed startup latency in this
  // worker. The random free router remains the last resort.
  models.sort((a, b) => a === 'openrouter/free' ? 1 : b === 'openrouter/free' ? -1 : score(a) - score(b));
  for (const model of models) {
    if (signal?.aborted) throw new Error('Request cancelled');
    if (deadline.aborted) break;
    const abort = new AbortController();
    const combined = AbortSignal.any([abort.signal, deadline, ...(signal ? [signal] : [])]);
    const started = Date.now();
    let receivedText = false;
    let completed = false;
    let retryMs = 60_000;
    let firstMs = 0;
    let idleTimer: ReturnType<typeof setTimeout> | undefined;
    const startupTimer = setTimeout(() => abort.abort(), limits.firstTokenMs);
    const attemptTimer = setTimeout(() => abort.abort(), limits.attemptMs);
    const onText = () => {
      if (!receivedText) { firstMs = Date.now() - started; receivedText = true; clearTimeout(startupTimer); }
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => abort.abort(), limits.idleMs);
    };
    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST', signal: combined,
        headers: {
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://alawigat.com',
          'X-Title': 'AlawiGAT',
        },
        body: JSON.stringify({
          model,
          messages,
          stream: true,
          max_tokens: 1200,
          temperature: 0.3,
          reasoning: { enabled: false, exclude: true },
          provider: { sort: 'latency', max_price: { prompt: 0, completion: 0, request: 0 } },
        }),
      });
      if (response.status === 401) { await response.body?.cancel(); throw new Error('AUTH'); }
      if (!response.ok) {
        const retryAfter = Number(response.headers.get('retry-after'));
        if (retryAfter > 0) retryMs = Math.min(300_000, Math.max(60_000, retryAfter * 1000));
        if ((response.status === 404 || response.status === 410) && catalogCache) catalogCache.expires = 0;
        await response.body?.cancel();
        throw new Error('MODEL_UNAVAILABLE');
      }
      if (!response.headers.get('content-type')?.includes('text/event-stream')) {
        // Some providers return a complete JSON reply despite stream:true.
        const result = await response.json();
        const answer = result.choices?.[0]?.message?.content;
        if (result.error?.code === 401) throw new Error('AUTH');
        if (['error', 'content_filter'].includes(result.choices?.[0]?.finish_reason)) throw new Error('PROVIDER_ERROR');
        if (result.error || typeof answer !== 'string' || !answer.trim()) throw new Error('EMPTY');
        onText(); yield { type: 'delta', text: answer }; completed = true;
      } else {
        for await (const chunk of openRouterEvents(response)) {
          if (combined.aborted) throw new Error('Request interrupted');
          if (chunk.error) throw new Error((chunk.error as { code?: number }).code === 401 ? 'AUTH' : 'PROVIDER_ERROR');
          const choice = (chunk.choices as Array<{ delta?: { content?: string }; finish_reason?: string }> | undefined)?.[0];
          if (choice?.finish_reason === 'error' || choice?.finish_reason === 'content_filter') throw new Error('PROVIDER_ERROR');
          const content = choice?.delta?.content;
          if (typeof content === 'string' && content.length && (receivedText || content.trim())) { onText(); yield { type: 'delta', text: content }; }
          if (chunk.done || choice?.finish_reason === 'stop' || (choice?.finish_reason === 'length' && receivedText)) { completed = true; break; }
        }
      }
      if (!receivedText || !completed) throw new Error('INCOMPLETE');
      health.set(model, { retryAt: 0, firstTokenMs: firstMs });
      yield { type: 'done', model }; return;
    } catch (error) {
      if (signal?.aborted) throw new Error('Request cancelled');
      if (error instanceof Error && error.message === 'AUTH') throw error;
      health.set(model, { retryAt: Date.now() + retryMs, firstTokenMs: health.get(model)?.firstTokenMs });
      // Never combine a failed model's partial reasoning with another answer.
      if (receivedText) yield { type: 'reset' };
    } finally {
      clearTimeout(startupTimer); clearTimeout(attemptTimer); clearTimeout(idleTimer); abort.abort();
    }
  }
  throw new Error('UNAVAILABLE');
}

// Keep JSON callers compatible while the practice panel consumes live deltas.
export async function askTutor(key: string, messages: Array<{ role: string; content: string }>, signal?: AbortSignal): Promise<string> {
  let answer = '';
  for await (const event of streamTutor(key, messages, signal)) {
    if (event.type === 'delta') answer += event.text;
    if (event.type === 'reset') answer = '';
  }
  return answer.trim();
}
