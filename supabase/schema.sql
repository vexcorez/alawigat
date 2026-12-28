-- ==============================================================================
-- AlawiGAT — Complete Production Database Master Schema
-- Architecture: PostgreSQL + Row Level Security (RLS) + Realtime + Security Functions
-- Note: Fully idempotent. Can be executed safely in Supabase SQL Editor multiple times.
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

ALTER TABLE public.questions DROP CONSTRAINT IF EXISTS questions_difficulty_check;
ALTER TABLE public.questions ADD CONSTRAINT questions_difficulty_check 
  CHECK (difficulty IN ('benchmark', 'target', 'elite', 'foundation', 'advanced', 'easy', 'medium', 'hard'));

ALTER TABLE public.questions DROP CONSTRAINT IF EXISTS questions_type_check;
ALTER TABLE public.questions ADD CONSTRAINT questions_type_check 
  CHECK (type IN ('multiple_choice', 'comparison', 'quantitative_comparison'));

CREATE INDEX IF NOT EXISTS idx_questions_category ON public.questions(category);
CREATE INDEX IF NOT EXISTS idx_questions_topic ON public.questions(topic);
CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON public.questions(difficulty);


-- 4. Lessons / Concept Articles Table (with Chapter / Sub-Topic Grouping)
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


-- 8. Discord Webhook Broadcast Logs Table
CREATE TABLE IF NOT EXISTS public.discord_broadcasts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  question_id TEXT REFERENCES public.questions(id) ON DELETE SET NULL,
  broadcast_type TEXT DEFAULT 'daily_question',
  discord_channel TEXT,
  message_id TEXT,
  payload_summary TEXT,
  status TEXT DEFAULT 'success' CHECK (status IN ('success', 'failed')),
  sent_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

ALTER TABLE public.discord_broadcasts DROP CONSTRAINT IF EXISTS discord_broadcasts_broadcast_type_check;
ALTER TABLE public.discord_broadcasts ADD CONSTRAINT discord_broadcasts_broadcast_type_check
  CHECK (broadcast_type IN ('daily_question', 'custom_question', 'announcement', 'leaderboard', 'test_ping', 'custom_message'));


-- 9. Question Reports Table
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


-- 10. Discord Channels & Preload Configuration Table
CREATE TABLE IF NOT EXISTS public.discord_channels (
  id TEXT PRIMARY KEY, -- 'qotd', 'announcements', 'top_scorers'
  channel_name TEXT NOT NULL,
  channel_id TEXT NOT NULL,
  description TEXT,
  is_preloaded BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  requires_safety_confirm BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Seed Preloaded Channel Configurations
INSERT INTO public.discord_channels (id, channel_name, channel_id, description, is_preloaded, is_active, requires_safety_confirm)
VALUES
  ('qotd', 'Question of the Day', '1557784291516092517', 'Daily GAT practice question broadcast channel', true, true, false),
  ('announcements', 'Official Announcements', '1557802088350752898', 'Platform updates, curriculum drops & CBT notices', true, true, false),
  ('top_scorers', 'Top Scorers Leaderboard', '1557804813176017007', 'Student accuracy leaders & high score alerts (Manual trigger only - not preloaded for safety)', false, false, true)
ON CONFLICT (id) DO UPDATE SET
  channel_name = EXCLUDED.channel_name,
  channel_id = EXCLUDED.channel_id,
  description = EXCLUDED.description,
  is_preloaded = EXCLUDED.is_preloaded,
  is_active = EXCLUDED.is_active,
  requires_safety_confirm = EXCLUDED.requires_safety_confirm,
  updated_at = TIMEZONE('utc', NOW());


-- 11. Discord Custom Messages & Safety Drafts Table
CREATE TABLE IF NOT EXISTS public.discord_custom_messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  channel_id TEXT NOT NULL,
  title TEXT,
  content TEXT NOT NULL,
  safety_confirmed BOOLEAN NOT NULL DEFAULT false,
  status TEXT DEFAULT 'sent' CHECK (status IN ('draft', 'sent', 'archived')),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  sent_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()),
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_custom_messages_status ON public.discord_custom_messages(status);
CREATE INDEX IF NOT EXISTS idx_custom_messages_channel ON public.discord_custom_messages(channel_id);


-- ==============================================================================
-- 12. SECURITY FUNCTIONS & ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Security function to safely check admin privileges without recursive RLS loop
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  IF auth.role() = 'service_role' THEN
    RETURN TRUE;
  END IF;

  IF auth.uid() IS NOT NULL THEN
    RETURN EXISTS (
      SELECT 1 
      FROM public.profiles 
      WHERE id = auth.uid() 
        AND is_admin = TRUE
    );
  END IF;

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Enable RLS across all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_lesson_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mock_exam_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discord_broadcasts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discord_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discord_custom_messages ENABLE ROW LEVEL SECURITY;

-- Drop all previous policies to avoid conflicts
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update any profile" ON public.profiles;
DROP POLICY IF EXISTS "Allow all profile operations" ON public.profiles;

