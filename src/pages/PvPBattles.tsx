import { motion, AnimatePresence } from "framer-motion";
import { Swords, Clock, Loader2, Users, Search, UserPlus, X, Send, Trophy } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useProfile } from "@/hooks/useProfile";
import { formatDistanceToNow } from "date-fns";
import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type BattleState = "idle" | "queuing" | "active";

const difficulties = ["beginner", "intermediate", "advanced"] as const;

const PvPBattles = () => {
  const { user } = useAuth();
  const { profile } = useProfile();
  const queryClient = useQueryClient();

  const [battleState, setBattleState] = useState<BattleState>("idle");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("beginner");
  const [activeBattle, setActiveBattle] = useState<any>(null);
  const [solution, setSolution] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showChallenge, setShowChallenge] = useState(false);
  const [challengeUsername, setChallengeUsername] = useState("");
  const [timeLeft, setTimeLeft] = useState(300);

  const { data: battles = [], isLoading } = useQuery({
    queryKey: ["pvp-battles", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("pvp_battles")
        .select("*")
        .or(`challenger_id.eq.${user.id},opponent_id.eq.${user.id}`)
        .order("created_at", { ascending: false })
        .limit(20);
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  // Listen for real-time battle updates
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel("pvp-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "pvp_battles" },
        (payload) => {
          const battle = payload.new as any;
          if (!battle) return;
          if (battle.challenger_id !== user.id && battle.opponent_id !== user.id) return;

          if (battle.status === "active" && battleState === "queuing") {
            setActiveBattle(battle);
            setBattleState("active");
            setTimeLeft(battle.time_limit_seconds || 300);
            toast.success("Opponent found! Battle started!");
          }

          if (battle.status === "completed") {
            const won = battle.winner_id === user.id;
            toast(won ? "🎉 You won the battle!" : "😤 You lost this round!", {
              description: `+${battle.challenger_id === user.id ? battle.challenger_xp : battle.opponent_xp} XP`,
            });
            setBattleState("idle");
            setActiveBattle(null);
            setSolution("");
            queryClient.invalidateQueries({ queryKey: ["pvp-battles"] });
          }

          if (battle.status === "pending" && battle.opponent_id === user.id) {
            toast("⚔️ You've been challenged!", {
              action: {
                label: "Accept",
                onClick: () => acceptChallenge(battle.id),
              },
            });
            queryClient.invalidateQueries({ queryKey: ["pvp-battles"] });
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "matchmaking_queue" },
        (payload) => {
          const entry = payload.new as any;
          if (entry.user_id === user.id && entry.status === "matched" && entry.matched_battle_id) {
            // Fetch the battle
            supabase
              .from("pvp_battles")
              .select("*")
              .eq("id", entry.matched_battle_id)
              .single()
              .then(({ data }) => {
                if (data) {
                  setActiveBattle(data);
                  setBattleState("active");
                  setTimeLeft(data.time_limit_seconds || 300);
                  toast.success("Opponent found! Battle started!");
                }
              });
          }
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user, battleState, queryClient]);

  // Countdown timer
  useEffect(() => {
    if (battleState !== "active" || timeLeft <= 0) return;
    const t = setInterval(() => setTimeLeft((p) => Math.max(0, p - 1)), 1000);
    return () => clearInterval(t);
  }, [battleState, timeLeft]);

  const joinQueue = async () => {
    if (!user) return;
    setBattleState("queuing");
    try {
      const { data, error } = await supabase.functions.invoke("matchmaking", {
        body: { action: "join_queue", difficulty: selectedDifficulty },
      });
      if (error) throw error;
      if (data.matched && data.battle) {
        setActiveBattle(data.battle);
        setBattleState("active");
        setTimeLeft(data.battle.time_limit_seconds || 300);
        toast.success("Opponent found! Battle started!");
      }
    } catch (err: any) {
      toast.error("Failed to join queue");
      setBattleState("idle");
    }
  };

  const leaveQueue = async () => {
    await supabase.functions.invoke("matchmaking", {
      body: { action: "leave_queue" },
    });
    setBattleState("idle");
  };

  const challengeUser = async () => {
    if (!challengeUsername.trim()) return;
    try {
      const { data, error } = await supabase.functions.invoke("matchmaking", {
        body: { action: "challenge_user", opponent_username: challengeUsername.trim(), difficulty: selectedDifficulty },
      });
      if (error) throw error;
      if (data.error) { toast.error(data.error); return; }
      toast.success(`Challenge sent to ${challengeUsername}!`);
      setChallengeUsername("");
      setShowChallenge(false);
      queryClient.invalidateQueries({ queryKey: ["pvp-battles"] });
    } catch {
      toast.error("Failed to send challenge");
    }
  };

  const acceptChallenge = async (battleId: string) => {
    const { data, error } = await supabase.functions.invoke("matchmaking", {
      body: { action: "accept_challenge", battle_id: battleId },
    });
    if (!error) {
      const { data: battle } = await supabase
        .from("pvp_battles")
        .select("*")
        .eq("id", battleId)
        .single();
      if (battle) {
        setActiveBattle(battle);
        setBattleState("active");
        setTimeLeft(battle.time_limit_seconds || 300);
      }
    }
  };

  const submitSolution = async () => {
    if (!activeBattle || !solution.trim()) return;
    setSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke("matchmaking", {
        body: { action: "submit_solution", battle_id: activeBattle.id, solution: solution.trim() },
      });
      if (error) throw error;
      if (data.completed) {
        toast.success("Battle complete!");
        setBattleState("idle");
        setActiveBattle(null);
        setSolution("");
        queryClient.invalidateQueries({ queryKey: ["pvp-battles"] });
      } else {
        toast.success("Solution submitted! Waiting for opponent...");
      }
    } catch {
      toast.error("Failed to submit solution");
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  const pendingChallenges = battles.filter(
    (b: any) => b.status === "pending" && b.opponent_id === user?.id
  );

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
        <Swords className="h-8 w-8 text-neon-pink" /> PvP Coding Battles
      </h1>
      <p className="text-muted-foreground">Challenge other warriors in real-time coding duels</p>

      {/* Pending challenges */}
      <AnimatePresence>
        {pendingChallenges.map((b: any) => (
          <motion.div
            key={b.id}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="gradient-card rounded-xl p-4 ring-1 ring-neon-yellow/30"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Swords className="h-5 w-5 text-neon-yellow" />
                <span className="text-sm font-display text-foreground">
                  Incoming challenge! ({b.difficulty})
                </span>
              </div>
              <Button size="sm" onClick={() => acceptChallenge(b.id)} className="bg-primary text-primary-foreground font-display">
                Accept ⚔️
              </Button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Active Battle View */}
      {battleState === "active" && activeBattle && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="gradient-card rounded-xl p-6 glow-green ring-1 ring-primary/30"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-display font-bold text-foreground">{activeBattle.challenge_title}</h2>
              <span className="text-xs font-mono text-muted-foreground">{activeBattle.difficulty}</span>
            </div>
            <div className={`flex items-center gap-2 text-lg font-mono font-bold ${timeLeft < 60 ? "text-destructive animate-pulse" : "text-primary"}`}>
              <Clock className="h-5 w-5" />
              {formatTime(timeLeft)}
            </div>
          </div>

          <div className="bg-secondary rounded-lg p-4 mb-4 text-sm text-foreground font-mono">
            {activeBattle.challenge_code}
          </div>

          <textarea
            value={solution}
            onChange={(e) => setSolution(e.target.value)}
            placeholder="// Write your solution here..."
            className="w-full h-48 bg-background border border-border rounded-lg p-4 font-mono text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none placeholder:text-muted-foreground"
          />

          <div className="flex gap-3 mt-4">
            <Button
              onClick={submitSolution}
              disabled={submitting || !solution.trim()}
              className="bg-primary text-primary-foreground font-display font-bold glow-green"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
              Submit Solution
            </Button>
          </div>
        </motion.div>
      )}

      {/* Matchmaking / Idle view */}
      {battleState !== "active" && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="gradient-card rounded-xl p-8 text-center glow-purple"
        >
          <Swords className="h-16 w-16 mx-auto text-neon-pink mb-4" />
          <h2 className="text-2xl font-display font-bold text-foreground mb-2">
            {battleState === "queuing" ? "Searching for opponent..." : "Ready for Battle?"}
          </h2>
          <p className="text-muted-foreground mb-6">
            {battleState === "queuing"
              ? "Stay on this page — you'll be matched automatically"
              : "Get matched or challenge a friend to a coding duel"}
          </p>

          {battleState === "idle" && (
            <>
              <div className="flex justify-center gap-3 mb-6">
                {difficulties.map((d) => (
                  <button
                    key={d}
                    onClick={() => setSelectedDifficulty(d)}
                    className={`px-4 py-2 rounded-lg font-display text-sm border transition-colors capitalize ${
                      selectedDifficulty === d
                        ? "bg-primary/20 border-primary text-primary"
                        : "bg-secondary text-secondary-foreground border-border hover:border-primary/50"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>

              <div className="flex justify-center gap-3">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={joinQueue}
                  className="bg-primary text-primary-foreground px-8 py-3 rounded-lg font-display font-bold glow-green text-lg flex items-center gap-2"
                >
                  <Search className="h-5 w-5" /> Find Opponent
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowChallenge(!showChallenge)}
                  className="bg-secondary text-secondary-foreground px-6 py-3 rounded-lg font-display font-bold flex items-center gap-2 border border-border"
                >
                  <UserPlus className="h-5 w-5" /> Challenge Friend
                </motion.button>
              </div>

              <AnimatePresence>
                {showChallenge && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 flex justify-center gap-2"
                  >
                    <Input
                      placeholder="Enter username..."
                      value={challengeUsername}
                      onChange={(e) => setChallengeUsername(e.target.value)}
                      className="max-w-xs bg-background"
                      onKeyDown={(e) => e.key === "Enter" && challengeUser()}
                    />
                    <Button onClick={challengeUser} disabled={!challengeUsername.trim()} className="bg-primary text-primary-foreground">
                      Send ⚔️
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}

          {battleState === "queuing" && (
            <div className="space-y-4">
              <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
              <p className="text-sm text-muted-foreground font-mono">
                Searching for {selectedDifficulty} opponents...
              </p>
              <Button variant="outline" onClick={leaveQueue} className="font-display">
                <X className="h-4 w-4 mr-2" /> Cancel
              </Button>
            </div>
          )}
        </motion.div>
      )}

      {/* Battle history */}
      <div className="gradient-card rounded-xl p-6">
        <h3 className="font-display font-bold text-foreground mb-4 flex items-center gap-2">
          <Trophy className="h-5 w-5 text-neon-yellow" /> Battle History
        </h3>
        {isLoading ? (
          <div className="flex justify-center py-4">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
          </div>
        ) : battles.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No battles yet. Find an opponent to start!
          </p>
        ) : (
          <div className="space-y-3">
            {battles.map((b: any) => {
              const won = b.winner_id === user?.id;
              const xp = b.challenger_id === user?.id ? b.challenger_xp : b.opponent_xp;
              return (
                <div
                  key={b.id}
                  className="flex items-center justify-between py-3 px-3 rounded-lg bg-secondary/50"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs font-mono px-2 py-0.5 rounded ${
                        b.status === "completed"
                          ? won
                            ? "bg-primary/20 text-primary"
                            : "bg-destructive/20 text-destructive"
                          : b.status === "active"
                          ? "bg-neon-cyan/20 text-neon-cyan"
                          : "bg-neon-yellow/20 text-neon-yellow"
                      }`}
                    >
                      {b.status === "completed" ? (won ? "Won" : "Lost") : b.status}
                    </span>
                    <div>
                      <span className="text-sm text-foreground font-display">
                        {b.challenge_title || b.difficulty}
                      </span>
                      <span className="text-xs text-muted-foreground ml-2 capitalize">{b.difficulty}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    {xp > 0 && <span className="text-primary font-mono">+{xp} XP</span>}
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDistanceToNow(new Date(b.created_at), { addSuffix: true })}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default PvPBattles;
