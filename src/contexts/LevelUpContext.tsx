import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import LevelUpCelebration from "@/components/LevelUpCelebration";

interface LevelUpInfo {
  level: number | null;
  xpAwarded?: number;
  milestone?: string;
}

interface LevelUpContextType {
  showLevelUp: (info: LevelUpInfo) => void;
}

const LevelUpContext = createContext<LevelUpContextType>({
  showLevelUp: () => {},
});

export const useLevelUp = () => useContext(LevelUpContext);

export const LevelUpProvider = ({ children }: { children: ReactNode }) => {
  const [queue, setQueue] = useState<LevelUpInfo[]>([]);
  const [current, setCurrent] = useState<LevelUpInfo | null>(null);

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

  const showLevelUp = useCallback((info: LevelUpInfo) => {
    setCurrent(prev => {
      if (!prev) return info;
      setQueue(q => [...q, info]);
      return prev;
    });
  }, []);

  const handleClose = useCallback(() => {
    showNext();
  }, [showNext]);

  return (
    <LevelUpContext.Provider value={{ showLevelUp }}>
      {children}
      <LevelUpCelebration
        level={current?.level ?? null}
        xpAwarded={current?.xpAwarded}
        milestone={current?.milestone}
        onClose={handleClose}
      />
    </LevelUpContext.Provider>
  );
};