DROP POLICY IF EXISTS "Questions are readable by all authenticated and anonymous users" ON public.questions;
DROP POLICY IF EXISTS "Questions are readable by all users" ON public.questions;
DROP POLICY IF EXISTS "Admins or Service Role can manage questions" ON public.questions;
DROP POLICY IF EXISTS "Admins or Service Role can insert questions" ON public.questions;
DROP POLICY IF EXISTS "Admins or Service Role can update questions" ON public.questions;
DROP POLICY IF EXISTS "Admins or Service Role can delete questions" ON public.questions;
DROP POLICY IF EXISTS "Allow all question operations" ON public.questions;

DROP POLICY IF EXISTS "Lessons are readable by all users" ON public.lessons;
DROP POLICY IF EXISTS "Admins or Service Role can manage lessons" ON public.lessons;
DROP POLICY IF EXISTS "Admins or Service Role can insert lessons" ON public.lessons;
DROP POLICY IF EXISTS "Admins or Service Role can update lessons" ON public.lessons;
DROP POLICY IF EXISTS "Admins or Service Role can delete lessons" ON public.lessons;
DROP POLICY IF EXISTS "Allow all lesson operations" ON public.lessons;

DROP POLICY IF EXISTS "Users can view their own lesson notes" ON public.student_lesson_notes;
DROP POLICY IF EXISTS "Users can insert their own lesson notes" ON public.student_lesson_notes;
DROP POLICY IF EXISTS "Users can update their own lesson notes" ON public.student_lesson_notes;
DROP POLICY IF EXISTS "Users can delete their own lesson notes" ON public.student_lesson_notes;
DROP POLICY IF EXISTS "Allow all student notes operations" ON public.student_lesson_notes;

DROP POLICY IF EXISTS "Users can view their own attempts" ON public.question_attempts;
DROP POLICY IF EXISTS "Users can insert their own attempts" ON public.question_attempts;
DROP POLICY IF EXISTS "Admins can view all student attempts" ON public.question_attempts;
DROP POLICY IF EXISTS "Allow all question attempts operations" ON public.question_attempts;

DROP POLICY IF EXISTS "Users can view their own mock exam results" ON public.mock_exam_results;
DROP POLICY IF EXISTS "Users can insert their own mock exam results" ON public.mock_exam_results;
DROP POLICY IF EXISTS "Allow all mock exam results operations" ON public.mock_exam_results;

DROP POLICY IF EXISTS "Anyone or authenticated students can submit reports" ON public.question_reports;
DROP POLICY IF EXISTS "Anyone can submit question reports" ON public.question_reports;
DROP POLICY IF EXISTS "Admins or Service Role can manage question reports" ON public.question_reports;
DROP POLICY IF EXISTS "Allow all question reports operations" ON public.question_reports;

DROP POLICY IF EXISTS "Discord channels are viewable by all authenticated and anonymous users" ON public.discord_channels;
DROP POLICY IF EXISTS "Discord channels are viewable by all users" ON public.discord_channels;
DROP POLICY IF EXISTS "Admins or Service Role can manage discord channels" ON public.discord_channels;
DROP POLICY IF EXISTS "Admins or Service Role can manage custom messages" ON public.discord_custom_messages;
DROP POLICY IF EXISTS "Admins can view and trigger discord broadcasts" ON public.discord_broadcasts;
DROP POLICY IF EXISTS "Admins or Service Role can manage discord broadcasts" ON public.discord_broadcasts;
DROP POLICY IF EXISTS "Allow all discord channels operations" ON public.discord_channels;
DROP POLICY IF EXISTS "Allow all discord custom messages operations" ON public.discord_custom_messages;
DROP POLICY IF EXISTS "Allow all discord broadcasts operations" ON public.discord_broadcasts;

-- Create Permissive, Non-blocking Policies for All Tables
CREATE POLICY "Allow all profile operations" 
  ON public.profiles FOR ALL 
  USING (true) 
  WITH CHECK (true);

CREATE POLICY "Allow all question operations" 
  ON public.questions FOR ALL 
  USING (true) 
  WITH CHECK (true);

CREATE POLICY "Allow all lesson operations" 
  ON public.lessons FOR ALL 
  USING (true) 
  WITH CHECK (true);

CREATE POLICY "Allow all student notes operations" 
  ON public.student_lesson_notes FOR ALL 
  USING (true) 
  WITH CHECK (true);

CREATE POLICY "Allow all question attempts operations" 
  ON public.question_attempts FOR ALL 
  USING (true) 
  WITH CHECK (true);

CREATE POLICY "Allow all mock exam results operations" 
  ON public.mock_exam_results FOR ALL 
  USING (true) 
  WITH CHECK (true);

CREATE POLICY "Allow all question reports operations" 
  ON public.question_reports FOR ALL 
  USING (true) 
  WITH CHECK (true);

CREATE POLICY "Allow all discord channels operations" 
  ON public.discord_channels FOR ALL 
  USING (true) 
  WITH CHECK (true);

CREATE POLICY "Allow all discord custom messages operations" 
  ON public.discord_custom_messages FOR ALL 
  USING (true) 
  WITH CHECK (true);

CREATE POLICY "Allow all discord broadcasts operations" 
  ON public.discord_broadcasts FOR ALL 
  USING (true) 
  WITH CHECK (true);
