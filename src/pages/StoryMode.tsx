import { motion } from "framer-motion";
import { BookOpen, ChevronRight, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

interface Chapter {
  id: string;
  title: string;
  topic: string;
  language: string;
  lessonOrder: number;
  completed: boolean;
  current: boolean;
  xp: number;
}

const StoryMode = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: chapters = [], isLoading } = useQuery({
    queryKey: ["story-mode", user?.id],
    queryFn: async (): Promise<Chapter[]> => {
      const { data: lessons } = await supabase
        .from("lessons")
        .select("id, title, topic, language, lesson_order")
        .order("lesson_order")
        .limit(20);

      if (!lessons?.length) return [];

      const completedSet = new Set<string>();
      if (user) {
        const { data: progress } = await supabase
          .from("lesson_progress")
          .select("lesson_id")
          .eq("user_id", user.id)
          .eq("completed", true);
        (progress || []).forEach((p: any) => completedSet.add(p.lesson_id));
      }

      let foundCurrent = false;
      return lessons.map((lesson) => {
        const completed = completedSet.has(lesson.id);
        let current = false;
        if (!completed && !foundCurrent) {
          current = true;
          foundCurrent = true;
        }
        return {
          id: lesson.id,
          title: lesson.title,
          topic: lesson.topic,
          language: lesson.language,
          lessonOrder: lesson.lesson_order,
          completed,
          current,
          xp: completed ? 50 : 50,
        };
      });
    },
    enabled: true,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
        <BookOpen className="h-8 w-8 text-neon-yellow" /> Story Mode
      </h1>
      <p className="text-muted-foreground">Follow an epic coding quest from beginner to master</p>

      {chapters.length === 0 ? (
        <div className="gradient-card rounded-xl p-8 text-center">
          <p className="text-muted-foreground">No lessons available yet. Check back soon!</p>
        </div>
      ) : (
        <div className="relative">
          <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border" />
          {chapters.map((ch, i) => (
            <motion.div
              key={ch.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className={`relative pl-14 py-3 ${!ch.completed && !ch.current ? "opacity-50" : ""}`}
            >
              <div
                className={`absolute left-4 top-4 h-5 w-5 rounded-full flex items-center justify-center ${
                  ch.completed
                    ? "bg-primary"
                    : ch.current
                    ? "bg-neon-cyan ring-2 ring-neon-cyan/50 animate-pulse-glow"
                    : "bg-secondary"
                }`}
              >
                {ch.completed && <span className="text-primary-foreground text-xs">✓</span>}
              </div>
              <div className={`gradient-card rounded-xl p-5 ${ch.current ? "glow-cyan ring-1 ring-neon-cyan/30" : ""}`}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-display font-bold text-foreground text-sm">
                      Chapter {i + 1}: {ch.title}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {ch.language} • {ch.topic}
                    </p>
                  </div>
                  <span className="text-xs font-mono text-primary">+{ch.xp} XP</span>
                </div>
                {ch.current && (
                  <button
                    onClick={() => navigate(`/courses/${ch.language}/lessons/${ch.id}`)}
                    className="mt-3 bg-primary text-primary-foreground px-4 py-2 rounded-lg font-display text-xs font-bold flex items-center gap-1 glow-green"
                  >
                    Continue <ChevronRight className="h-3 w-3" />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StoryMode;
