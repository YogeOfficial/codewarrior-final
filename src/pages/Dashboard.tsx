import { motion } from "framer-motion";
import { useProfile } from "@/hooks/useProfile";
import { useUserProgress } from "@/hooks/useUserProgress";
import XPBar from "@/components/XPBar";
import StatCard from "@/components/StatCard";
import { Zap, Trophy, Target, Flame, Calendar, TrendingUp, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const { profile, quizStats, xpToNext, loading } = useProfile();
  const { progress, loading: progressLoading } = useUserProgress();
  const navigate = useNavigate();

  if (loading || progressLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!profile) {
    return <div className="p-6 text-muted-foreground">Profile not found.</div>;
  }

  const programmingLangs = progress.filter((p) =>
    ["JavaScript", "Python", "Java", "C#", "PHP"].includes(p.language)
  );
  const databases = progress.filter((p) =>
    ["MongoDB", "MySQL", "PostgreSQL", "Redis"].includes(p.language)
  );

  return (
    <div className="p-6 space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-3xl font-display font-bold text-foreground mb-1">Dashboard</h1>
        <p className="text-muted-foreground">Track your coding journey</p>
      </motion.div>

      {/* XP Bar */}
      <motion.div className="gradient-card rounded-xl p-6 glow-green" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-4 mb-4">
          <span className="text-5xl">{profile.avatar}</span>
          <div>
            <h2 className="text-xl font-display font-bold text-foreground">{profile.username}</h2>
            <p className="text-sm text-primary font-mono">{profile.rank}</p>
          </div>
        </div>
        <XPBar current={profile.xp} max={xpToNext} level={profile.level} size="lg" />
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={<Zap className="h-5 w-5 text-primary" />} label="Total XP" value={profile.xp.toLocaleString()} />
        <StatCard icon={<Trophy className="h-5 w-5 text-neon-yellow" />} label="Level" value={profile.level} />
        <StatCard icon={<Target className="h-5 w-5 text-neon-cyan" />} label="Quizzes Done" value={quizStats.completed} />
        <StatCard icon={<Flame className="h-5 w-5 text-neon-orange" />} label="Streak" value={`${profile.streak} days`} />
      </div>

      {/* Programming Languages Progress */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-5 w-5 text-primary" />
          <h3 className="text-xl font-display font-bold text-foreground">Programming Languages</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {programmingLangs.map((p, i) => (
            <motion.div
              key={p.language}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ scale: 1.02, y: -4 }}
              className="gradient-card rounded-xl p-5 cursor-pointer"
              onClick={() => navigate(`/quiz?lang=${p.language}`)}
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl">{p.icon}</span>
                <div className="min-w-0 flex-1">
                  <h4 className="font-display font-bold text-foreground truncate">{p.language}</h4>
                  <span className="text-xs text-muted-foreground font-mono">All Levels</span>
                </div>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground mb-1">
                <span>{p.completed_lessons}/{p.total_lessons} lessons</span>
                <span>{p.progress}%</span>
              </div>
              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <motion.div
                  className="h-full xp-gradient rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${p.progress}%` }}
                  transition={{ duration: 0.8, delay: i * 0.05 + 0.2 }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Databases Progress */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-5 w-5 text-neon-cyan" />
          <h3 className="text-xl font-display font-bold text-foreground">Databases</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {databases.map((p, i) => (
            <motion.div
              key={p.language}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ scale: 1.02, y: -4 }}
              className="gradient-card rounded-xl p-5 cursor-pointer"
              onClick={() => navigate(`/quiz?lang=${p.language}`)}
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl">{p.icon}</span>
                <div className="min-w-0 flex-1">
                  <h4 className="font-display font-bold text-foreground truncate">{p.language}</h4>
                  <span className="text-xs text-muted-foreground font-mono">All Levels</span>
                </div>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground mb-1">
                <span>{p.completed_lessons}/{p.total_lessons} lessons</span>
                <span>{p.progress}%</span>
              </div>
              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <motion.div
                  className="h-full xp-gradient rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${p.progress}%` }}
                  transition={{ duration: 0.8, delay: i * 0.05 + 0.2 }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Weekly Goals */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="gradient-card rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="h-5 w-5 text-neon-purple" />
            <h3 className="font-display font-bold text-foreground">Weekly Goals</h3>
          </div>
          <div className="space-y-4">
            {[
              { label: "Complete 5 quizzes", done: Math.min(quizStats.completed, 5), total: 5 },
              { label: "Earn 500 XP", done: Math.min(profile.xp, 500), total: 500 },
              { label: "7-day streak", done: Math.min(profile.streak, 7), total: 7 },
            ].map((goal, i) => (
              <div key={i}>
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span>{goal.label}</span>
                  <span>{goal.done}/{goal.total}</span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full xp-gradient rounded-full" style={{ width: `${(goal.done / goal.total) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
