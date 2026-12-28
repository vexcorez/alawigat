'use client';

import { useEffect, useRef } from 'react';
import { foregroundDelta } from '@/lib/learning-activity';

export function useQuestionTime(questionId: string | undefined, enabled = true, scope = 'practice') {
  const times = useRef<Record<string, number>>({});
  const sampleRef = useRef<() => void>(() => {});
  useEffect(() => { times.current = {}; }, [scope]);
  useEffect(() => {
    if (!questionId || !enabled) { sampleRef.current = () => {}; return; }
    let last = performance.now();
    let active = document.visibilityState === 'visible' && document.hasFocus();
    const sample = () => {
      const now = performance.now();
      times.current[questionId] = (times.current[questionId] || 0) + foregroundDelta(now - last, active);
      last = now;
      active = document.visibilityState === 'visible' && document.hasFocus();
    };
    sampleRef.current = sample;
    const timer = window.setInterval(sample, 1000);
    document.addEventListener('visibilitychange', sample);
    window.addEventListener('focus', sample);
    window.addEventListener('blur', sample);
    return () => {
      sample();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', sample);
      window.removeEventListener('focus', sample);
      window.removeEventListener('blur', sample);
      sampleRef.current = () => {};
    };
  }, [questionId, enabled, scope]);
  return (id: string) => { sampleRef.current(); return Math.round((times.current[id] || 0) * 100) / 100; };
}
