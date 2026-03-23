import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { GitBranch, Lock, Loader2, CheckCircle, ChevronRight } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

interface SkillNode {
  topic: string;
  language: string;
  difficulty: string;
  completedLessons: number;
  totalLessons: number;
  unlocked: boolean;
  minOrder: number;
}

const LANGUAGES = ["JavaScript", "Python", "Java", "C#", "PHP", "MySQL", "MongoDB", "PostgreSQL", "Redis"];
const DIFFICULTY_ORDER = ["beginner", "intermediate", "advanced"];
const DIFFICULTY_META: Record<string, { color: string; glow: string; label: string }> = {
  beginner: { color: "bg-primary", glow: "shadow-primary/30", label: "Beginner" },
  intermediate: { color: "bg-neon-orange", glow: "shadow-neon-orange/30", label: "Intermediate" },
  advanced: { color: "bg-neon-pink", glow: "shadow-neon-pink/30", label: "Advanced" },
};

const SkillTreePage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedLang, setSelectedLang] = useState("JavaScript");

  const { data: skills = [], isLoading } = useQuery({
    queryKey: ["skill-tree", user?.id],
    queryFn: async (): Promise<SkillNode[]> => {
      const { data: lessons } = await supabase
        .from("lessons")
        .select("id, topic, language, lesson_order, difficulty")
        .order("lesson_order");

      if (!lessons?.length) return [];

      const completedSet = new Set<string>();
      if (user) {
        const ids = lessons.map((l: any) => l.id);
        // Batch in chunks of 500 to avoid query limits
        for (let i = 0; i < ids.length; i += 500) {
          const chunk = ids.slice(i, i + 500);
          const { data: progress } = await supabase
            .from("lesson_progress")
            .select("lesson_id")
            .eq("user_id", user.id)
            .eq("completed", true)
            .in("lesson_id", chunk);
          (progress || []).forEach((p: any) => completedSet.add(p.lesson_id));
        }
      }

      const groupMap = new Map<string, { topic: string; language: string; difficulty: string; total: number; completed: number; minOrder: number }>();
      for (const lesson of lessons) {
        const key = `${lesson.language}::${lesson.difficulty}::${lesson.topic}`;
        const isCompleted = completedSet.has(lesson.id);
        const existing = groupMap.get(key);
        if (existing) {
          existing.total++;
          if (isCompleted) existing.completed++;
        } else {
          groupMap.set(key, {
            topic: lesson.topic,
            language: lesson.language,
            difficulty: lesson.difficulty,
            total: 1,
            completed: isCompleted ? 1 : 0,
            minOrder: lesson.lesson_order,
          });
        }
      }

      const sorted = Array.from(groupMap.values()).sort((a, b) => a.minOrder - b.minOrder);

      return sorted.map((g, i) => ({
        ...g,
        completedLessons: g.completed,
        totalLessons: g.total,
        unlocked: i === 0 || sorted[i - 1].completed > 0,
      }));
    },
    enabled: true,
  });

  const langSkills = useMemo(() => {
    const filtered = skills.filter(s => s.language === selectedLang);
    const grouped: Record<string, SkillNode[]> = {};
    for (const diff of DIFFICULTY_ORDER) {
      grouped[diff] = filtered.filter(s => s.difficulty === diff);
    }
    return grouped;
  }, [skills, selectedLang]);

  const totalCompleted = useMemo(() =>
    skills.filter(s => s.language === selectedLang).reduce((sum, s) => sum + s.completedLessons, 0),
    [skills, selectedLang]
  );
  const totalLessons = useMemo(() =>
    skills.filter(s => s.language === selectedLang).reduce((sum, s) => sum + s.totalLessons, 0),
    [skills, selectedLang]
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
          <GitBranch className="h-8 w-8 text-primary" /> Skill Tree
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Your visual learning roadmap — {totalCompleted}/{totalLessons} lessons mastered
        </p>
      </div>

      {/* Language selector */}
      <div className="flex gap-2 flex-wrap">
        {LANGUAGES.map(l => (
          <button
            key={l}
            onClick={() => setSelectedLang(l)}
            className={`text-xs font-mono px-3 py-1.5 rounded-full border transition-colors ${
              selectedLang === l
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-secondary text-secondary-foreground border-border hover:border-primary/50"
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      {/* Skill Tree Graph */}
      {skills.length === 0 ? (
        <div className="gradient-card rounded-xl p-8 text-center">
          <p className="text-muted-foreground">No lessons available yet. Start a course to build your skill tree!</p>
        </div>
      ) : (
        <div className="space-y-10">
          {DIFFICULTY_ORDER.map((diff) => {
            const nodes = langSkills[diff];
            if (!nodes || nodes.length === 0) return null;
            const meta = DIFFICULTY_META[diff];

            return (
              <div key={diff} className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className={`h-3 w-3 rounded-full ${meta.color}`} />
                  <h2 className="text-lg font-display font-bold text-foreground">{meta.label}</h2>
                </div>

                <div className="relative">
                  {/* Connecting line */}
                  <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border" />

                  <div className="space-y-0">
                    {nodes.map((node, i) => {
                      const progress = node.totalLessons > 0 ? Math.round((node.completedLessons / node.totalLessons) * 100) : 0;
                      const isComplete = progress === 100;
                      const isInProgress = progress > 0 && progress < 100;

                      return (
                        <motion.div
                          key={`${node.language}-${node.topic}`}
                          initial={{ opacity: 0, x: -16 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.06 }}
                          className="relative flex items-start gap-4 py-3"
                        >
                          {/* Node dot */}
                          <div className="relative z-10 shrink-0">
                            <div
                              className={`h-12 w-12 rounded-full border-2 flex items-center justify-center transition-all ${
                                isComplete
                                  ? "border-primary bg-primary/20 shadow-lg " + meta.glow
                                  : isInProgress
                                  ? "border-primary/60 bg-primary/10"
                                  : node.unlocked
                                  ? "border-border bg-secondary"
                                  : "border-border/50 bg-muted"
                              }`}
                            >
                              {isComplete ? (
                                <CheckCircle className="h-5 w-5 text-primary" />
                              ) : !node.unlocked ? (
                                <Lock className="h-4 w-4 text-muted-foreground" />
                              ) : (
                                <span className="text-xs font-mono font-bold text-foreground">{progress}%</span>
                              )}
                            </div>
                          </div>

                          {/* Node card */}
                          <button
                            onClick={() => navigate(`/courses?lang=${node.language}`)}
                            disabled={!node.unlocked}
                            className={`flex-1 gradient-card rounded-xl p-4 border transition-all text-left group ${
                              !node.unlocked
                                ? "opacity-40 border-border cursor-not-allowed"
                                : isComplete
                                ? "border-primary/40 hover:border-primary/70"
                                : "border-border hover:border-primary/50"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="min-w-0 flex-1">
                                <h3 className="font-display font-bold text-foreground text-sm truncate">{node.topic}</h3>
                                <p className="text-xs text-muted-foreground font-mono mt-0.5">
                                  {node.completedLessons}/{node.totalLessons} lessons
                                  {isComplete && " ✓ Mastered"}
                                </p>
                              </div>
                              {node.unlocked && (
                                <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                              )}
                            </div>

                            {/* Progress bar */}
                            {node.unlocked && (
                              <div className="mt-2 h-1.5 bg-secondary rounded-full overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${progress}%` }}
                                  transition={{ duration: 0.6, delay: i * 0.06 + 0.3 }}
                                  className="h-full xp-gradient rounded-full"
                                />
                              </div>
                            )}
                          </button>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SkillTreePage;
