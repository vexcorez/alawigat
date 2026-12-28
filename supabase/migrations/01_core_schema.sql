-- ==============================================================================
-- AlawiGAT — Migration 01: Core Database Tables & Structures
-- Description: Idempotent table definitions, triggers, and performance indexes
-- ==============================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. User Profiles Table (Synced with Supabase Auth users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  email_verified BOOLEAN DEFAULT FALSE,
  target_score INTEGER DEFAULT 95 CHECK (target_score BETWEEN 50 AND 100),
  exam_date DATE,
  daily_goal_minutes INTEGER DEFAULT 45,
  is_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Idempotent column additions for profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS target_score INTEGER DEFAULT 95;

-- Automatic Profile Creation Trigger on Supabase Auth Sign Up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    email,
    display_name,
    email_verified,
    target_score,
    exam_date,
    daily_goal_minutes,
    created_at,
    updated_at
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    (NEW.email_confirmed_at IS NOT NULL),
    COALESCE((NEW.raw_user_meta_data->>'target_score')::integer, 95),
    (CURRENT_DATE + INTERVAL '45 days')::date,
    45,
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO UPDATE
  SET 
    email = EXCLUDED.email,
    display_name = COALESCE(EXCLUDED.display_name, public.profiles.display_name),
    email_verified = (NEW.email_confirmed_at IS NOT NULL),
    updated_at = NOW();

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to run whenever a new user signs up or confirms their email in auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT OR UPDATE OF email_confirmed_at ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- 3. Questions Bank Table
CREATE TABLE IF NOT EXISTS public.questions (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL DEFAULT 'multiple_choice',
  category TEXT NOT NULL CHECK (category IN ('quantitative', 'verbal')),
  topic TEXT NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'target',
  prompt TEXT NOT NULL,
  options JSONB NOT NULL DEFAULT '[]'::jsonb,
  correct_option TEXT NOT NULL,
  shortcut_rule TEXT,
  derivation_steps JSONB DEFAULT '[]'::jsonb,
  comparison_quantities JSONB,
  figure JSONB,
  source TEXT DEFAULT 'curriculum_admin',
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Idempotent constraints for questions
ALTER TABLE public.questions DROP CONSTRAINT IF EXISTS questions_difficulty_check;
ALTER TABLE public.questions ADD CONSTRAINT questions_difficulty_check 
  CHECK (difficulty IN ('benchmark', 'target', 'elite', 'foundation', 'advanced', 'easy', 'medium', 'hard'));

ALTER TABLE public.questions DROP CONSTRAINT IF EXISTS questions_type_check;
ALTER TABLE public.questions ADD CONSTRAINT questions_type_check 
  CHECK (type IN ('multiple_choice', 'comparison', 'quantitative_comparison'));

CREATE INDEX IF NOT EXISTS idx_questions_category ON public.questions(category);
CREATE INDEX IF NOT EXISTS idx_questions_topic ON public.questions(topic);
CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON public.questions(difficulty);


-- 4. Lessons / Concept Articles Table
CREATE TABLE IF NOT EXISTS public.lessons (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Quantitative', 'Verbal')),
  chapter TEXT DEFAULT 'Core Foundations',
  reading_time TEXT DEFAULT '5 Min Read',
  summary TEXT NOT NULL,
  content_sections JSONB NOT NULL DEFAULT '[]'::jsonb,
  interactive_check JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Ensure chapter column exists for sub-topic grouping
ALTER TABLE public.lessons ADD COLUMN IF NOT EXISTS chapter TEXT DEFAULT 'Core Foundations';
CREATE INDEX IF NOT EXISTS idx_lessons_category ON public.lessons(category);
CREATE INDEX IF NOT EXISTS idx_lessons_chapter ON public.lessons(chapter);


-- 5. Student Personal Lesson Notes & Highlights Table
CREATE TABLE IF NOT EXISTS public.student_lesson_notes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  lesson_id TEXT REFERENCES public.lessons(id) ON DELETE CASCADE NOT NULL,
  notes_text TEXT DEFAULT '',
  highlights JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  CONSTRAINT unique_user_lesson_notes UNIQUE(user_id, lesson_id)
);

CREATE INDEX IF NOT EXISTS idx_student_notes_user ON public.student_lesson_notes(user_id);
CREATE INDEX IF NOT EXISTS idx_student_notes_lesson ON public.student_lesson_notes(lesson_id);


-- 6. User Question Drill Attempts Table (For Cognitive Engine Analytics)
CREATE TABLE IF NOT EXISTS public.question_attempts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_id TEXT REFERENCES public.questions(id) ON DELETE CASCADE NOT NULL,
  selected_option TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL,
  elapsed_seconds NUMERIC(6, 2) NOT NULL,
  error_tag TEXT CHECK (error_tag IN ('rush', 'hesitation', 'concept', 'calculation', 'trap')),
  session_type TEXT DEFAULT 'practice' CHECK (session_type IN ('practice', 'mock_exam', 'strike')),
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_attempts_user_id ON public.question_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_attempts_question_id ON public.question_attempts(question_id);
CREATE INDEX IF NOT EXISTS idx_attempts_is_correct ON public.question_attempts(is_correct);


-- 7. Mock Exam Sessions & Results Table
CREATE TABLE IF NOT EXISTS public.mock_exam_results (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  preset_id TEXT NOT NULL,
  total_questions INTEGER NOT NULL,
  correct_count INTEGER NOT NULL,
  accuracy_pct NUMERIC(5, 2) NOT NULL,
  raw_score NUMERIC(5, 2) NOT NULL,
  scaled_percentile INTEGER NOT NULL,
  section_breakdown JSONB NOT NULL DEFAULT '[]'::jsonb,
  total_time_seconds INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_mock_results_user ON public.mock_exam_results(user_id);


-- 8. Question Reports Table
CREATE TABLE IF NOT EXISTS public.question_reports (
  id TEXT PRIMARY KEY,
  question_id TEXT NOT NULL,
  issue TEXT NOT NULL,
  details TEXT DEFAULT '',
  user_email TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'resolved', 'dismissed')),
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  resolved_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_question_reports_status ON public.question_reports(status);
CREATE INDEX IF NOT EXISTS idx_question_reports_question ON public.question_reports(question_id);
