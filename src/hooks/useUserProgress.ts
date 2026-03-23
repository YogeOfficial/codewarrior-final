import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

export interface UserProgress {
  id: string;
  user_id: string;
  language: string;
  completed_lessons: number;
  total_lessons: number;
}

const LANGUAGE_META: Record<string, { icon: string; color: string }> = {
  JavaScript: { icon: "🟨", color: "neon-yellow" },
  Python: { icon: "🐍", color: "neon-green" },
  Java: { icon: "☕", color: "neon-orange" },
  "C#": { icon: "💜", color: "neon-purple" },
  PHP: { icon: "🐘", color: "neon-cyan" },
  MongoDB: { icon: "🍃", color: "neon-green" },
  MySQL: { icon: "🐬", color: "neon-cyan" },
  PostgreSQL: { icon: "🐘", color: "neon-purple" },
  Redis: { icon: "🔴", color: "neon-orange" },
};

export function useUserProgress() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["user-progress", user?.id],
    queryFn: async (): Promise<UserProgress[]> => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("user_progress")
        .select("*")
        .eq("user_id", user.id);
      if (error) throw error;
      return (data || []) as UserProgress[];
    },
    enabled: !!user,
  });

  // Realtime subscription
  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel("user-progress-realtime")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "user_progress",
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["user-progress", user.id] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, queryClient]);

  const progressWithMeta = (query.data || []).map((p) => ({
    ...p,
    icon: LANGUAGE_META[p.language]?.icon || "📦",
    color: LANGUAGE_META[p.language]?.color || "primary",
    progress: p.total_lessons > 0 ? Math.round((p.completed_lessons / p.total_lessons) * 100) : 0,
  }));

  return {
    progress: progressWithMeta,
    loading: query.isLoading,
    error: query.error,
  };
}
