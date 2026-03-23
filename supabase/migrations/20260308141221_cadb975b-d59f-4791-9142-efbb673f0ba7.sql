
-- Fix: restrict lesson updates to service role only (drop permissive policy)
DROP POLICY "Service role can update lessons" ON public.lessons;
