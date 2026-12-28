-- Authenticated, idempotent learning telemetry. Keep unknown/local question IDs
-- without inventing question-bank rows or losing the rest of an exam submission.
ALTER TABLE public.question_attempts ADD COLUMN IF NOT EXISTS source_question_id text;
ALTER TABLE public.question_attempts ALTER COLUMN question_id DROP NOT NULL;

CREATE TABLE IF NOT EXISTS public.site_activity_sessions (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  active_seconds integer NOT NULL DEFAULT 0 CHECK (active_seconds BETWEEN 0 AND 86400),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS site_activity_sessions_user_idx ON public.site_activity_sessions(user_id);
ALTER TABLE public.site_activity_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own site activity" ON public.site_activity_sessions FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin));
CREATE POLICY "Delete own site activity" ON public.site_activity_sessions FOR DELETE TO authenticated USING (user_id = auth.uid());
GRANT SELECT, DELETE ON public.site_activity_sessions TO authenticated;

CREATE OR REPLACE FUNCTION public.record_learning_activity(events jsonb, expected_user_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  owner_id uuid := auth.uid();
  item jsonb;
  answer jsonb;
  answers jsonb;
  mode text;
  event_id uuid;
  question_key text;
BEGIN
  IF owner_id IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  IF owner_id IS DISTINCT FROM expected_user_id THEN RAISE EXCEPTION 'Session changed; retry with the original account'; END IF;
  IF jsonb_typeof(events) <> 'array' OR jsonb_array_length(events) > 50 THEN RAISE EXCEPTION 'Invalid activity batch'; END IF;
  FOR item IN SELECT value FROM jsonb_array_elements(events) LOOP
    event_id := (item->>'id')::uuid;
    mode := item->>'type';
    IF mode = 'site_time' THEN
      IF (item->>'seconds')::integer NOT BETWEEN 0 AND 86400 THEN RAISE EXCEPTION 'Invalid site time'; END IF;
      INSERT INTO public.site_activity_sessions(id, user_id, active_seconds)
      VALUES(event_id, owner_id, (item->>'seconds')::integer)
      ON CONFLICT(id) DO UPDATE SET active_seconds = greatest(site_activity_sessions.active_seconds, excluded.active_seconds), updated_at = now()
      WHERE site_activity_sessions.user_id = owner_id;
    ELSIF mode IN ('practice', 'mock_exam') THEN
      IF mode = 'mock_exam' THEN
        IF (item->>'totalQuestions')::integer NOT BETWEEN 1 AND 500 OR (item->>'correctCount')::integer NOT BETWEEN 0 AND (item->>'totalQuestions')::integer THEN RAISE EXCEPTION 'Invalid exam result'; END IF;
        INSERT INTO public.mock_exam_results(id, user_id, preset_id, total_questions, correct_count, accuracy_pct, raw_score, scaled_percentile, section_breakdown, total_time_seconds, created_at)
        VALUES(event_id, owner_id, left(item->>'examId', 200), (item->>'totalQuestions')::integer, (item->>'correctCount')::integer,
          round(100.0 * (item->>'correctCount')::integer / (item->>'totalQuestions')::integer, 2),
          round(100.0 * (item->>'correctCount')::integer / (item->>'totalQuestions')::integer, 2), 0,
          coalesce(item->'sections', '[]'::jsonb), least(86400, greatest(0, (item->>'seconds')::integer)),
          least(now(), (item->>'createdAt')::timestamptz)) ON CONFLICT(id) DO NOTHING;
        answers := item->'answers';
      ELSE
        answers := jsonb_build_array(item);
      END IF;
      IF jsonb_typeof(answers) <> 'array' OR jsonb_array_length(answers) > 500 THEN RAISE EXCEPTION 'Invalid answers'; END IF;
      FOR answer IN SELECT value FROM jsonb_array_elements(answers) LOOP
        question_key := left(answer->>'questionId', 300);
        IF answer->>'selectedOption' NOT IN ('A','B','C','D') OR question_key IS NULL THEN RAISE EXCEPTION 'Invalid answer'; END IF;
        INSERT INTO public.question_attempts(id, user_id, question_id, source_question_id, selected_option, is_correct, elapsed_seconds, session_type, created_at)
        VALUES((answer->>'id')::uuid, owner_id, (SELECT q.id FROM public.questions q WHERE q.id = question_key), question_key,
          answer->>'selectedOption', (answer->>'isCorrect')::boolean, least(9999, greatest(0, (answer->>'seconds')::numeric)), mode,
          least(now(), (answer->>'createdAt')::timestamptz)) ON CONFLICT(id) DO NOTHING;
      END LOOP;
    ELSE
      RAISE EXCEPTION 'Unknown activity type';
    END IF;
  END LOOP;
END;
$$;
REVOKE ALL ON FUNCTION public.record_learning_activity(jsonb, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.record_learning_activity(jsonb, uuid) TO authenticated;

-- Aggregate in PostgreSQL, so the admin roster is not truncated by PostgREST's
-- default row limit when the site grows beyond 1,000 attempts.
CREATE OR REPLACE FUNCTION public.admin_student_statistics()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin) THEN
    RAISE EXCEPTION 'Administrator access required' USING ERRCODE = '42501';
  END IF;
  RETURN (SELECT coalesce(jsonb_agg(to_jsonb(p) || jsonb_build_object(
    'totalAttempts', coalesce(a.total, 0), 'practiceAttempts', coalesce(a.practice, 0),
    'mockAttempts', coalesce(a.mock, 0), 'correctCount', coalesce(a.correct, 0),
    'accuracyPct', CASE WHEN a.total > 0 THEN round(100.0 * a.correct / a.total) ELSE 0 END,
    'avgPaceSeconds', CASE WHEN a.total > 0 THEN round(a.seconds / a.total, 1) ELSE 0 END,
    'mockExamsCompleted', coalesce(e.total, 0), 'siteTimeSeconds', coalesce(s.seconds, 0)
  ) ORDER BY p.created_at DESC), '[]'::jsonb)
  FROM public.profiles p
  LEFT JOIN (SELECT user_id, count(*) AS total, count(*) FILTER(WHERE session_type = 'practice') AS practice,
    count(*) FILTER(WHERE session_type = 'mock_exam') AS mock, count(*) FILTER(WHERE is_correct) AS correct,
    sum(elapsed_seconds) AS seconds FROM public.question_attempts GROUP BY user_id) a ON a.user_id = p.id
  LEFT JOIN (SELECT user_id, count(*) AS total FROM public.mock_exam_results GROUP BY user_id) e ON e.user_id = p.id
  LEFT JOIN (SELECT user_id, sum(active_seconds) AS seconds FROM public.site_activity_sessions GROUP BY user_id) s ON s.user_id = p.id);
END;
$$;
REVOKE ALL ON FUNCTION public.admin_student_statistics() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_student_statistics() TO authenticated;
