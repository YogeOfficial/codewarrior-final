
-- Create user_progress table
CREATE TABLE public.user_progress (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  language TEXT NOT NULL,
  completed_lessons INTEGER NOT NULL DEFAULT 0,
  total_lessons INTEGER NOT NULL DEFAULT 50,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, language)
);

-- Enable RLS
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Users can view own progress" ON public.user_progress
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can update own progress" ON public.user_progress
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own progress" ON public.user_progress
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_progress;

-- Function to initialize progress for new users
CREATE OR REPLACE FUNCTION public.initialize_user_progress()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.user_progress (user_id, language, total_lessons) VALUES
    (NEW.user_id, 'JavaScript', 50),
    (NEW.user_id, 'Python', 50),
    (NEW.user_id, 'Java', 50),
    (NEW.user_id, 'C#', 50),
    (NEW.user_id, 'PHP', 50),
    (NEW.user_id, 'MongoDB', 40),
    (NEW.user_id, 'MySQL', 40),
    (NEW.user_id, 'PostgreSQL', 40);
  RETURN NEW;
END;
$$;

-- Trigger on profile creation
CREATE TRIGGER on_profile_created_init_progress
  AFTER INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.initialize_user_progress();
