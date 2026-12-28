import { getSupabaseBrowserClient } from '@/lib/supabase/client';

export interface ActivityAnswer {
  id: string; questionId: string; selectedOption: string; isCorrect: boolean;
  seconds: number; createdAt: string;
}
export type LearningEvent =
  | (ActivityAnswer & { type: 'practice' })
  | { id: string; type: 'mock_exam'; examId: string; totalQuestions: number; correctCount: number; seconds: number; createdAt: string; sections: Array<{ name: string; correct: number; total: number }>; answers: ActivityAnswer[] }
  | { id: string; type: 'site_time'; seconds: number };
interface PendingEvent { owner: string; event: LearningEvent }
const KEY = 'alawigat_pending_activity_v1';
let sending = false;
const memoryQueue = new Map<string, PendingEvent>();
const eventKey = (owner: string, id: string) => `${KEY}:${owner}:${id}`;

function readQueue(): PendingEvent[] {
  const queue = new Map(memoryQueue);
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith(`${KEY}:`)) continue;
      const value = localStorage.getItem(key);
      if (value) queue.set(key, JSON.parse(value));
    }
  } catch { /* Keep the in-memory fallback. */ }
  return [...queue.values()];
}

export function enqueueActivity(owner: string, event: LearningEvent) {
  const key = eventKey(owner, event.id);
  const item = { owner, event };
  memoryQueue.set(key, item);
  // Separate keys keep another tab's pending answers from being overwritten.
  try { localStorage.setItem(key, JSON.stringify(item)); } catch { /* Retry from memory. */ }
}

export async function queueLearningEvent(event: LearningEvent) {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return;
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user) return; // Guest activity must not become another user's history.
  enqueueActivity(session.user.id, event);
  await flushLearningActivity();
}

export function clearPendingActivity(owner: string) {
  for (const item of readQueue().filter(item => item.owner === owner)) {
    const key = eventKey(item.owner, item.event.id);
    memoryQueue.delete(key);
    try { localStorage.removeItem(key); } catch { /* Storage may be unavailable. */ }
  }
}

export async function flushLearningActivity() {
  if (sending || typeof window === 'undefined') return;
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return;
  sending = true;
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    const batch = readQueue().filter(item => item.owner === session.user.id).slice(0, 50);
    if (!batch.length) return;
    const { error } = await supabase.rpc('record_learning_activity', { events: batch.map(item => item.event), expected_user_id: session.user.id });
    if (error) throw error;
    // Do not remove a newer cumulative heartbeat queued during this request.
    const acknowledged = new Set(batch.map(item => JSON.stringify(item)));
    for (const item of readQueue()) {
      if (!acknowledged.has(JSON.stringify(item))) continue;
      const key = eventKey(item.owner, item.event.id);
      memoryQueue.delete(key);
      try { localStorage.removeItem(key); } catch { /* Duplicate delivery is safe. */ }
    }
  } catch (error) {
    console.warn('[Activity] Cloud sync deferred; saved for retry.', error);
  } finally { sending = false; }
}

export function foregroundDelta(milliseconds: number, active: boolean) {
  // Limit suspension/sleep gaps; background tabs are never credited.
  return active ? Math.max(0, Math.min(milliseconds, 5000)) / 1000 : 0;
}

export function formatSiteTime(seconds: number) {
  const minutes = Math.floor(Math.max(0, seconds) / 60);
  if (minutes >= 60) return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  return minutes > 0 ? `${minutes}m` : `${Math.floor(Math.max(0, seconds))}s`;
}
