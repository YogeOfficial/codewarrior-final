import { useState } from "react";
import { motion } from "framer-motion";
import { Activity, Zap, CheckCircle2, XCircle, RefreshCcw } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminStatCard } from "@/admin/components/AdminStatCard";

function useActivityLog(limit = 50) {
  return useQuery({
    queryKey: ["admin-activity-log", limit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("quiz_progress")
        .select("user_id, created_at, correct, xp_earned, question_id")
        .order("created_at", { ascending: false })
        .limit(limit);
      if (error) throw error;
      return data ?? [];
    },
    refetchInterval: 30000,
  });
}

export default function AdminActivity() {
  const { data: activity, isLoading, refetch } = useActivityLog();

  const correct = activity?.filter((a: any) => a.correct).length ?? 0;
  const incorrect = (activity?.length ?? 0) - correct;
  const totalXp = activity?.reduce((s: number, a: any) => s + (a.xp_earned ?? 0), 0) ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Activity Log</h1>
          <p className="text-sm text-muted-foreground mt-1">Real-time platform activity feed.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} className="gap-2 border-border/50">
          <RefreshCcw className="h-3.5 w-3.5" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <AdminStatCard label="Events" value={activity?.length ?? "—"} icon={Activity} color="cyan" delay={0} />
        <AdminStatCard label="Correct" value={correct} icon={CheckCircle2} color="green" delay={0.05} />
        <AdminStatCard label="Incorrect" value={incorrect} icon={XCircle} color="pink" delay={0.1} />
        <AdminStatCard label="XP Awarded" value={totalXp.toLocaleString()} icon={Zap} color="orange" delay={0.15} />
      </div>

      <Card className="gradient-card border-border/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-secondary/20">
                {["User ID", "Question", "Result", "XP Earned", "Time"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs text-muted-foreground font-mono uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading
                ? Array.from({ length: 10 }).map((_, i) => (
                    <tr key={i} className="border-b border-border/20">
                      {Array.from({ length: 5 }).map((_, j) => (
                        <td key={j} className="px-4 py-3"><Skeleton className="h-4 w-full" /></td>
                      ))}
                    </tr>
                  ))
                : (activity ?? []).map((item: any, i: number) => (
                    <motion.tr
                      key={i}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.01 }}
                      className="border-b border-border/20 last:border-0 hover:bg-secondary/20 transition-colors"
                    >
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{item.user_id?.slice(0, 12)}…</td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{item.question_id?.slice(0, 12)}…</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={item.correct ? "text-neon-green border-neon-green/30" : "text-destructive border-destructive/30"}>
                          {item.correct ? "✓ Correct" : "✗ Wrong"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 font-mono text-neon-cyan">+{item.xp_earned ?? 0}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground font-mono">
                        {new Date(item.created_at).toLocaleString()}
                      </td>
                    </motion.tr>
                  ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
