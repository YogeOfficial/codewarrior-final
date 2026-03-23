
-- Badges table
CREATE TABLE public.badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  icon text NOT NULL DEFAULT '🏅',
  description text NOT NULL DEFAULT '',
  rarity text NOT NULL DEFAULT 'common' CHECK (rarity IN ('common', 'rare', 'epic', 'legendary')),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Badges are viewable by everyone" ON public.badges FOR SELECT USING (true);

-- User badges (earned badges)
CREATE TABLE public.user_badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  badge_id uuid NOT NULL REFERENCES public.badges(id) ON DELETE CASCADE,
  earned_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, badge_id)
);
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view all earned badges" ON public.user_badges FOR SELECT USING (true);
CREATE POLICY "System can insert user badges" ON public.user_badges FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Quiz progress
CREATE TABLE public.quiz_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  question_id text NOT NULL,
  language text NOT NULL,
  correct boolean NOT NULL DEFAULT false,
  xp_earned integer NOT NULL DEFAULT 0,
  completed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, question_id)
);
ALTER TABLE public.quiz_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own quiz progress" ON public.quiz_progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own quiz progress" ON public.quiz_progress FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Seed default badges
INSERT INTO public.badges (name, icon, description, rarity) VALUES
  ('First Blood', '⚔️', 'Complete your first challenge', 'common'),
  ('Bug Slayer', '🐛', 'Fix 50 bugs', 'rare'),
  ('Speed Demon', '⚡', 'Solve 10 challenges under 2 min', 'epic'),
  ('Code Legend', '👑', 'Reach level 50', 'legendary'),
  ('Streak Master', '🔥', '30-day streak', 'epic'),
  ('Polyglot', '🌍', 'Learn 5 languages', 'rare'),
  ('Night Owl', '🦉', 'Code after midnight 20 times', 'common'),
  ('Tournament Victor', '🏆', 'Win a coding tournament', 'legendary');
