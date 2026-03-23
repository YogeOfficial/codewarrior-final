-- Certification exam definitions
CREATE TABLE public.certification_exams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  language text NOT NULL,
  difficulty text NOT NULL DEFAULT 'beginner',
  question_count integer NOT NULL DEFAULT 50,
  time_limit_minutes integer NOT NULL DEFAULT 60,
  passing_score integer NOT NULL DEFAULT 70,
  required_lessons_completed integer NOT NULL DEFAULT 0,
  exam_order integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.certification_exams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Certification exams viewable by everyone"
  ON public.certification_exams FOR SELECT
  USING (true);

-- User certification attempts
CREATE TABLE public.certification_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  exam_id uuid NOT NULL REFERENCES public.certification_exams(id) ON DELETE CASCADE,
  score integer NOT NULL DEFAULT 0,
  total_questions integer NOT NULL DEFAULT 0,
  passed boolean NOT NULL DEFAULT false,
  answers jsonb DEFAULT '[]'::jsonb,
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.certification_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own cert attempts"
  ON public.certification_attempts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own cert attempts"
  ON public.certification_attempts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own cert attempts"
  ON public.certification_attempts FOR UPDATE
  USING (auth.uid() = user_id);