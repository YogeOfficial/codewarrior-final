import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { playBadgeSound } from "@/lib/celebrationSounds";

interface BadgeCelebrationProps {
  badge: { name: string; icon: string; rarity: string; description: string } | null;
  onClose: () => void;
}

const rarityGradients: Record<string, string> = {
  common: "from-muted-foreground/20 to-muted-foreground/5",
  rare: "from-neon-cyan/30 to-neon-cyan/5",
  epic: "from-neon-purple/30 to-neon-purple/5",
  legendary: "from-neon-orange/30 to-neon-orange/5",
};

const rarityGlow: Record<string, string> = {
  common: "",
  rare: "shadow-[0_0_60px_hsl(var(--neon-cyan)/0.4)]",
  epic: "shadow-[0_0_60px_hsl(var(--neon-purple)/0.4)]",
  legendary: "shadow-[0_0_80px_hsl(var(--neon-orange)/0.5)]",
};

const rarityLabel: Record<string, string> = {
  common: "Common",
  rare: "Rare",
  epic: "Epic",
  legendary: "Legendary",
};

const BadgeCelebration = ({ badge, onClose }: BadgeCelebrationProps) => {
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; delay: number; size: number }[]>([]);

  useEffect(() => {
    if (!badge) return;
    playBadgeSound();
    // Generate particles
    setParticles(
      Array.from({ length: 20 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        delay: Math.random() * 0.5,
        size: Math.random() * 6 + 3,
      }))
    );
    // Auto-close after 4s
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [badge]);

  return (
    <AnimatePresence>
      {badge && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
          onClick={onClose}
        >
          {/* Particles */}
          {particles.map(p => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, scale: 0, x: "50vw", y: "50vh" }}
              animate={{
                opacity: [0, 1, 1, 0],
                scale: [0, 1.5, 1, 0],
                x: `${p.x}vw`,
                y: `${p.y}vh`,
              }}
              transition={{ duration: 1.5, delay: p.delay, ease: "easeOut" }}
              className="absolute rounded-full bg-primary"
              style={{ width: p.size, height: p.size }}
            />
          ))}

          <motion.div
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 20 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            onClick={e => e.stopPropagation()}
            className={`relative rounded-2xl p-8 bg-gradient-to-b ${rarityGradients[badge.rarity]} border border-border ${rarityGlow[badge.rarity]} text-center max-w-sm mx-4`}
          >
            {/* Badge icon with pulse */}
            <motion.div
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              className="text-7xl mb-4"
            >
              {badge.icon}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <p className="text-xs font-mono uppercase tracking-widest text-primary mb-2">Badge Unlocked!</p>
              <h2 className="text-2xl font-display font-bold text-foreground mb-1">{badge.name}</h2>
              <p className="text-sm text-muted-foreground mb-3">{badge.description}</p>
              <span className={`inline-block text-[10px] font-mono uppercase tracking-widest px-3 py-1 rounded-full bg-secondary text-secondary-foreground`}>
                {rarityLabel[badge.rarity]}
              </span>
            </motion.div>

            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              onClick={onClose}
              className="mt-4 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Click anywhere to close
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default BadgeCelebration;
