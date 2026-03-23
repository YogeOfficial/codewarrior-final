
DROP POLICY "System can update queue entries" ON public.matchmaking_queue;
CREATE POLICY "Users can update own queue entries"
  ON public.matchmaking_queue FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);
