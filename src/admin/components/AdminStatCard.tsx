import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface AdminStatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color: "cyan" | "green" | "purple" | "pink" | "orange";
  delta?: string;
  deltaType?: "up" | "down" | "neutral";
  delay?: number;
}

const colorMap = {
  cyan: "text-neon-cyan bg-neon-cyan/10 border-neon-cyan/20",
  green: "text-neon-green bg-neon-green/10 border-neon-green/20",
  purple: "text-accent bg-accent/10 border-accent/20",
  pink: "text-neon-pink bg-neon-pink/10 border-neon-pink/20",
  orange: "text-neon-orange bg-neon-orange/10 border-neon-orange/20",
};

export function AdminStatCard({
  label, value, icon: Icon, color, delta, deltaType = "neutral", delay = 0,
}: AdminStatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
      className="gradient-card rounded-xl p-5 border border-border/50 hover:border-border transition-colors"
    >
      <div className="flex items-start justify-between mb-3">
        <div className={cn("h-9 w-9 rounded-lg flex items-center justify-center border", colorMap[color])}>
          <Icon className="h-4.5 w-4.5" />
        </div>
        {delta && (
          <span className={cn(
            "text-xs font-mono px-1.5 py-0.5 rounded",
            deltaType === "up" ? "text-neon-green bg-neon-green/10" :
            deltaType === "down" ? "text-destructive bg-destructive/10" :
            "text-muted-foreground bg-secondary"
          )}>
            {deltaType === "up" ? "↑" : deltaType === "down" ? "↓" : "→"} {delta}
          </span>
        )}
      </div>
      <p className="text-2xl font-display font-bold text-foreground">{value}</p>
      <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider mt-1">{label}</p>
    </motion.div>
  );
}
