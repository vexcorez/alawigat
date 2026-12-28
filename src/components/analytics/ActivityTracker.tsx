'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { enqueueActivity, flushLearningActivity, foregroundDelta } from '@/lib/learning-activity';

const STUDY_PREFIXES = [
  '/dashboard',
  '/practice',
  '/foundation',
  '/arena',
  '/analytics',
  '/vault',
];

function isStudyRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  return STUDY_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export default function ActivityTracker() {
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    let owner: string | undefined;
    let sessionId = crypto.randomUUID();
    let seconds = 0;
    let last = performance.now();
    let wasActive =
      document.visibilityState === 'visible' &&
      document.hasFocus() &&
      isStudyRoute(pathnameRef.current);
    let disposed = false;

    const active = () =>
      document.visibilityState === 'visible' &&
      document.hasFocus() &&
      isStudyRoute(pathnameRef.current);

    const sample = () => {
      const now = performance.now();
      seconds += foregroundDelta(now - last, Boolean(owner) && wasActive);
      last = now;
      wasActive = active();
      if (owner && seconds >= 1) {
        enqueueActivity(owner, {
          id: sessionId,
          type: 'site_time',
          seconds: Math.min(86400, Math.floor(seconds)),
        });
      }
    };

    const sync = () => {
      sample();
      void flushLearningActivity();
    };

    const reset = () => {
      sessionId = crypto.randomUUID();
      seconds = 0;
      last = performance.now();
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (disposed) return;
      const next = session?.user.id;
      if (owner !== next) {
        sample();
        owner = next;
        sessionId = crypto.randomUUID();
        seconds = 0;
        last = performance.now();
      }
      window.setTimeout(() => {
        if (!disposed) void flushLearningActivity();
      }, 0);
    });

    const timer = window.setInterval(sync, 30000);
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('focus', sync);
    window.addEventListener('blur', sync);
    window.addEventListener('pagehide', sync);
    window.addEventListener('online', sync);
    window.addEventListener('alawigat:activity-reset', reset);

    return () => {
      sample();
      disposed = true;
      subscription.unsubscribe();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('focus', sync);
      window.removeEventListener('blur', sync);
      window.removeEventListener('pagehide', sync);
      window.removeEventListener('online', sync);
      window.removeEventListener('alawigat:activity-reset', reset);
    };
  }, []);

  return null;
}
