import { motion } from "framer-motion";
import { Flame, Gift, Check, Loader2 } from "lucide-react";
import { useProfile } from "@/hooks/useProfile";

const streakRewards = [
  { day: 3, reward: "50 XP Bonus", icon: "⚡" },
  { day: 7, reward: "Rare Badge", icon: "🏅" },
  { day: 14, reward: "200 XP Bonus", icon: "💎" },
  { day: 21, reward: "Epic Badge", icon: "🔥" },
  { day: 30, reward: "Streak Master Badge", icon: "👑" },
  { day: 60, reward: "Legendary Badge", icon: "🌟" },
  { day: 100, reward: "1000 XP + Title", icon: "🏆" },
];

const StreakRewards = () => {
  const { profile, loading } = useProfile();

  if (loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  const streak = profile?.streak || 0;

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
        <Flame className="h-8 w-8 text-neon-orange" /> Streak Rewards
      </h1>
      <p className="text-muted-foreground">
        Current streak: <span className="text-neon-orange font-display font-bold">{streak} days</span>
      </p>

      <div className="space-y-3">
        {streakRewards.map((sr, i) => {
          const reached = streak >= sr.day;
          return (
            <motion.div
              key={sr.day}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`gradient-card rounded-xl p-5 flex items-center gap-4 ${reached ? "glow-green ring-1 ring-primary/30" : "opacity-40"}`}
            >
              <span className="text-3xl">{sr.icon}</span>
              <div className="flex-1">
                <h3 className="font-display font-bold text-foreground">Day {sr.day}</h3>
                <p className="text-sm text-muted-foreground">{sr.reward}</p>
              </div>
              {reached ? (
                <span className="flex items-center gap-1 text-xs text-primary font-mono"><Check className="h-4 w-4" /> Unlocked</span>
              ) : (
                <span className="text-xs text-muted-foreground font-mono">{sr.day - streak} days left</span>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default StreakRewards;
