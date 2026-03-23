import { motion } from "framer-motion";
import { Award, Star, Users, Trophy } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AdminStatCard } from "@/admin/components/AdminStatCard";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

function useUserBadgeStats() {
  return useQuery({
    queryKey: ["admin-badge-stats"],
    queryFn: async () => {
      // Get badges with how many users earned each
      const [{ data: badges }, { data: userBadges }] = await Promise.all([
        supabase.from("badges").select("*"),
        supabase.from("user_badges").select("badge_id"),
      ]);

      const earnCounts: Record<string, number> = {};
      (userBadges ?? []).forEach((ub: any) => {
        earnCounts[ub.badge_id] = (earnCounts[ub.badge_id] ?? 0) + 1;
      });

      return (badges ?? []).map((b: any) => ({
        ...b,
        earnedCount: earnCounts[b.id] ?? 0,
      })).sort((a: any, b: any) => b.earnedCount - a.earnedCount);
    },
  });
}

const rarityColor: Record<string, string> = {
  common: "text-muted-foreground border-border bg-secondary/20",
  rare: "text-neon-cyan border-neon-cyan/30 bg-neon-cyan/5",
  epic: "text-accent border-accent/30 bg-accent/5",
  legendary: "text-neon-orange border-neon-orange/30 bg-neon-orange/5",
};

export default function AdminAchievements() {
  const { data: badgeStats, isLoading } = useUserBadgeStats();

  const totalEarned = badgeStats?.reduce((s: number, b: any) => s + b.earnedCount, 0) ?? 0;
  const legendaryCount = badgeStats?.filter((b: any) => b.rarity === "legendary").length ?? 0;
  const mostEarned = badgeStats?.[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Achievements</h1>
        <p className="text-sm text-muted-foreground mt-1">Overview of all badges and their acquisition rates.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <AdminStatCard label="Total Badges" value={badgeStats?.length ?? "—"} icon={Award} color="cyan" delay={0} />
        <AdminStatCard label="Total Earned" value={totalEarned.toLocaleString()} icon={Trophy} color="green" delay={0.05} />
        <AdminStatCard label="Legendary" value={legendaryCount} icon={Star} color="orange" delay={0.1} />
        <AdminStatCard label="Most Earned" value={mostEarned?.icon ?? "—"} icon={Users} color="pink" delay={0.15} />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(badgeStats ?? []).map((badge: any, i: number) => (
            <motion.div
              key={badge.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className={`rounded-xl border p-4 ${rarityColor[badge.rarity] ?? "border-border"}`}
            >
              <div className="flex items-start justify-between mb-3">
                <span className="text-3xl">{badge.icon}</span>
                <Badge variant="outline" className={`text-[10px] uppercase ${rarityColor[badge.rarity]}`}>
                  {badge.rarity}
                </Badge>
              </div>
              <h3 className="font-display font-semibold text-foreground">{badge.name}</h3>
              <p className="text-xs text-muted-foreground mt-1 mb-3 line-clamp-2">{badge.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground font-mono">Earned by</span>
                <span className="text-sm font-display font-bold text-foreground">
                  {badge.earnedCount.toLocaleString()} users
                </span>
              </div>
              {/* Relative bar */}
              <div className="mt-2 h-1.5 bg-black/20 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${Math.min(100, (badge.earnedCount / (badgeStats?.[0]?.earnedCount || 1)) * 100)}%`,
                    background: badge.rarity === "legendary"
                      ? "hsl(25,100%,55%)"
                      : badge.rarity === "epic"
                      ? "hsl(270,80%,60%)"
                      : badge.rarity === "rare"
                      ? "hsl(185,100%,50%)"
                      : "hsl(220,10%,55%)",
                  }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
