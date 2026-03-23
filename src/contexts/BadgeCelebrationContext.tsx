import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import BadgeCelebration from "@/components/BadgeCelebration";

interface BadgeInfo {
  name: string;
  icon: string;
  rarity: string;
  description: string;
}

interface BadgeCelebrationContextType {
  celebrate: (badge: BadgeInfo) => void;
  celebrateMultiple: (badges: BadgeInfo[]) => void;
}

const BadgeCelebrationContext = createContext<BadgeCelebrationContextType>({
  celebrate: () => {},
  celebrateMultiple: () => {},
});

export const useBadgeCelebration = () => useContext(BadgeCelebrationContext);

export const BadgeCelebrationProvider = ({ children }: { children: ReactNode }) => {
  const [queue, setQueue] = useState<BadgeInfo[]>([]);
  const [current, setCurrent] = useState<BadgeInfo | null>(null);

  const showNext = useCallback(() => {
    setQueue(prev => {
      const next = prev[0];
      if (next) {
        setCurrent(next);
        return prev.slice(1);
      }
      setCurrent(null);
      return [];
    });
  }, []);

  const celebrate = useCallback((badge: BadgeInfo) => {
    setCurrent(prev => {
      if (!prev) {
        return badge;
      }
      setQueue(q => [...q, badge]);
      return prev;
    });
  }, []);

  const celebrateMultiple = useCallback((badges: BadgeInfo[]) => {
    if (badges.length === 0) return;
    setCurrent(prev => {
      if (!prev) {
        setQueue(badges.slice(1));
        return badges[0];
      }
      setQueue(q => [...q, ...badges]);
      return prev;
    });
  }, []);

  const handleClose = useCallback(() => {
    showNext();
  }, [showNext]);

  return (
    <BadgeCelebrationContext.Provider value={{ celebrate, celebrateMultiple }}>
      {children}
      <BadgeCelebration badge={current} onClose={handleClose} />
    </BadgeCelebrationContext.Provider>
  );
};
