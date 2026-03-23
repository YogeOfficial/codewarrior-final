import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { checkCertificationBadge, checkXpMilestones } from "@/lib/badgeAwarder";
import { useBadgeCelebration } from "@/contexts/BadgeCelebrationContext";
import {
  Shield, Clock, CheckCircle, XCircle, Loader2, ChevronRight,
  ArrowLeft, Trophy, AlertTriangle, Download
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { generateCertificatePDF } from "@/lib/generateCertificate";

interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  lessonTitle?: string;
}

interface ExamData {
  id: string;
  title: string;
  description: string;
  language: string;
  difficulty: string;
  question_count: number;
  time_limit_minutes: number;
  passing_score: number;
}

const CertificationExam = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { celebrateMultiple } = useBadgeCelebration();

  const [exam, setExam] = useState<ExamData | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [started, setStarted] = useState(false);
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<(number | null)[]>([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [finished, setFinished] = useState(false);
  const [score, setScore] = useState(0);
  const [passed, setPassed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (examId) loadExam();
  }, [examId]);

  // Timer
  useEffect(() => {
    if (!started || finished || timeLeft <= 0) return;
    const interval = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(interval);
          handleSubmit();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [started, finished]);

  const loadExam = async () => {
    const { data: examData } = await supabase
      .from("certification_exams")
      .select("*")
      .eq("id", examId!)
      .single();

    if (!examData) {
      toast.error("Exam not found");
      navigate("/certifications");
      return;
    }
    setExam(examData as ExamData);
    setLoading(false);
  };

  const startExam = async () => {
    if (!exam) return;
    setLoading(true);

    // Fetch lessons with generated quiz questions for this language
    const lang = exam.language === "Multiple" ? undefined : exam.language;
    let query = supabase
      .from("lessons")
      .select("title, quiz_questions")
      .eq("content_generated", true);
    if (lang) query = query.eq("language", lang);

    const { data: lessons } = await query;
    if (!lessons || lessons.length === 0) {
      toast.error("No generated lesson content available yet. Complete some lessons first!");
      setLoading(false);
      return;
    }

    // Collect all quiz questions
    const allQuestions: QuizQuestion[] = [];
    for (const lesson of lessons) {
      const qs = lesson.quiz_questions as any;
      if (Array.isArray(qs)) {
        qs.forEach((q: any) => {
          if (q.question && q.options && typeof q.correctAnswer === "number") {
            allQuestions.push({ ...q, lessonTitle: lesson.title });
          }
        });
      }
    }

    if (allQuestions.length < exam.question_count) {
      toast.error(`Only ${allQuestions.length} questions available. Need ${exam.question_count}. Complete more lessons first!`);
      setLoading(false);
      return;
    }

    // Shuffle and pick
    const shuffled = allQuestions.sort(() => Math.random() - 0.5).slice(0, exam.question_count);
    setQuestions(shuffled);
    setSelectedAnswers(new Array(shuffled.length).fill(null));
    setTimeLeft(exam.time_limit_minutes * 60);
    setStarted(true);
    setLoading(false);
  };

  const handleSubmit = useCallback(async () => {
    if (finished || submitting || !exam || !user) return;
    setSubmitting(true);

    let correct = 0;
    questions.forEach((q, i) => {
      if (selectedAnswers[i] === q.correctAnswer) correct++;
    });

    const scorePercent = Math.round((correct / questions.length) * 100);
    const didPass = scorePercent >= exam.passing_score;

    // Save attempt
    await supabase.from("certification_attempts").insert({
      user_id: user.id,
      exam_id: exam.id,
      score: scorePercent,
      total_questions: questions.length,
      passed: didPass,
      answers: selectedAnswers as any,
      completed_at: new Date().toISOString(),
    } as any);

    // Award XP and badges if passed
    if (didPass) {
      const xpReward = exam.difficulty === "advanced" ? 500 : exam.difficulty === "intermediate" ? 300 : 150;
      const { data: profile } = await supabase
        .from("profiles")
        .select("xp")
        .eq("user_id", user.id)
        .single();
      if (profile) {
        await supabase.from("profiles").update({ xp: (profile.xp || 0) + xpReward }).eq("user_id", user.id);
      }

      // Award certification badge + check XP milestones
      const [certBadge, xpBadges] = await Promise.all([
        checkCertificationBadge(user.id, exam.title),
        checkXpMilestones(user.id),
      ]);
      const allBadges = [certBadge, ...xpBadges].filter((b): b is NonNullable<typeof b> => !!b);
      if (allBadges.length > 0) {
        celebrateMultiple(allBadges);
      }
      toast.success(`🎉 Certified! +${xpReward} XP earned!`);
    }

    setScore(scorePercent);
    setPassed(didPass);
    setFinished(true);
    setSubmitting(false);
  }, [finished, submitting, exam, user, questions, selectedAnswers]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!exam) return null;

  // Pre-start screen
  if (!started) {
    return (
      <div className="p-6 max-w-2xl mx-auto space-y-6">
        <button onClick={() => navigate("/certifications")} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to Certifications
        </button>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="gradient-card rounded-xl p-8 text-center space-y-4">
          <Shield className="h-16 w-16 text-primary mx-auto" />
          <h1 className="text-2xl font-display font-bold text-foreground">{exam.title}</h1>
          <p className="text-muted-foreground">{exam.description}</p>
          <div className="flex justify-center gap-6 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><CheckCircle className="h-4 w-4" /> {exam.question_count} questions</span>
            <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {exam.time_limit_minutes} min</span>
            <span className="flex items-center gap-1"><Trophy className="h-4 w-4" /> Pass: {exam.passing_score}%</span>
          </div>
          <div className="pt-4">
            <Button onClick={startExam} size="lg" className="font-display">
              Start Certification Exam
            </Button>
          </div>
          <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
            <AlertTriangle className="h-3 w-3" /> Timer starts immediately. Questions are pulled from completed lessons.
          </p>
        </motion.div>
      </div>
    );
  }

  // Results screen
  if (finished) {
    return (
      <div className="p-6 max-w-2xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="gradient-card rounded-xl p-8 text-center space-y-4">
          {passed ? (
            <>
              <div className="h-20 w-20 rounded-full bg-primary/20 flex items-center justify-center mx-auto">
                <Trophy className="h-10 w-10 text-primary" />
              </div>
              <h1 className="text-3xl font-display font-bold text-primary">Certified! 🎉</h1>
            </>
          ) : (
            <>
              <div className="h-20 w-20 rounded-full bg-destructive/20 flex items-center justify-center mx-auto">
                <XCircle className="h-10 w-10 text-destructive" />
              </div>
              <h1 className="text-3xl font-display font-bold text-destructive">Not Passed</h1>
            </>
          )}
          <p className="text-foreground text-lg font-display">{exam.title}</p>
          <div className="text-4xl font-mono font-bold text-foreground">{score}%</div>
          <p className="text-sm text-muted-foreground">
            {Math.round(score * questions.length / 100)}/{questions.length} correct • Pass mark: {exam.passing_score}%
          </p>

          {/* Review answers */}
          <div className="text-left space-y-3 pt-4 max-h-96 overflow-y-auto">
            {questions.map((q, i) => {
              const isCorrect = selectedAnswers[i] === q.correctAnswer;
              return (
                <div key={i} className={`p-3 rounded-lg border ${isCorrect ? "border-primary/30 bg-primary/5" : "border-destructive/30 bg-destructive/5"}`}>
                  <p className="text-sm font-display text-foreground flex items-center gap-2">
                    {isCorrect ? <CheckCircle className="h-4 w-4 text-primary shrink-0" /> : <XCircle className="h-4 w-4 text-destructive shrink-0" />}
                    {q.question}
                  </p>
                  {!isCorrect && (
                    <p className="text-xs text-muted-foreground mt-1 ml-6">
                      Correct: {q.options[q.correctAnswer]} — {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex gap-3 justify-center pt-4 flex-wrap">
            <Button variant="outline" onClick={() => navigate("/certifications")}>Back to Certifications</Button>
            {passed && (
              <Button
                onClick={() => generateCertificatePDF({
                  userName: user?.user_metadata?.username || user?.email?.split("@")[0] || "Student",
                  examTitle: exam.title,
                  language: exam.language,
                  score,
                  date: new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
                  difficulty: exam.difficulty,
                })}
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" /> Download Certificate
              </Button>
            )}
            {!passed && <Button onClick={() => { setFinished(false); setStarted(false); }}>Retry Exam</Button>}
          </div>
        </motion.div>
      </div>
    );
  }

  // Exam in progress
  const q = questions[currentQ];
  const answered = selectedAnswers.filter(a => a !== null).length;
  const timeWarning = timeLeft < 60;

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-display font-bold text-foreground">{exam.title}</h1>
        <div className={`flex items-center gap-1 font-mono text-sm px-3 py-1 rounded-full ${timeWarning ? "bg-destructive/20 text-destructive animate-pulse" : "bg-secondary text-secondary-foreground"}`}>
          <Clock className="h-4 w-4" /> {formatTime(timeLeft)}
        </div>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
          <div className="h-full xp-gradient rounded-full transition-all" style={{ width: `${(answered / questions.length) * 100}%` }} />
        </div>
        <span className="text-xs font-mono text-muted-foreground">{answered}/{questions.length}</span>
      </div>

      {/* Question */}
      <motion.div key={currentQ} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="gradient-card rounded-xl p-6 space-y-4">
        <p className="text-xs text-muted-foreground font-mono">Question {currentQ + 1} of {questions.length}</p>
        <h2 className="text-lg font-display font-semibold text-foreground">{q.question}</h2>
        <div className="space-y-2">
          {q.options.map((opt, oi) => (
            <button
              key={oi}
              onClick={() => {
                const copy = [...selectedAnswers];
                copy[currentQ] = oi;
                setSelectedAnswers(copy);
              }}
              className={`w-full text-left p-3 rounded-lg border text-sm transition-all ${
                selectedAnswers[currentQ] === oi
                  ? "border-primary bg-primary/10 text-foreground"
                  : "border-border bg-secondary/50 text-foreground hover:border-primary/40"
              }`}
            >
              <span className="font-mono text-xs text-muted-foreground mr-2">{String.fromCharCode(65 + oi)}.</span>
              {opt}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button variant="outline" size="sm" disabled={currentQ === 0} onClick={() => setCurrentQ(c => c - 1)}>
          Previous
        </Button>
        <div className="flex gap-1 flex-wrap justify-center max-w-xs">
          {questions.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentQ(i)}
              className={`h-6 w-6 rounded text-xs font-mono transition-colors ${
                i === currentQ ? "bg-primary text-primary-foreground" :
                selectedAnswers[i] !== null ? "bg-primary/30 text-foreground" :
                "bg-secondary text-muted-foreground"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
        {currentQ < questions.length - 1 ? (
          <Button size="sm" onClick={() => setCurrentQ(c => c + 1)}>
            Next <ChevronRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button size="sm" onClick={handleSubmit} disabled={submitting} className="bg-primary">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit"}
          </Button>
        )}
      </div>
    </div>
  );
};

export default CertificationExam;
