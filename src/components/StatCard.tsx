import { motion } from "framer-motion";
import { forwardRef, ReactNode } from "react";

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: string | number;
  subtext?: string;
  glowClass?: string;
}

const StatCard = forwardRef<HTMLDivElement, StatCardProps>(({ icon, label, value, subtext, glowClass = "glow-green" }, ref) => (
  <motion.div
    ref={ref}
    className={`gradient-card rounded-lg p-4 ${glowClass}`}
    whileHover={{ scale: 1.02, y: -2 }}
    transition={{ type: "spring", stiffness: 300 }}
  >
    <div className="flex items-center gap-3">
      <div className="text-2xl">{icon}</div>
      <div>
        <p className="text-xs text-muted-foreground uppercase tracking-wider font-mono">{label}</p>
        <p className="text-xl font-display font-bold text-foreground">{value}</p>
        {subtext && <p className="text-xs text-muted-foreground">{subtext}</p>}
      </div>
    </div>
  </motion.div>
));

StatCard.displayName = "StatCard";

export default StatCard;
