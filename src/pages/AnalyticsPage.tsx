import { motion } from "framer-motion";
import { BarChart3, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

const AnalyticsPage = () => {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["analytics", user?.id],
    queryFn: async () => {
      if (!user) return { weeklyData: [], languageData: [] };

      // Get quiz progress for the last 7 days
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
      sevenDaysAgo.setHours(0, 0, 0, 0);

      const [quizRes, lessonRes] = await Promise.all([
        supabase
          .from("quiz_progress")
          .select("xp_earned, completed_at, language, correct")
          .eq("user_id", user.id)
          .gte("completed_at", sevenDaysAgo.toISOString()),
        supabase
          .from("lesson_progress")
          .select("xp_earned, completed_at, lesson_id")
          .eq("user_id", user.id)
          .eq("completed", true),
      ]);

      const quizData = quizRes.data || [];
      const lessonData = lessonRes.data || [];

      // Build weekly XP data
      const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const weeklyMap = new Map<string, { xp: number; quizzes: number }>();

      for (let i = 0; i < 7; i++) {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        const key = d.toISOString().split("T")[0];
        weeklyMap.set(key, { xp: 0, quizzes: 0 });
      }

      for (const q of quizData) {
        const day = q.completed_at.split("T")[0];
        const entry = weeklyMap.get(day);
        if (entry) {
          entry.xp += q.xp_earned;
          entry.quizzes++;
        }
      }

      const weeklyData = Array.from(weeklyMap.entries()).map(([dateStr, val]) => ({
        day: dayNames[new Date(dateStr).getDay()],
        xp: val.xp,
        quizzes: val.quizzes,
      }));

      // Build language breakdown from all quiz progress
      const { data: allQuizzes } = await supabase
        .from("quiz_progress")
        .select("language, xp_earned, correct")
        .eq("user_id", user.id);

      const langMap = new Map<string, { xp: number; total: number; correct: number }>();
      for (const q of allQuizzes || []) {
        const existing = langMap.get(q.language) || { xp: 0, total: 0, correct: 0 };
        existing.xp += q.xp_earned;
        existing.total++;
        if (q.correct) existing.correct++;
        langMap.set(q.language, existing);
      }

      // Also count lesson completions per language
      if (lessonData.length > 0) {
        const lessonIds = lessonData.map((l: any) => l.lesson_id);
        const { data: lessonsInfo } = await supabase
          .from("lessons")
          .select("id, language")
          .in("id", lessonIds);

        for (const li of lessonsInfo || []) {
          const existing = langMap.get(li.language) || { xp: 0, total: 0, correct: 0 };
          existing.total++;
          existing.correct++;
          langMap.set(li.language, existing);
        }
      }

      const maxActivity = Math.max(...Array.from(langMap.values()).map((v) => v.total), 1);
      const languageData = Array.from(langMap.entries())
        .map(([lang, val]) => ({
          lang,
          xp: val.xp,
          pct: Math.round((val.total / maxActivity) * 100),
          accuracy: val.total > 0 ? Math.round((val.correct / val.total) * 100) : 0,
        }))
        .sort((a, b) => b.xp - a.xp);

      return { weeklyData, languageData };
    },
    enabled: !!user,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const { weeklyData = [], languageData = [] } = data || {};
  const maxXP = Math.max(...weeklyData.map((d) => d.xp), 1);

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
        <BarChart3 className="h-8 w-8 text-neon-purple" /> Learning Analytics
      </h1>

      {/* Weekly XP Chart */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="gradient-card rounded-xl p-6">
        <h3 className="font-display font-bold text-foreground mb-4">Weekly XP Earned</h3>
        {weeklyData.every((d) => d.xp === 0) ? (
          <p className="text-sm text-muted-foreground text-center py-8">No activity this week. Complete quizzes to see your progress!</p>
        ) : (
          <div className="flex items-end gap-3 h-40">
            {weeklyData.map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-xs text-primary font-mono">{d.xp}</span>
                <motion.div
                  className="w-full xp-gradient rounded-t-md"
                  initial={{ height: 0 }}
                  animate={{ height: `${(d.xp / maxXP) * 100}%` }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                  style={{ minHeight: d.xp > 0 ? "4px" : "0px" }}
                />
                <span className="text-xs text-muted-foreground font-mono">{d.day}</span>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Language Breakdown */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="gradient-card rounded-xl p-6">
        <h3 className="font-display font-bold text-foreground mb-4">Language Progress</h3>
        {languageData.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">Complete quizzes and lessons to see language breakdown.</p>
        ) : (
          <div className="space-y-3">
            {languageData.map((l) => (
              <div key={l.lang}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-foreground">{l.lang}</span>
                  <span className="text-muted-foreground font-mono">{l.xp} XP • {l.accuracy}% accuracy</span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full xp-gradient rounded-full" style={{ width: `${l.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default AnalyticsPage;
