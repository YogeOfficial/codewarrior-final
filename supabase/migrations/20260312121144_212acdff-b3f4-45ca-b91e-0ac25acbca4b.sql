
CREATE OR REPLACE FUNCTION public.initialize_user_progress()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.user_progress (user_id, language, total_lessons) VALUES
    (NEW.user_id, 'JavaScript', 50),
    (NEW.user_id, 'Python', 50),
    (NEW.user_id, 'Java', 50),
    (NEW.user_id, 'C#', 50),
    (NEW.user_id, 'PHP', 50),
    (NEW.user_id, 'MongoDB', 40),
    (NEW.user_id, 'MySQL', 40),
    (NEW.user_id, 'PostgreSQL', 40),
    (NEW.user_id, 'Redis', 40);
  RETURN NEW;
END;
$function$;
