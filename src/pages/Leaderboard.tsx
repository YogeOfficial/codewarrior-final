import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Trophy, Flame, Crown, Loader2 } from "lucide-react";

interface PlayerEntry {
  user_id: string;
  username: string;
  avatar: string;
  level: number;
  xp: number;
  streak: number;
  rank: string;
}

const Leaderboard = () => {
  const { user } = useAuth();
  const [players, setPlayers] = useState<PlayerEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const medals = ["🥇", "🥈", "🥉"];

  const fetchLeaderboard = async () => {
    const { data, error } = await supabase
      .from("profiles")
      .select("user_id, username, avatar, level, xp, streak, rank")
      .order("level", { ascending: false })
      .order("xp", { ascending: false })
      .limit(50);

    if (!error && data) setPlayers(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchLeaderboard();

    const channel = supabase
      .channel("leaderboard-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, () => {
        fetchLeaderboard();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const top3 = players.slice(0, 3);
  const podiumOrder = top3.length >= 3 ? [top3[1], top3[0], top3[2]] : top3;

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
        <Trophy className="h-8 w-8 text-neon-yellow" /> Leaderboard
      </h1>
      <p className="text-sm text-muted-foreground">Live rankings — updates in real time</p>

      {/* Top 3 Podium */}
      {top3.length >= 3 && (
        <div className="grid grid-cols-3 gap-4">
          {podiumOrder.map((p, i) => {
            const actualRank = i === 0 ? 2 : i === 1 ? 1 : 3;
            return (
              <motion.div
                key={p.user_id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`gradient-card rounded-xl p-5 text-center ${
                  actualRank === 1 ? "glow-cyan ring-1 ring-neon-yellow/30 md:-mt-4" : ""
                }`}
              >
                <div className="text-4xl mb-2">{medals[actualRank - 1]}</div>
                <div className="text-3xl mb-1">{p.avatar}</div>
                <h3 className="font-display font-bold text-foreground text-sm">{p.username}</h3>
                <p className="text-xs text-muted-foreground font-mono">LVL {p.level} • {p.rank}</p>
                <p className="text-lg font-display font-bold text-primary mt-1">{p.xp.toLocaleString()} XP</p>
                <div className="flex items-center justify-center gap-1 text-neon-orange mt-1">
                  <Flame className="h-3 w-3" />
                  <span className="text-xs font-mono">{p.streak} day streak</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Full List */}
      <div className="gradient-card rounded-xl overflow-hidden">
        <div className="grid grid-cols-[3rem_1fr_4rem_5rem_3rem] gap-2 p-3 text-xs font-mono text-muted-foreground border-b border-border uppercase tracking-wider">
          <span>#</span><span>Player</span><span>Level</span><span>XP</span><span><Flame className="h-3 w-3 inline" /></span>
        </div>
        {players.map((p, i) => (
          <motion.div
            key={p.user_id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03 }}
            className={`grid grid-cols-[3rem_1fr_4rem_5rem_3rem] gap-2 p-3 items-center text-sm border-b border-border last:border-0 ${
              p.user_id === user?.id ? "bg-primary/10" : "hover:bg-secondary/50"
            }`}
          >
            <span className="font-display font-bold text-muted-foreground">
              {i < 3 ? medals[i] : i + 1}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-lg">{p.avatar}</span>
              <span className="font-body font-semibold text-foreground">
                {p.username}
                {i === 0 && <Crown className="h-3 w-3 text-neon-yellow inline ml-1" />}
                {p.user_id === user?.id && <span className="text-xs text-primary ml-1">(You)</span>}
              </span>
            </div>
            <span className="font-mono text-muted-foreground">{p.level}</span>
            <span className="font-mono text-primary font-bold">{p.xp.toLocaleString()}</span>
            <span className="font-mono text-neon-orange">{p.streak}</span>
          </motion.div>
        ))}
        {players.length === 0 && (
          <div className="p-8 text-center text-muted-foreground text-sm">
            No players yet. Be the first to earn XP!
          </div>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;
