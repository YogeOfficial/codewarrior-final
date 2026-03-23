import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { checkAllMilestones } from "@/lib/badgeAwarder";
import { useBadgeCelebration } from "@/contexts/BadgeCelebrationContext";
import { Award, Loader2 } from "lucide-react";

interface BadgeData {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: string;
  earned: boolean;
  earnedAt?: string;
}

const rarityColors: Record<string, string> = {
  common: "border-muted-foreground",
  rare: "border-neon-cyan glow-cyan",
  epic: "border-neon-purple glow-purple",
  legendary: "border-neon-orange",
};

const rarityLabels: Record<string, string> = {
  common: "Common",
  rare: "Rare",
  epic: "Epic",
  legendary: "Legendary",
};

const rarityOrder: Record<string, number> = { legendary: 0, epic: 1, rare: 2, common: 3 };

const Achievements = () => {
  const { user } = useAuth();
  const [badges, setBadges] = useState<BadgeData[]>([]);
  const [loading, setLoading] = useState(true);
  const { celebrateMultiple } = useBadgeCelebration();

  useEffect(() => {
    if (user) loadBadges();
  }, [user]);

  const loadBadges = async () => {
    // Run milestone checks first
    const newBadges = await checkAllMilestones(user!.id);
    if (newBadges.length > 0) {
      celebrateMultiple(newBadges);
    }

    // Load all badges
    const { data: allBadges } = await supabase.from("badges").select("*").order("name");

    // Load user's earned badges
    const { data: userBadges } = await supabase
      .from("user_badges")
      .select("badge_id, earned_at")
      .eq("user_id", user!.id);

    const earnedMap = new Map((userBadges || []).map((ub: any) => [ub.badge_id, ub.earned_at]));

    const merged: BadgeData[] = (allBadges || []).map((b: any) => ({
      id: b.id,
      name: b.name,
      description: b.description,
      icon: b.icon,
      rarity: b.rarity,
      earned: earnedMap.has(b.id),
      earnedAt: earnedMap.get(b.id),
    }));

    // Sort: earned first, then by rarity
    merged.sort((a, b) => {
      if (a.earned !== b.earned) return a.earned ? -1 : 1;
      return (rarityOrder[a.rarity] || 3) - (rarityOrder[b.rarity] || 3);
    });

    setBadges(merged);
    setLoading(false);
  };

  const earned = badges.filter(b => b.earned);
  const locked = badges.filter(b => !b.earned);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
        <Award className="h-8 w-8 text-neon-purple" /> Achievement Gallery
      </h1>
      <p className="text-muted-foreground">Collect them all! {earned.length}/{badges.length} earned</p>

      <div className="h-2 bg-secondary rounded-full overflow-hidden max-w-md">
        <div className="h-full xp-gradient rounded-full transition-all" style={{ width: `${badges.length > 0 ? (earned.length / badges.length) * 100 : 0}%` }} />
      </div>

      <h2 className="text-lg font-display font-bold text-foreground">🏆 Earned ({earned.length})</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {earned.map((b, i) => (
          <motion.div key={b.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
            <motion.div
              whileHover={{ scale: 1.05, y: -4 }}
              className={`gradient-card rounded-lg p-4 border-2 ${rarityColors[b.rarity]} text-center`}
            >
              <div className="text-4xl mb-2">{b.icon}</div>
              <h4 className="font-display text-sm font-bold text-foreground">{b.name}</h4>
              <p className="text-xs text-muted-foreground mt-1">{b.description}</p>
              <span className="inline-block mt-2 text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
                {rarityLabels[b.rarity]}
              </span>
              {b.earnedAt && (
                <p className="text-[10px] text-muted-foreground mt-1">
                  Earned {new Date(b.earnedAt).toLocaleDateString()}
                </p>
              )}
            </motion.div>
          </motion.div>
        ))}
        {earned.length === 0 && (
          <p className="text-sm text-muted-foreground col-span-full">Complete lessons and pass exams to earn badges!</p>
        )}
      </div>

      <h2 className="text-lg font-display font-bold text-foreground">🔒 Locked ({locked.length})</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {locked.map((b, i) => (
          <motion.div key={b.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
            <motion.div
              whileHover={{ scale: 1.02 }}
              className={`gradient-card rounded-lg p-4 border-2 ${rarityColors[b.rarity]} opacity-40 grayscale text-center`}
            >
              <div className="text-4xl mb-2">{b.icon}</div>
              <h4 className="font-display text-sm font-bold text-foreground">{b.name}</h4>
              <p className="text-xs text-muted-foreground mt-1">{b.description}</p>
              <span className="inline-block mt-2 text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
                {rarityLabels[b.rarity]}
              </span>
            </motion.div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Achievements;
