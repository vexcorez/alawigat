-- ==============================================================================
-- AlawiGAT — Migration 03: Lessons Chapters & Personal Student Notes
-- Description: Sub-topic chapter grouping + personal notes and text highlights
-- ==============================================================================

-- 1. Ensure chapter column exists on lessons table
ALTER TABLE public.lessons ADD COLUMN IF NOT EXISTS chapter TEXT DEFAULT 'General';

-- 2. Create student_lesson_notes table if not already created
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

-- 3. Enable RLS on student_lesson_notes
ALTER TABLE public.student_lesson_notes ENABLE ROW LEVEL SECURITY;

-- 4. Idempotent policies for personal notes
DROP POLICY IF EXISTS "Users can view their own lesson notes" ON public.student_lesson_notes;
DROP POLICY IF EXISTS "Users can insert their own lesson notes" ON public.student_lesson_notes;
DROP POLICY IF EXISTS "Users can update their own lesson notes" ON public.student_lesson_notes;
DROP POLICY IF EXISTS "Users can delete their own lesson notes" ON public.student_lesson_notes;

CREATE POLICY "Users can view their own lesson notes" 
  ON public.student_lesson_notes FOR SELECT 
  USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Users can insert their own lesson notes" 
  ON public.student_lesson_notes FOR INSERT 
  WITH CHECK (auth.uid() = user_id OR auth.role() = 'service_role');

CREATE POLICY "Users can update their own lesson notes" 
  ON public.student_lesson_notes FOR UPDATE 
  USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Users can delete their own lesson notes" 
  ON public.student_lesson_notes FOR DELETE 
  USING (auth.uid() = user_id OR public.is_admin());

-- 5. Update existing lessons with organized chapter names (idempotent)
UPDATE public.lessons 
SET chapter = 'Geometry & Shapes' 
WHERE id IN ('triangles', 'circle-theorems') OR category = 'Quantitative' AND (title ILIKE '%triangle%' OR title ILIKE '%circle%' OR title ILIKE '%area%' OR title ILIKE '%perimeter%');

UPDATE public.lessons 
SET chapter = 'Algebra & Equations' 
WHERE category = 'Quantitative' AND (title ILIKE '%algebra%' OR title ILIKE '%equation%' OR title ILIKE '%factor%' OR title ILIKE '%polynomial%');

UPDATE public.lessons 
SET chapter = 'Analogies (التناظر اللفظي)' 
WHERE category = 'Verbal' AND (title ILIKE '%analogy%' OR title ILIKE '%تناظر%');

UPDATE public.lessons 
SET chapter = 'Reading Comprehension (استيعاب المقروء)' 
WHERE category = 'Verbal' AND (title ILIKE '%reading%' OR title ILIKE '%قراءة%' OR title ILIKE '%استيعاب%');
