import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

// ─── Users ────────────────────────────────────────────────────────────────────

export interface AdminUser {
  id: string;
  user_id: string;
  username: string;
  avatar: string;
  level: number;
  xp: number;
  streak: number;
  rank: string;
  created_at: string;
  role?: string;
}

export function useAdminUsers(search = "", page = 0, pageSize = 10) {
  return useQuery({
    queryKey: ["admin-users", search, page],
    queryFn: async () => {
      let query = supabase
        .from("profiles")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(page * pageSize, (page + 1) * pageSize - 1);

      if (search) {
        query = query.ilike("username", `%${search}%`);
      }

      const { data, error, count } = await query;
      if (error) throw error;
      return { users: (data ?? []) as AdminUser[], total: count ?? 0 };
    },
  });
}

export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (userId: string) => {
      const { error } = await supabase.from("profiles").delete().eq("user_id", userId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-users"] }),
  });
}

export function useUpdateUserRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
      const { error } = await supabase
        .from("user_roles")
        .upsert({ user_id: userId, role }, { onConflict: "user_id" });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-users"] }),
  });
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────────

export function useAdminStats() {
  return useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [profiles, quizzes, certAttempts, badges] = await Promise.all([
        supabase.from("profiles").select("*", { count: "exact", head: true }),
        supabase.from("quiz_progress").select("*", { count: "exact", head: true }),
        supabase.from("certification_attempts").select("*", { count: "exact", head: true }),
        supabase.from("user_badges").select("*", { count: "exact", head: true }),
      ]);

      return {
        totalUsers: profiles.count ?? 0,
        quizzesTaken: quizzes.count ?? 0,
        certAttempts: certAttempts.count ?? 0,
        badgesEarned: badges.count ?? 0,
      };
    },
  });
}

// ─── Activity feed ────────────────────────────────────────────────────────────

export function useAdminActivity(limit = 20) {
  return useQuery({
    queryKey: ["admin-activity", limit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("quiz_progress")
        .select("user_id, created_at, correct, xp_earned")
        .order("created_at", { ascending: false })
        .limit(limit);
      if (error) throw error;
      return data ?? [];
    },
  });
}

// ─── Leaderboard (admin view) ─────────────────────────────────────────────────

export function useAdminLeaderboard(limit = 10) {
  return useQuery({
    queryKey: ["admin-leaderboard", limit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("username, avatar, level, xp, streak")
        .order("xp", { ascending: false })
        .limit(limit);
      if (error) throw error;
      return data ?? [];
    },
  });
}

// ─── Certifications (admin view) ──────────────────────────────────────────────

export function useAdminCertifications() {
  return useQuery({
    queryKey: ["admin-certifications"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("certification_attempts")
        .select("passed, score, exam_id, created_at, user_id")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data ?? [];
    },
  });
}

// ─── User growth (for chart) ──────────────────────────────────────────────────

export function useUserGrowth() {
  return useQuery({
    queryKey: ["admin-user-growth"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("created_at")
        .order("created_at", { ascending: true });
      if (error) throw error;

      // Group by month
      const grouped: Record<string, number> = {};
      (data ?? []).forEach((p: { created_at: string }) => {
        const month = p.created_at.slice(0, 7);
        grouped[month] = (grouped[month] ?? 0) + 1;
      });

      return Object.entries(grouped).map(([month, count]) => ({
        month: new Date(month + "-01").toLocaleDateString("en", { month: "short", year: "2-digit" }),
        users: count,
      })).slice(-8);
    },
  });
}
