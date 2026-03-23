import { motion } from "framer-motion";
import { Badge as BadgeType } from "@/data/mockData";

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

const BadgeCard = ({ badge }: { badge: BadgeType }) => (
  <motion.div
    whileHover={{ scale: 1.05, y: -4 }}
    className={`gradient-card rounded-lg p-4 border-2 ${rarityColors[badge.rarity]} ${!badge.earned ? "opacity-40 grayscale" : ""} text-center`}
  >
    <div className="text-4xl mb-2">{badge.icon}</div>
    <h4 className="font-display text-sm font-bold text-foreground">{badge.name}</h4>
    <p className="text-xs text-muted-foreground mt-1">{badge.description}</p>
    <span className={`inline-block mt-2 text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground`}>
      {rarityLabels[badge.rarity]}
    </span>
    {badge.earned && badge.earnedDate && (
      <p className="text-[10px] text-muted-foreground mt-1">Earned {badge.earnedDate}</p>
    )}
  </motion.div>
);

export default BadgeCard;
