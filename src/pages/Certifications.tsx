import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Shield, Check, Lock, ChevronRight, Star, Loader2, Clock, Download } from "lucide-react";
import { generateCertificatePDF } from "@/lib/generateCertificate";

interface CertExam {
  id: string;
  title: string;
  description: string;
  language: string;
  difficulty: string;
  question_count: number;
  time_limit_minutes: number;
  passing_score: number;
  required_lessons_completed: number;
  exam_order: number;
}

interface BestAttempt {
  exam_id: string;
  score: number;
  passed: boolean;
}

const Certifications = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [exams, setExams] = useState<CertExam[]>([]);
  const [bestAttempts, setBestAttempts] = useState<Map<string, BestAttempt>>(new Map());
  const [completedCounts, setCompletedCounts] = useState<Map<string, number>>(new Map());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    // Load exams
    const { data: examData } = await supabase
      .from("certification_exams")
      .select("*")
      .order("exam_order");

    const exList = (examData || []) as CertExam[];
    setExams(exList);

    if (user) {
      // Load best attempts
      const { data: attempts } = await supabase
        .from("certification_attempts")
        .select("exam_id, score, passed")
        .eq("user_id", user.id);

      const best = new Map<string, BestAttempt>();
      for (const a of (attempts || []) as any[]) {
        const existing = best.get(a.exam_id);
        if (!existing || a.score > existing.score) {
          best.set(a.exam_id, a);
        }
      }
      setBestAttempts(best);

      // Load completed lesson counts per language
      const languages = [...new Set(exList.map(e => e.language))];
      const counts = new Map<string, number>();
      for (const lang of languages) {
        if (lang === "Multiple") continue;
        const { data: lessons } = await supabase
          .from("lessons")
          .select("id")
          .eq("language", lang);
        const lessonIds = (lessons || []).map((l: any) => l.id);
        if (lessonIds.length > 0) {
          const { count } = await supabase
            .from("lesson_progress")
            .select("*", { count: "exact", head: true })
            .eq("user_id", user.id)
            .eq("completed", true)
            .in("lesson_id", lessonIds);
          counts.set(lang, count || 0);
        }
      }
      // For "Multiple", sum all
      const totalCompleted = Array.from(counts.values()).reduce((a, b) => a + b, 0);
      counts.set("Multiple", totalCompleted);
      setCompletedCounts(counts);
    }

    setLoading(false);
  };

  const isUnlocked = (exam: CertExam) => {
    if (exam.required_lessons_completed === 0) return true;
    return (completedCounts.get(exam.language) || 0) >= exam.required_lessons_completed;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
        <Shield className="h-8 w-8 text-neon-cyan" /> Certifications
      </h1>
      <p className="text-muted-foreground">Prove your skills and earn verified certificates</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {exams.map((exam, i) => {
          const best = bestAttempts.get(exam.id);
          const unlocked = isUnlocked(exam);
          const completed = best?.passed || false;

          return (
            <motion.div
              key={exam.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`gradient-card rounded-xl p-5 ${completed ? "glow-green" : !unlocked ? "opacity-50" : ""}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-display font-bold text-foreground">{exam.title}</h3>
                  <p className="text-xs text-muted-foreground font-mono">{exam.language} • {exam.difficulty}</p>
                </div>
                {completed ? (
                  <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                    <Check className="h-4 w-4 text-primary" />
                  </div>
                ) : !unlocked ? (
                  <Lock className="h-5 w-5 text-muted-foreground" />
                ) : null}
              </div>
              <p className="text-xs text-muted-foreground mb-3">{exam.description}</p>
              <div className="flex gap-4 text-xs text-muted-foreground mb-3">
                <span>{exam.question_count} questions</span>
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {exam.time_limit_minutes} min</span>
                <span>Pass: {exam.passing_score}%</span>
              </div>
              {!unlocked && (
                <p className="text-xs text-muted-foreground mb-3">
                  🔒 Complete {exam.required_lessons_completed} {exam.language} lessons to unlock
                  ({completedCounts.get(exam.language) || 0}/{exam.required_lessons_completed})
                </p>
              )}
              {completed && best ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex">
                      {[...Array(5)].map((_, j) => (
                        <Star key={j} className={`h-4 w-4 ${j < Math.round(best.score / 20) ? "text-neon-yellow fill-neon-yellow" : "text-muted"}`} />
                      ))}
                    </div>
                    <span className="text-sm font-mono text-primary">{best.score}%</span>
                  </div>
                  <button
                    onClick={() => generateCertificatePDF({
                      userName: user?.user_metadata?.username || user?.email?.split("@")[0] || "Student",
                      examTitle: exam.title,
                      language: exam.language,
                      score: best.score,
                      date: new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
                      difficulty: exam.difficulty,
                    })}
                    className="flex items-center gap-1 text-xs font-mono text-primary hover:underline"
                  >
                    <Download className="h-3 w-3" /> PDF
                  </button>
                </div>
              ) : (
                <button
                  disabled={!unlocked}
                  onClick={() => navigate(`/certification/${exam.id}`)}
                  className="flex items-center gap-1 text-sm font-display text-primary hover:underline disabled:text-muted-foreground disabled:no-underline"
                >
                  {unlocked ? (best ? "Retry Exam" : "Start Exam") : "Locked"} <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default Certifications;
