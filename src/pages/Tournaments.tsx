import { motion } from "framer-motion";
import { Medal, Clock, Users, Zap, Trophy, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

const statusColors: Record<string, string> = {
  live: "bg-primary/20 text-primary",
  upcoming: "bg-neon-cyan/20 text-neon-cyan",
  completed: "bg-muted text-muted-foreground",
};

const Tournaments = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: tournaments = [], isLoading } = useQuery({
    queryKey: ["tournaments"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tournaments")
        .select("*, tournament_participants(count)")
        .order("starts_at", { ascending: true });
      if (error) throw error;
      return data || [];
    },
  });

  const { data: myRegistrations = [] } = useQuery({
    queryKey: ["my-tournament-registrations", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data } = await supabase
        .from("tournament_participants")
        .select("tournament_id")
        .eq("user_id", user.id);
      return (data || []).map((d: any) => d.tournament_id);
    },
    enabled: !!user,
  });

  const joinTournament = async (tournamentId: string) => {
    if (!user) { toast.error("Please log in"); return; }
    const { error } = await supabase.from("tournament_participants").insert({
      tournament_id: tournamentId,
      user_id: user.id,
    });
    if (error) {
      toast.error(error.message.includes("duplicate") ? "Already registered!" : "Failed to join");
      return;
    }
    toast.success("Registered for tournament!");
    queryClient.invalidateQueries({ queryKey: ["tournaments"] });
    queryClient.invalidateQueries({ queryKey: ["my-tournament-registrations"] });
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
        <Medal className="h-8 w-8 text-neon-yellow" /> Coding Tournaments
      </h1>
      <p className="text-muted-foreground">Weekly competitions to test your skills</p>

      {tournaments.length === 0 ? (
        <div className="gradient-card rounded-xl p-8 text-center">
          <p className="text-muted-foreground">No tournaments available. Check back soon!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {tournaments.map((t: any, i: number) => {
            const participantCount = t.tournament_participants?.[0]?.count || 0;
            const isRegistered = myRegistrations.includes(t.id);
            const timeLabel = t.status === "live"
              ? `Ends ${formatDistanceToNow(new Date(t.ends_at), { addSuffix: true })}`
              : t.status === "upcoming"
              ? `Starts ${formatDistanceToNow(new Date(t.starts_at), { addSuffix: true })}`
              : "Ended";

            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`gradient-card rounded-xl p-6 ${t.status === "live" ? "glow-green ring-1 ring-primary/30" : ""}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <Trophy className="h-6 w-6 text-neon-yellow" />
                    <div>
                      <h3 className="font-display font-bold text-foreground">{t.title}</h3>
                      <span className="text-xs text-muted-foreground font-mono">{t.difficulty}</span>
                    </div>
                  </div>
                  <span className={`text-xs font-mono px-3 py-1 rounded-full uppercase ${statusColors[t.status] || ""}`}>
                    {t.status === "live" && "● "}{t.status}
                  </span>
                </div>
                <div className="flex items-center gap-6 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><Users className="h-4 w-4" /> {participantCount}/{t.max_participants}</span>
                  <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {timeLabel}</span>
                  <span className="flex items-center gap-1"><Zap className="h-4 w-4 text-primary" /> {t.prize}</span>
                </div>
                {t.status !== "completed" && (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    onClick={() => !isRegistered && joinTournament(t.id)}
                    disabled={isRegistered}
                    className={`mt-4 px-5 py-2 rounded-lg font-display font-bold text-sm ${
                      isRegistered
                        ? "bg-secondary text-muted-foreground cursor-default"
                        : t.status === "live"
                        ? "bg-primary text-primary-foreground glow-green"
                        : "bg-secondary text-secondary-foreground"
                    }`}
                  >
                    {isRegistered ? "✓ Registered" : t.status === "live" ? "Join Now" : "Register"}
                  </motion.button>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Tournaments;
