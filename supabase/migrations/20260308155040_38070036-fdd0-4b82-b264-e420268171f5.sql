
-- Matchmaking queue table
CREATE TABLE public.matchmaking_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'beginner',
  status TEXT NOT NULL DEFAULT 'waiting',
  matched_battle_id UUID REFERENCES public.pvp_battles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, status)
);

ALTER TABLE public.matchmaking_queue ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view queue entries"
  ON public.matchmaking_queue FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Users can join queue"
  ON public.matchmaking_queue FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave queue"
  ON public.matchmaking_queue FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "System can update queue entries"
  ON public.matchmaking_queue FOR UPDATE TO authenticated
  USING (true);

-- Add challenge_code and time_limit to pvp_battles
ALTER TABLE public.pvp_battles
  ADD COLUMN IF NOT EXISTS challenge_code TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS challenge_title TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS time_limit_seconds INTEGER DEFAULT 300,
  ADD COLUMN IF NOT EXISTS challenger_solution TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS opponent_solution TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS challenger_submitted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS opponent_submitted_at TIMESTAMPTZ;

-- Enable realtime for pvp_battles and matchmaking_queue
ALTER PUBLICATION supabase_realtime ADD TABLE public.pvp_battles;
ALTER PUBLICATION supabase_realtime ADD TABLE public.matchmaking_queue;
