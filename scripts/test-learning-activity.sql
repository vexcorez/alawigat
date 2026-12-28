-- All fixtures are rolled back; no student statistics are changed by this test.
BEGIN;
DO $$
DECLARE
  student uuid;
  administrator uuid;
  practice_id uuid := gen_random_uuid();
  exam_id uuid := gen_random_uuid();
  mock_id uuid := gen_random_uuid();
  clock_id uuid := gen_random_uuid();
  batch jsonb;
  result jsonb;
  denied boolean := false;
  baseline_attempts integer;
  baseline_exams integer;
  baseline_time integer;
BEGIN
  SELECT id INTO student FROM public.profiles WHERE NOT is_admin LIMIT 1;
  SELECT id INTO administrator FROM public.profiles WHERE is_admin LIMIT 1;
  ASSERT student IS NOT NULL AND administrator IS NOT NULL, 'Requires one existing student and administrator';
  SELECT count(*) INTO baseline_attempts FROM public.question_attempts WHERE user_id = student;
  SELECT count(*) INTO baseline_exams FROM public.mock_exam_results WHERE user_id = student;
  SELECT coalesce(sum(active_seconds), 0) INTO baseline_time FROM public.site_activity_sessions WHERE user_id = student;
  PERFORM set_config('request.jwt.claim.sub', student::text, true);
  batch := jsonb_build_array(
    jsonb_build_object('id', practice_id, 'type', 'practice', 'questionId', 'test-unpublished-question', 'selectedOption', 'A', 'isCorrect', true, 'seconds', 12.5, 'createdAt', now()),
    jsonb_build_object('id', exam_id, 'type', 'mock_exam', 'examId', 'test-exam', 'totalQuestions', 3, 'correctCount', 0, 'seconds', 40, 'createdAt', now(), 'answers',
      jsonb_build_array(jsonb_build_object('id', mock_id, 'questionId', 'q1-211', 'selectedOption', 'B', 'isCorrect', false, 'seconds', 20, 'createdAt', now()))),
    jsonb_build_object('id', clock_id, 'type', 'site_time', 'seconds', 120));
  PERFORM public.record_learning_activity(batch, student);
  PERFORM public.record_learning_activity(batch, student);
  ASSERT (SELECT count(*) FROM public.question_attempts WHERE id IN (practice_id, mock_id)) = 2, 'Retries must not duplicate answers';
  ASSERT (SELECT count(*) FROM public.mock_exam_results WHERE id = exam_id) = 1, 'Retries must not duplicate exams';
  ASSERT (SELECT question_id IS NULL AND source_question_id = 'test-unpublished-question' FROM public.question_attempts WHERE id = practice_id), 'Local questions must be retained';
  PERFORM public.record_learning_activity(jsonb_build_array(jsonb_build_object('id', clock_id, 'type', 'site_time', 'seconds', 90)), student);
  ASSERT (SELECT active_seconds FROM public.site_activity_sessions WHERE id = clock_id) = 120, 'Older heartbeats cannot overwrite new ones';
  BEGIN
    PERFORM public.record_learning_activity('[]'::jsonb, administrator);
    RAISE EXCEPTION 'Account mismatch was accepted';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM = 'Account mismatch was accepted' THEN RAISE; END IF;
  END;
  BEGIN
    PERFORM public.admin_student_statistics();
  EXCEPTION WHEN insufficient_privilege THEN denied := true;
  END;
  ASSERT denied, 'Student must not read the admin roster';
  ASSERT NOT has_function_privilege('anon', 'public.record_learning_activity(jsonb,uuid)', 'EXECUTE'), 'Anonymous writes must be denied';
  ASSERT NOT has_function_privilege('anon', 'public.admin_student_statistics()', 'EXECUTE'), 'Anonymous roster reads must be denied';
  -- Check aggregation beyond the REST row limit without retaining test records.
  INSERT INTO public.question_attempts(user_id, question_id, selected_option, is_correct, elapsed_seconds, session_type)
  SELECT student, 'q1-211', 'A', true, 1, 'practice' FROM generate_series(1, 1001);
  PERFORM set_config('request.jwt.claim.sub', administrator::text, true);
  SELECT value INTO result FROM jsonb_array_elements(public.admin_student_statistics()) WHERE value->>'id' = student::text;
  ASSERT (result->>'totalAttempts')::integer = baseline_attempts + 1003, 'All answers must be aggregated';
  ASSERT (result->>'mockExamsCompleted')::integer = baseline_exams + 1, 'Completed exams must be counted';
  ASSERT (result->>'siteTimeSeconds')::integer = baseline_time + 120, 'Site time must be independent of question elapsed time';
END;
$$;
ROLLBACK;
SELECT 'Learning database checks passed; all fixtures rolled back.' AS result;
