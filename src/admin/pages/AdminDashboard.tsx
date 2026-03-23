import { motion } from "framer-motion";
import { Users, Zap, Award, FileCheck, TrendingUp, Activity } from "lucide-react";
import { AdminStatCard } from "@/admin/components/AdminStatCard";
import { useAdminStats, useAdminLeaderboard, useUserGrowth } from "@/admin/hooks/useAdminData";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar
} from "recharts";

export default function AdminDashboard() {
  const { data: stats, isLoading: statsLoading } = useAdminStats();
  const { data: leaderboard, isLoading: lbLoading } = useAdminLeaderboard(8);
  const { data: growth, isLoading: growthLoading } = useUserGrowth();

  // Mock recent activity (augmented with cert data)
  const recentActivity = [
    { action: "New user signup", user: "shadow_coder", time: "2m ago", type: "signup" },
    { action: "Quiz completed", user: "neon_ninja", time: "5m ago", type: "quiz" },
    { action: "Certification passed", user: "apex_dev", time: "12m ago", type: "cert" },
    { action: "Badge earned", user: "cyber_wolf", time: "18m ago", type: "badge" },
    { action: "Level up", user: "code_samurai", time: "24m ago", type: "level" },
  ];

  const typeColors: Record<string, string> = {
    signup: "text-neon-green",
    quiz: "text-neon-cyan",
    cert: "text-accent",
    badge: "text-neon-orange",
    level: "text-neon-pink",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Welcome back — here's what's happening.</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statsLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))
        ) : (
          <>
            <AdminStatCard
              label="Total Users"
              value={stats?.totalUsers.toLocaleString() ?? "—"}
              icon={Users}
              color="cyan"
              delta="12%"
              deltaType="up"
              delay={0}
            />
            <AdminStatCard
              label="Quizzes Taken"
              value={stats?.quizzesTaken.toLocaleString() ?? "—"}
              icon={Zap}
              color="green"
              delta="8%"
              deltaType="up"
              delay={0.05}
            />
            <AdminStatCard
              label="Cert Attempts"
              value={stats?.certAttempts.toLocaleString() ?? "—"}
              icon={FileCheck}
              color="purple"
              delta="3%"
              deltaType="up"
              delay={0.1}
            />
            <AdminStatCard
              label="Badges Earned"
              value={stats?.badgesEarned.toLocaleString() ?? "—"}
              icon={Award}
              color="pink"
              delta="21%"
              deltaType="up"
              delay={0.15}
            />
          </>
        )}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* User growth */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="gradient-card border-border/50 p-5">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="h-4 w-4 text-neon-cyan" />
              <h3 className="font-display font-semibold text-foreground text-sm">User Growth</h3>
            </div>
            {growthLoading ? (
              <Skeleton className="h-44 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={176}>
                <AreaChart data={growth}>
                  <defs>
                    <linearGradient id="userGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(185,100%,50%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(185,100%,50%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,15%,18%)" />
                  <XAxis dataKey="month" tick={{ fill: "hsl(220,10%,55%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "hsl(220,10%,55%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: "hsl(220,18%,10%)", border: "1px solid hsl(220,15%,18%)", borderRadius: 8, fontSize: 12 }}
                    labelStyle={{ color: "hsl(180,10%,92%)" }}
                  />
                  <Area type="monotone" dataKey="users" stroke="hsl(185,100%,50%)" fill="url(#userGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </Card>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <Card className="gradient-card border-border/50 p-5">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="h-4 w-4 text-neon-green" />
              <h3 className="font-display font-semibold text-foreground text-sm">Recent Activity</h3>
            </div>
            <div className="space-y-3">
              {recentActivity.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.04 }}
                  className="flex items-center justify-between py-2 border-b border-border/30 last:border-0"
                >
                  <div>
                    <p className="text-sm text-foreground">{item.action}</p>
                    <p className={`text-xs font-mono ${typeColors[item.type]}`}>@{item.user}</p>
                  </div>
                  <span className="text-xs text-muted-foreground font-mono">{item.time}</span>
                </motion.div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Top Users */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="gradient-card border-border/50 p-5">
          <h3 className="font-display font-semibold text-foreground text-sm mb-4">Top Users by XP</h3>
          {lbLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-muted-foreground font-mono uppercase border-b border-border/50">
                    <th className="text-left py-2 pr-4">#</th>
                    <th className="text-left py-2 pr-4">User</th>
                    <th className="text-left py-2 pr-4">Level</th>
                    <th className="text-left py-2 pr-4">XP</th>
                    <th className="text-left py-2">Streak</th>
                  </tr>
                </thead>
                <tbody>
                  {(leaderboard ?? []).map((u: any, i: number) => (
                    <tr key={i} className="border-b border-border/20 last:border-0 hover:bg-secondary/20 transition-colors">
                      <td className="py-3 pr-4 text-muted-foreground font-mono">{i + 1}</td>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2">
                          <span className="text-base">{u.avatar}</span>
                          <span className="text-foreground font-medium">{u.username}</span>
                        </div>
                      </td>
                      <td className="py-3 pr-4 font-mono text-muted-foreground">{u.level}</td>
                      <td className="py-3 pr-4 font-mono text-neon-cyan">{u.xp.toLocaleString()}</td>
                      <td className="py-3 font-mono text-neon-orange">{u.streak}🔥</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  );
}
