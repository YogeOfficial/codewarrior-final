import { motion } from "framer-motion";

interface XPBarProps {
  current: number;
  max: number;
  level: number;
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
}

const XPBar = ({ current, max, level, showLabel = true, size = "md" }: XPBarProps) => {
  const percentage = (current / max) * 100;
  const heights = { sm: "h-2", md: "h-3", lg: "h-5" };

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm font-mono text-muted-foreground">LVL {level}</span>
          <span className="text-sm font-mono text-muted-foreground">{current.toLocaleString()} / {max.toLocaleString()} XP</span>
        </div>
      )}
      <div className={`w-full ${heights[size]} bg-secondary rounded-full overflow-hidden`}>
        <motion.div
          className="h-full xp-gradient rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </div>
    </div>
  );
};

export default XPBar;
