import { motion } from "framer-motion";
import { BarChart3, TrendingUp, Target, Users } from "lucide-react";
import { useAdminStats, useUserGrowth, useAdminCertifications } from "@/admin/hooks/useAdminData";
import { AdminStatCard } from "@/admin/components/AdminStatCard";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

const CHART_COLORS = [
  "hsl(185,100%,50%)",
  "hsl(160,100%,45%)",
  "hsl(270,80%,60%)",
  "hsl(330,90%,60%)",
  "hsl(25,100%,55%)",
];

const mockEngagement = [
  { day: "Mon", quizzes: 420, lessons: 280 },
  { day: "Tue", quizzes: 530, lessons: 320 },
  { day: "Wed", quizzes: 390, lessons: 260 },
  { day: "Thu", quizzes: 610, lessons: 410 },
  { day: "Fri", quizzes: 480, lessons: 370 },
  { day: "Sat", quizzes: 720, lessons: 520 },
  { day: "Sun", quizzes: 560, lessons: 430 },
];

const mockLanguageDist = [
  { name: "Python", value: 32 },
  { name: "JavaScript", value: 28 },
  { name: "TypeScript", value: 18 },
  { name: "Rust", value: 12 },
  { name: "Go", value: 10 },
];

export default function AdminAnalytics() {
  const { data: stats, isLoading: statsLoading } = useAdminStats();
  const { data: growth, isLoading: growthLoading } = useUserGrowth();
  const { data: certs, isLoading: certsLoading } = useAdminCertifications();

  const passRate = certs
    ? Math.round((certs.filter((c: any) => c.passed).length / (certs.length || 1)) * 100)
    : 0;

  const avgScore = certs?.length
    ? Math.round(certs.reduce((sum: number, c: any) => sum + c.score, 0) / certs.length)
    : 0;

  const tooltipStyle = {
    contentStyle: { background: "hsl(220,18%,10%)", border: "1px solid hsl(220,15%,18%)", borderRadius: 8, fontSize: 12 },
    labelStyle: { color: "hsl(180,10%,92%)" },
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Analytics</h1>
        <p className="text-sm text-muted-foreground mt-1">Platform-wide metrics and trends.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statsLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)
        ) : (
          <>
            <AdminStatCard label="Total Users" value={stats?.totalUsers ?? "—"} icon={Users} color="cyan" delay={0} />
            <AdminStatCard label="Pass Rate" value={`${passRate}%`} icon={Target} color="green" delta="5%" deltaType="up" delay={0.05} />
            <AdminStatCard label="Avg Score" value={`${avgScore}%`} icon={BarChart3} color="purple" delay={0.1} />
            <AdminStatCard label="Cert Attempts" value={stats?.certAttempts ?? "—"} icon={TrendingUp} color="pink" delta="12%" deltaType="up" delay={0.15} />
          </>
        )}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* User growth */}
        <motion.div className="lg:col-span-2" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="gradient-card border-border/50 p-5">
            <h3 className="font-display font-semibold text-foreground text-sm mb-4">User Growth Over Time</h3>
            {growthLoading ? <Skeleton className="h-52 w-full" /> : (
              <ResponsiveContainer width="100%" height={208}>
                <AreaChart data={growth}>
                  <defs>
                    <linearGradient id="growthGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(185,100%,50%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(185,100%,50%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,15%,18%)" />
                  <XAxis dataKey="month" tick={{ fill: "hsl(220,10%,55%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "hsl(220,10%,55%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip {...tooltipStyle} />
                  <Area type="monotone" dataKey="users" stroke="hsl(185,100%,50%)" fill="url(#growthGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </Card>
        </motion.div>

        {/* Language distribution */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <Card className="gradient-card border-border/50 p-5">
            <h3 className="font-display font-semibold text-foreground text-sm mb-4">Language Distribution</h3>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie
                  data={mockLanguageDist}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {mockLanguageDist.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip {...tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-2 space-y-1">
              {mockLanguageDist.map((item, i) => (
                <div key={i} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <div className="h-2 w-2 rounded-full" style={{ background: CHART_COLORS[i] }} />
                    <span className="text-muted-foreground">{item.name}</span>
                  </div>
                  <span className="font-mono text-foreground">{item.value}%</span>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Charts row 2 */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <Card className="gradient-card border-border/50 p-5">
          <h3 className="font-display font-semibold text-foreground text-sm mb-4">Weekly Engagement</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={mockEngagement} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,15%,18%)" />
              <XAxis dataKey="day" tick={{ fill: "hsl(220,10%,55%)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "hsl(220,10%,55%)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip {...tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 12, color: "hsl(220,10%,55%)" }} />
              <Bar dataKey="quizzes" fill="hsl(185,100%,50%)" radius={[3, 3, 0, 0]} />
              <Bar dataKey="lessons" fill="hsl(270,80%,60%)" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </motion.div>
    </div>
  );
}
