import { motion } from "framer-motion";
import { MessageSquare, Clock, ChevronRight, Loader2 } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

const defaultQuestions = [
  { id: "int-1", topic: "JavaScript", question: "Explain closures in JavaScript with an example.", difficulty: "Intermediate", timeLimit: "5 min" },
  { id: "int-2", topic: "Python", question: "What is the difference between a list and a tuple?", difficulty: "Beginner", timeLimit: "3 min" },
  { id: "int-3", topic: "System Design", question: "Design a URL shortener service.", difficulty: "Advanced", timeLimit: "15 min" },
  { id: "int-4", topic: "Data Structures", question: "Implement a binary search tree.", difficulty: "Intermediate", timeLimit: "10 min" },
  { id: "int-5", topic: "Java", question: "Explain the difference between abstract class and interface.", difficulty: "Beginner", timeLimit: "5 min" },
  { id: "int-6", topic: "Database", question: "What is database normalization? Explain 1NF through 3NF.", difficulty: "Intermediate", timeLimit: "7 min" },
];

const InterviewMode = () => {
  const [activeQ, setActiveQ] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const { user } = useAuth();

  // Track which questions user has practiced via quiz_progress
  const { data: practicedIds = [] } = useQuery({
    queryKey: ["interview-progress", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data } = await supabase
        .from("quiz_progress")
        .select("question_id")
        .eq("user_id", user.id)
        .like("question_id", "int-%");
      return (data || []).map((d: any) => d.question_id);
    },
    enabled: !!user,
  });

  const submitAnswer = async (qId: string) => {
    if (!user || !answers[qId]?.trim()) return;
    await supabase.from("quiz_progress").insert({
      user_id: user.id,
      question_id: qId,
      language: "interview",
      correct: true,
      xp_earned: 10,
    });
    setActiveQ(null);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
        <MessageSquare className="h-8 w-8 text-neon-cyan" /> Interview Mode
      </h1>
      <p className="text-muted-foreground">Practice common technical interview questions</p>

      <div className="space-y-3">
        {defaultQuestions.map((q, i) => {
          const practiced = practicedIds.includes(q.id);
          return (
            <motion.div
              key={q.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`gradient-card rounded-xl overflow-hidden ${practiced ? "ring-1 ring-primary/20" : ""}`}
            >
              <button
                onClick={() => setActiveQ(activeQ === q.id ? null : q.id)}
                className="w-full p-5 flex items-center justify-between text-left"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    {practiced && <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded font-mono">✓ Practiced</span>}
                    <span className={`text-xs font-mono px-2 py-0.5 rounded ${
                      q.difficulty === "Beginner" ? "bg-neon-green/20 text-neon-green"
                      : q.difficulty === "Intermediate" ? "bg-neon-orange/20 text-neon-orange"
                      : "bg-neon-pink/20 text-neon-pink"
                    }`}>{q.difficulty}</span>
                    <span className="text-xs text-muted-foreground font-mono">{q.topic}</span>
                  </div>
                  <h3 className="font-display font-bold text-foreground text-sm">{q.question}</h3>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {q.timeLimit}
                  </span>
                  <ChevronRight className={`h-4 w-4 text-muted-foreground transition-transform ${activeQ === q.id ? "rotate-90" : ""}`} />
                </div>
              </button>
              {activeQ === q.id && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: "auto" }}
                  className="border-t border-border p-5"
                >
                  <textarea
                    value={answers[q.id] || ""}
                    onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                    placeholder="Type your answer here..."
                    className="w-full h-32 bg-background border border-border rounded-lg p-3 text-sm font-mono text-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none placeholder:text-muted-foreground"
                  />
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => submitAnswer(q.id)}
                      disabled={!answers[q.id]?.trim()}
                      className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-display text-sm font-bold glow-green disabled:opacity-50"
                    >
                      Submit Answer
                    </button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default InterviewMode;
