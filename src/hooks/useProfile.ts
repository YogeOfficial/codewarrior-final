import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface ProfileData {
  id: string;
  user_id: string;
  username: string;
  avatar: string;
  level: number;
  xp: number;
  rank: string;
  streak: number;
  created_at: string;
}

export interface BadgeData {
  id: string;
  name: string;
  icon: string;
  description: string;
  rarity: string;
  earned: boolean;
  earned_at?: string;
}

const xpForLevel = (level: number) => level * 500;

export function useProfile() {
  const { user } = useAuth();

  const profileQuery = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async (): Promise<ProfileData | null> => {
      if (!user) return null;
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const badgesQuery = useQuery({
    queryKey: ["badges", user?.id],
    queryFn: async (): Promise<BadgeData[]> => {
      if (!user) return [];
      // Get all badges + check which user has earned
      const [{ data: allBadges }, { data: userBadges }] = await Promise.all([
        supabase.from("badges").select("*"),
        supabase.from("user_badges").select("badge_id, earned_at").eq("user_id", user.id),
      ]);

      const earnedMap = new Map(
        (userBadges || []).map((ub: any) => [ub.badge_id, ub.earned_at])
      );

      return (allBadges || []).map((b: any) => ({
        id: b.id,
        name: b.name,
        icon: b.icon,
        description: b.description,
        rarity: b.rarity,
        earned: earnedMap.has(b.id),
        earned_at: earnedMap.get(b.id),
      }));
    },
    enabled: !!user,
  });

  const quizStatsQuery = useQuery({
    queryKey: ["quiz-stats", user?.id],
    queryFn: async () => {
      if (!user) return { completed: 0, totalXp: 0 };
      const { data, error } = await supabase
        .from("quiz_progress")
        .select("correct, xp_earned")
        .eq("user_id", user.id);
      if (error) throw error;
      return {
        completed: (data || []).filter((q: any) => q.correct).length,
        totalXp: (data || []).reduce((sum: number, q: any) => sum + q.xp_earned, 0),
      };
    },
    enabled: !!user,
  });

  const profile = profileQuery.data;

  return {
    profile,
    badges: badgesQuery.data || [],
    quizStats: quizStatsQuery.data || { completed: 0, totalXp: 0 },
    xpToNext: profile ? xpForLevel(profile.level) : 500,
    loading: profileQuery.isLoading,
    error: profileQuery.error,
  };
}
