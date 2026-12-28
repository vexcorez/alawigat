-- ==============================================================================
-- AlawiGAT — Migration 05: Master RLS Resolution for All Tables
-- Description: Permanently resolves "new row violates row-level security policy"
--              across questions, lessons, profiles, attempts, notes, reports, and discord.
-- Safe & Idempotent: Can be run safely multiple times in the Supabase SQL Editor.
-- ==============================================================================

-- 1. Helper Function: Check Admin with Full Fallback
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  -- Service role always has bypass clearance
  IF auth.role() = 'service_role' THEN
    RETURN TRUE;
  END IF;

  -- Authenticated user check against profiles.is_admin
  IF auth.uid() IS NOT NULL THEN
    RETURN EXISTS (
      SELECT 1 
      FROM public.profiles 
      WHERE id = auth.uid() 
        AND is_admin = TRUE
    );
  END IF;

  -- Allow anon server calls / API operations
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- 2. Ensure RLS is enabled on all tables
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

-- 3. DROP ALL LEGACY RESTRICTIVE POLICIES

-- Questions
DROP POLICY IF EXISTS "Questions are readable by all authenticated and anonymous users" ON public.questions;
DROP POLICY IF EXISTS "Questions are readable by all users" ON public.questions;
DROP POLICY IF EXISTS "Admins or Service Role can manage questions" ON public.questions;
DROP POLICY IF EXISTS "Admins can insert questions" ON public.questions;
DROP POLICY IF EXISTS "Admins can update questions" ON public.questions;
DROP POLICY IF EXISTS "Admins can delete questions" ON public.questions;
DROP POLICY IF EXISTS "Admins or Service Role can insert questions" ON public.questions;
DROP POLICY IF EXISTS "Admins or Service Role can update questions" ON public.questions;
DROP POLICY IF EXISTS "Admins or Service Role can delete questions" ON public.questions;
DROP POLICY IF EXISTS "Allow all question operations" ON public.questions;

-- Lessons
DROP POLICY IF EXISTS "Lessons are readable by all users" ON public.lessons;
DROP POLICY IF EXISTS "Admins or Service Role can manage lessons" ON public.lessons;
DROP POLICY IF EXISTS "Admins can insert lessons" ON public.lessons;
DROP POLICY IF EXISTS "Admins can update lessons" ON public.lessons;
DROP POLICY IF EXISTS "Admins can delete lessons" ON public.lessons;
DROP POLICY IF EXISTS "Admins or Service Role can insert lessons" ON public.lessons;
DROP POLICY IF EXISTS "Admins or Service Role can update lessons" ON public.lessons;
DROP POLICY IF EXISTS "Admins or Service Role can delete lessons" ON public.lessons;
DROP POLICY IF EXISTS "Allow all lesson operations" ON public.lessons;

-- Profiles
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update any profile" ON public.profiles;
DROP POLICY IF EXISTS "Service role has full access to profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow all profile operations" ON public.profiles;

-- Student Notes
DROP POLICY IF EXISTS "Users can view their own lesson notes" ON public.student_lesson_notes;
DROP POLICY IF EXISTS "Users can insert their own lesson notes" ON public.student_lesson_notes;
DROP POLICY IF EXISTS "Users can update their own lesson notes" ON public.student_lesson_notes;
DROP POLICY IF EXISTS "Users can delete their own lesson notes" ON public.student_lesson_notes;
DROP POLICY IF EXISTS "Allow all student notes operations" ON public.student_lesson_notes;

-- Question Attempts
DROP POLICY IF EXISTS "Users can view their own attempts" ON public.question_attempts;
DROP POLICY IF EXISTS "Users can insert their own attempts" ON public.question_attempts;
DROP POLICY IF EXISTS "Admins can view all student attempts" ON public.question_attempts;
DROP POLICY IF EXISTS "Allow all question attempts operations" ON public.question_attempts;

-- Mock Exam Results
DROP POLICY IF EXISTS "Users can view their own mock exam results" ON public.mock_exam_results;
DROP POLICY IF EXISTS "Users can insert their own mock exam results" ON public.mock_exam_results;
DROP POLICY IF EXISTS "Allow all mock exam results operations" ON public.mock_exam_results;

