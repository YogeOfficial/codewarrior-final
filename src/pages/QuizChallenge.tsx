import { useState, useMemo, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { quizQuestions } from "@/data/mockData";
import { CheckCircle, XCircle, Zap, Loader2 } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const QuizChallenge = () => {
  const [searchParams] = useSearchParams();
  const langFilter = searchParams.get("lang") || "";

  const [selectedLang, setSelectedLang] = useState(langFilter);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [totalXP, setTotalXP] = useState(0);
  const [saving, setSaving] = useState(false);
  const [answeredIds, setAnsweredIds] = useState<Set<string>>(new Set());

  // ⏱️ TIMER
  const [timeLeft, setTimeLeft] = useState(30);

  const { user } = useAuth();
  const queryClient = useQueryClient();

  const filteredQuestions = useMemo(() => {
    if (!selectedLang || selectedLang === "All") return quizQuestions;
    return quizQuestions.filter((q) =>
      q.language.toLowerCase().includes(selectedLang.toLowerCase())
    );
  }, [selectedLang]);

  const currentQ = filteredQuestions[currentIndex];

  // ⏱️ TIMER LOGIC
  useEffect(() => {
    if (showResult) return;

    if (timeLeft === 0) {
      setShowResult(true);
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft((t) => t - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft, showResult]);

  const saveProgress = useCallback(
    async (
      questionId: string,
      language: string,
      correct: boolean,
      xpEarned: number
    ) => {
      if (!user) return;
      setSaving(true);
      try {
        await supabase.from("quiz_progress").insert({
          user_id: user.id,
          question_id: questionId,
          language,
          correct,
          xp_earned: xpEarned,
        });

        queryClient.invalidateQueries({ queryKey: ["profile"] });
      } catch (err) {
        toast.error("Failed to save progress");
      } finally {
        setSaving(false);
      }
    },
    [user, queryClient]
  );

  const handleAnswer = async (idx: number) => {
    if (showResult || saving) return;

    setSelected(idx);
    setShowResult(true);

    const correct = idx === currentQ.correctAnswer;
    const xpEarned = correct ? currentQ.xpReward : 0;

    if (correct) {
      setScore((s) => s + 1);
      setTotalXP((x) => x + currentQ.xpReward);
    }

    if (!answeredIds.has(currentQ.id)) {
      setAnsweredIds((prev) => new Set(prev).add(currentQ.id));
      await saveProgress(
        currentQ.id,
        currentQ.language,
        correct,
        xpEarned
      );
    }
  };

  const nextQuestion = () => {
    if (currentIndex < filteredQuestions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setSelected(null);
      setShowResult(false);
      setTimeLeft(30); // FIXED
    }
  };

  const resetQuiz = () => {
    setCurrentIndex(0);
    setSelected(null);
    setShowResult(false);
    setScore(0);
    setTotalXP(0);
    setAnsweredIds(new Set());
    setTimeLeft(30); // FIXED
  };

  if (!currentQ) return null;

  const isComplete =
    currentIndex === filteredQuestions.length - 1 && showResult;

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">⚡ Quiz Challenge</h1>

        <div className="flex items-center gap-4">
          {/* TIMER */}
          <div
            className={`font-mono text-lg ${
              timeLeft <= 10
                ? "text-red-500 animate-pulse"
                : "text-green-400"
            }`}
          >
            ⏱️ {timeLeft}s
          </div>

          {/* XP */}
          <div className="flex items-center gap-2 text-primary font-mono text-sm">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            <Zap className="h-4 w-4" />
            <span>{totalXP} XP</span>
          </div>
        </div>
      </div>

      {/* PROGRESS */}
      <div className="text-sm text-muted-foreground">
        Question {currentIndex + 1}/{filteredQuestions.length}
      </div>

      {/* QUESTION */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQ.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="rounded-xl p-6 space-y-4 border"
        >
          <h2 className="text-lg font-bold">
            {currentQ.question}
          </h2>

          <div className="space-y-2">
            {currentQ.options.map((opt, i) => {
              const isCorrect = i === currentQ.correctAnswer;
              const isSelected = i === selected;

              let styles =
                "w-full text-left p-3 rounded-lg border transition-all ";

              if (showResult) {
                if (isCorrect) {
                  styles +=
                    "border-green-500 bg-green-500/20 text-green-400";
                } else if (isSelected) {
                  styles +=
                    "border-red-500 bg-red-500/20 text-red-400";
                } else {
                  styles += "border-gray-600 opacity-60";
                }
              } else {
                styles += "hover:border-primary";
              }

              return (
                <button
                  key={i}
                  onClick={() => handleAnswer(i)}
                  disabled={showResult}
                  className={styles}
                >
                  <div className="flex items-center justify-between">
                    <span>{opt}</span>

                    {showResult && isCorrect && (
                      <CheckCircle className="text-green-400 w-5 h-5" />
                    )}

                    {showResult && isSelected && !isCorrect && (
                      <XCircle className="text-red-400 w-5 h-5" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* RESULT TEXT */}
          {showResult && (
            <div className="text-sm mt-2">
              {selected === currentQ.correctAnswer ? (
                <span className="text-green-400">
                  Correct Answer 🎉
                </span>
              ) : (
                <span className="text-red-400">
                  Wrong! Correct answer is:{" "}
                  {currentQ.options[currentQ.correctAnswer]}
                </span>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* NEXT BUTTON */}
      {showResult && !isComplete && (
        <div className="flex justify-end">
          <button
            onClick={nextQuestion}
            className="bg-primary px-5 py-2 rounded-lg"
          >
            Next
          </button>
        </div>
      )}

      {/* FINISH */}
      {isComplete && (
        <div className="text-center space-y-4">
          <h2 className="text-xl font-bold">Quiz Completed 🎉</h2>
          <p>Score: {score}</p>
          <p>Total XP: {totalXP}</p>

          <button
            onClick={resetQuiz}
            className="bg-primary px-5 py-2 rounded-lg"
          >
            Restart
          </button>
        </div>
      )}
    </div>
  );
};

export default QuizChallenge;