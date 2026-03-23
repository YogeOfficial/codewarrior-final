import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { playLevelUpSound, playMilestoneSound } from "@/lib/celebrationSounds";

interface LevelUpCelebrationProps {
  level: number | null;
  xpAwarded?: number;
  milestone?: string;
  onClose: () => void;
}

const LevelUpCelebration = ({ level, xpAwarded, milestone, onClose }: LevelUpCelebrationProps) => {
  const [rings, setRings] = useState<{ id: number; delay: number }[]>([]);

  useEffect(() => {
    if (level === null && !milestone) return;
    if (level !== null) {
      playLevelUpSound();
    } else {
      playMilestoneSound();
    }
    setRings(Array.from({ length: 4 }, (_, i) => ({ id: i, delay: i * 0.2 })));
    const timer = setTimeout(onClose, 4500);
    return () => clearTimeout(timer);
  }, [level, milestone]);

  const isVisible = level !== null || !!milestone;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-background/85 backdrop-blur-md"
          onClick={onClose}
        >
          {/* Expanding rings */}
          {rings.map(r => (
            <motion.div
              key={r.id}
              initial={{ scale: 0, opacity: 0.8 }}
              animate={{ scale: 4, opacity: 0 }}
              transition={{ duration: 1.5, delay: r.delay, ease: "easeOut" }}
              className="absolute w-24 h-24 rounded-full border-2 border-primary/40"
            />
          ))}

          <motion.div
            initial={{ scale: 0, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0 }}
            transition={{ type: "spring", stiffness: 180, damping: 14 }}
            onClick={e => e.stopPropagation()}
            className="relative rounded-2xl p-8 bg-gradient-to-b from-primary/20 to-primary/5 border border-primary/40 shadow-[0_0_80px_hsl(var(--primary)/0.3)] text-center max-w-sm mx-4"
          >
            {level !== null && (
              <>
                {/* Level number with glow */}
                <motion.div
                  animate={{ scale: [1, 1.1, 1], textShadow: ["0 0 20px hsl(var(--primary)/0.5)", "0 0 40px hsl(var(--primary)/0.8)", "0 0 20px hsl(var(--primary)/0.5)"] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="text-7xl font-display font-black text-primary mb-2"
                >
                  {level}
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <p className="text-xs font-mono uppercase tracking-[0.3em] text-primary mb-1">Level Up!</p>
                  <p className="text-lg font-display font-bold text-foreground">
                    You reached Level {level}
                  </p>
                </motion.div>
              </>
            )}

            {milestone && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: level !== null ? 0.5 : 0.3 }}
                className={level !== null ? "mt-4 pt-4 border-t border-border" : ""}
              >
                <p className="text-xs font-mono uppercase tracking-widest text-neon-orange mb-1">🏆 Milestone Complete</p>
                <p className="text-sm font-display font-bold text-foreground">{milestone}</p>
              </motion.div>
            )}

            {xpAwarded && xpAwarded > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6 }}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30"
              >
                <span className="text-lg">⚡</span>
                <span className="text-sm font-mono font-bold text-primary">+{xpAwarded} Bonus XP</span>
              </motion.div>
            )}

            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
              onClick={onClose}
              className="mt-4 block mx-auto text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Click anywhere to continue
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LevelUpCelebration;