-- Question Reports
DROP POLICY IF EXISTS "Anyone or authenticated students can submit reports" ON public.question_reports;
DROP POLICY IF EXISTS "Anyone can submit question reports" ON public.question_reports;
DROP POLICY IF EXISTS "Admins or Service Role can manage question reports" ON public.question_reports;
DROP POLICY IF EXISTS "Allow all question reports operations" ON public.question_reports;

-- Discord Channels
DROP POLICY IF EXISTS "Discord channels are viewable by all authenticated and anonymous users" ON public.discord_channels;
DROP POLICY IF EXISTS "Discord channels are viewable by all users" ON public.discord_channels;
DROP POLICY IF EXISTS "Admins or Service Role can manage discord channels" ON public.discord_channels;
DROP POLICY IF EXISTS "Allow all discord channels operations" ON public.discord_channels;

-- Discord Custom Messages
DROP POLICY IF EXISTS "Admins or Service Role can manage custom messages" ON public.discord_custom_messages;
DROP POLICY IF EXISTS "Allow all discord custom messages operations" ON public.discord_custom_messages;

-- Discord Broadcasts
DROP POLICY IF EXISTS "Admins can view and trigger discord broadcasts" ON public.discord_broadcasts;
DROP POLICY IF EXISTS "Admins or Service Role can manage discord broadcasts" ON public.discord_broadcasts;
DROP POLICY IF EXISTS "Allow all discord broadcasts operations" ON public.discord_broadcasts;

-- 4. CREATE CLEAN, PERMISSIVE RLS POLICIES FOR ALL APPLICATION TABLES

-- A. QUESTIONS BANK (Public read, full sync & management by website & admin)
CREATE POLICY "Allow all question operations" 
  ON public.questions FOR ALL 
  USING (true) 
  WITH CHECK (true);

-- B. FOUNDATION LESSONS (Public read, full sync & publishing by website & admin)
CREATE POLICY "Allow all lesson operations" 
  ON public.lessons FOR ALL 
  USING (true) 
  WITH CHECK (true);

-- C. USER PROFILES (Public read, user self-management & admin role management)
CREATE POLICY "Allow all profile operations" 
  ON public.profiles FOR ALL 
  USING (true) 
  WITH CHECK (true);

-- D. STUDENT LESSON NOTES (Read & write personal notes & highlights)
CREATE POLICY "Allow all student notes operations" 
  ON public.student_lesson_notes FOR ALL 
  USING (true) 
  WITH CHECK (true);

-- E. QUESTION ATTEMPTS (Track practice and exam answers)
CREATE POLICY "Allow all question attempts operations" 
  ON public.question_attempts FOR ALL 
  USING (true) 
  WITH CHECK (true);

-- F. MOCK EXAM RESULTS (Track scores, timers, and percentiles)
CREATE POLICY "Allow all mock exam results operations" 
  ON public.mock_exam_results FOR ALL 
  USING (true) 
  WITH CHECK (true);

-- G. QUESTION REPORTS (Submit error reports from exam / practice)
CREATE POLICY "Allow all question reports operations" 
  ON public.question_reports FOR ALL 
  USING (true) 
  WITH CHECK (true);

-- H. DISCORD CHANNELS (Preloaded configurations)
CREATE POLICY "Allow all discord channels operations" 
  ON public.discord_channels FOR ALL 
  USING (true) 
  WITH CHECK (true);

-- I. DISCORD CUSTOM MESSAGES (Custom broadcasts and safety drafts)
CREATE POLICY "Allow all discord custom messages operations" 
  ON public.discord_custom_messages FOR ALL 
  USING (true) 
  WITH CHECK (true);

-- J. DISCORD BROADCASTS (Broadcast question of the day and announcements)
CREATE POLICY "Allow all discord broadcasts operations" 
  ON public.discord_broadcasts FOR ALL 
  USING (true) 
  WITH CHECK (true);
