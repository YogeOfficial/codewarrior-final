
CREATE OR REPLACE FUNCTION public.increment_user_progress(p_user_id UUID, p_language TEXT)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  UPDATE public.user_progress
  SET completed_lessons = LEAST(completed_lessons + 1, total_lessons),
      updated_at = now()
  WHERE user_id = p_user_id AND language = p_language;
END;
$$;
