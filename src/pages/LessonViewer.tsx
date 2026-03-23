import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { checkLessonMilestones, checkXpMilestones } from "@/lib/badgeAwarder";
import { useBadgeCelebration } from "@/contexts/BadgeCelebrationContext";
import { useLevelUp } from "@/contexts/LevelUpContext";
import ReactMarkdown from "react-markdown";
import {
  BookOpen, Code2, Zap, CheckCircle, XCircle, ChevronLeft, ChevronRight,
  Loader2, Trophy, Lightbulb, Terminal, Puzzle
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface LessonData {
  id: string;
  language: string;
  title: string;
  topic: string;
  difficulty: string;
  lesson_order: number;
  theory: string | null;
  syntax_example: string | null;
  example_program: string | null;
  coding_challenge: string | null;
  quiz_questions: any[] | null;
  content_generated: boolean;
}

const LessonViewer = () => {
  const { lessonId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { celebrateMultiple } = useBadgeCelebration();
  const { showLevelUp } = useLevelUp();

  const [lesson, setLesson] = useState<LessonData | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<"theory" | "code" | "challenge" | "quiz">("theory");
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [adjacentLessons, setAdjacentLessons] = useState<{ prev: string | null; next: string | null }>({ prev: null, next: null });

  useEffect(() => {
    if (lessonId) loadLesson(lessonId);
  }, [lessonId]);

  const loadLesson = async (id: string) => {
    setLoading(true);
    setActiveTab("theory");
    setQuizAnswers({});
    setQuizSubmitted(false);

    // Fetch lesson
    const { data, error } = await supabase
      .from("lessons")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !data) {
      toast.error("Lesson not found");
      navigate("/courses");
      return;
    }

    // Check if content needs generating
    if (!data.content_generated) {
      setLesson(data as LessonData);
      setGenerating(true);
      setLoading(false);
      try {
        const res = await supabase.functions.invoke("generate-lesson", {
          body: { lessonId: id },
        });
        if (res.error) throw res.error;
        setLesson(res.data as LessonData);
      } catch (err) {
        console.error(err);
        toast.error("Failed to generate lesson content");
      }
      setGenerating(false);
    } else {
      setLesson(data as LessonData);
      setLoading(false);
    }

    // Check completion status
    if (user) {
      const { data: progress } = await supabase
        .from("lesson_progress")
        .select("completed")
        .eq("user_id", user.id)
        .eq("lesson_id", id)
        .maybeSingle();
      setCompleted(progress?.completed ?? false);
    }

    // Find adjacent lessons
    const { data: adjacent } = await supabase
      .from("lessons")
      .select("id, lesson_order")
      .eq("language", data.language)
      .order("lesson_order");

    if (adjacent) {
      const idx = adjacent.findIndex((l: any) => l.id === id);
      setAdjacentLessons({
        prev: idx > 0 ? adjacent[idx - 1].id : null,
        next: idx < adjacent.length - 1 ? adjacent[idx + 1].id : null,
      });
    }

    setLoading(false);
  };

  const completeLesson = async () => {
    if (!user || !lesson || completed) return;
    const xp = lesson.difficulty === "beginner" ? 20 : lesson.difficulty === "intermediate" ? 35 : 50;

    const { error } = await supabase.from("lesson_progress").upsert({
      user_id: user.id,
      lesson_id: lesson.id,
      completed: true,
      completed_at: new Date().toISOString(),
      xp_earned: xp,
    }, { onConflict: "user_id,lesson_id" });

    if (error) {
      toast.error("Failed to save progress");
      return;
    }

    // Update profile XP
    const { data: profile } = await supabase
      .from("profiles")
      .select("xp, level")
      .eq("user_id", user.id)
      .single();

    if (profile) {
      let newXp = profile.xp + xp;
      let newLevel = profile.level;
      const oldLevel = profile.level;
      while (newXp >= newLevel * 500) {
        newXp -= newLevel * 500;
        newLevel++;
      }
      const rankMap: Record<number, string> = { 1: "Newbie", 5: "Apprentice", 10: "Warrior", 15: "Elite Coder", 20: "Master", 30: "Grandmaster", 50: "Legend" };
      const t = Object.keys(rankMap).map(Number).sort((a, b) => b - a);
      const newRank = rankMap[t.find(v => newLevel >= v) || 1] || "Newbie";

      await supabase.from("profiles").update({ xp: newXp, level: newLevel, rank: newRank }).eq("user_id", user.id);

      // Check if topic is now fully completed (skill tree milestone)
      const { data: topicLessons } = await supabase
        .from("lessons")
        .select("id")
        .eq("language", lesson.language)
        .eq("topic", lesson.topic);

      let topicComplete = false;
      if (topicLessons && topicLessons.length > 0) {
        const topicIds = topicLessons.map(l => l.id);
        const { count } = await supabase
          .from("lesson_progress")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id)
          .eq("completed", true)
          .in("lesson_id", topicIds);
        topicComplete = (count || 0) >= topicIds.length;
      }

      // Award bonus XP for topic milestone
      let bonusXp = 0;
      if (topicComplete) {
        bonusXp = lesson.difficulty === "beginner" ? 50 : lesson.difficulty === "intermediate" ? 100 : 200;
        let finalXp = newXp + bonusXp;
        let finalLevel = newLevel;
        while (finalXp >= finalLevel * 500) {
          finalXp -= finalLevel * 500;
          finalLevel++;
        }
        const finalRank = rankMap[t.find(v => finalLevel >= v) || 1] || "Newbie";
        await supabase.from("profiles").update({ xp: finalXp, level: finalLevel, rank: finalRank }).eq("user_id", user.id);
        newLevel = finalLevel;
      }

      // Show level-up or milestone celebration
      if (newLevel > oldLevel) {
        showLevelUp({
          level: newLevel,
          xpAwarded: topicComplete ? bonusXp : undefined,
          milestone: topicComplete ? `${lesson.topic} Mastered!` : undefined,
        });
      } else if (topicComplete) {
        showLevelUp({
          level: null,
          xpAwarded: bonusXp,
          milestone: `${lesson.topic} Mastered!`,
        });
      } else if (newLevel > oldLevel) {
        toast.success(`🎉 Level Up! Level ${newLevel}!`);
      }
    }

    setCompleted(true);
    toast.success(`+${xp} XP earned!`);

    // Check for milestone badges
    const [lessonBadges, xpBadges] = await Promise.all([
      checkLessonMilestones(user.id),
      checkXpMilestones(user.id),
    ]);
    const allBadges = [...lessonBadges, ...xpBadges];
    if (allBadges.length > 0) {
      celebrateMultiple(allBadges);
    }

    queryClient.invalidateQueries({ queryKey: ["profile"] });
    queryClient.invalidateQueries({ queryKey: ["quiz-stats"] });
    queryClient.invalidateQueries({ queryKey: ["skill-tree"] });
  };

  const quizScore = () => {
    if (!lesson?.quiz_questions) return 0;
    return lesson.quiz_questions.filter((q: any, i: number) => quizAnswers[i] === q.correctAnswer).length;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!lesson) return null;

  const tabs = [
    { key: "theory" as const, icon: Lightbulb, label: "Theory" },
    { key: "code" as const, icon: Terminal, label: "Code" },
    { key: "challenge" as const, icon: Puzzle, label: "Challenge" },
    { key: "quiz" as const, icon: Trophy, label: "Quiz" },
  ];

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <button onClick={() => navigate(-1)} className="text-muted-foreground hover:text-primary text-sm flex items-center gap-1 mb-2">
            <ChevronLeft className="h-4 w-4" /> Back to Courses
          </button>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-display font-bold text-foreground">{lesson.title}</h1>
            {completed && <CheckCircle className="h-5 w-5 text-primary" />}
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs font-mono text-muted-foreground">{lesson.language}</span>
            <span className="text-muted-foreground">•</span>
            <span className="text-xs font-mono text-muted-foreground">{lesson.topic}</span>
            <span className="text-muted-foreground">•</span>
            <span className={`text-xs font-mono px-2 py-0.5 rounded ${
              lesson.difficulty === "beginner" ? "bg-primary/20 text-primary"
              : lesson.difficulty === "intermediate" ? "bg-neon-orange/20 text-neon-orange"
              : "bg-neon-pink/20 text-neon-pink"
            }`}>{lesson.difficulty}</span>
            <span className="text-muted-foreground">•</span>
            <span className="text-xs font-mono text-muted-foreground">Lesson {lesson.lesson_order}/150</span>
          </div>
        </div>
      </div>

      {/* Generating indicator */}
      {generating && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="gradient-card rounded-xl p-6 text-center"
        >
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-3" />
          <p className="text-foreground font-display font-bold">Generating Lesson Content...</p>
          <p className="text-sm text-muted-foreground mt-1">Our AI tutor is crafting this lesson for you</p>
        </motion.div>
      )}

      {/* Tabs */}
      {!generating && lesson.content_generated && (
        <>
          <div className="flex gap-2">
            {tabs.map(({ key, icon: Icon, label }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-mono transition-colors ${
                  activeTab === key
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-accent"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>

          {/* Content */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="gradient-card rounded-xl p-6"
          >
            {activeTab === "theory" && (
              <div className="space-y-4">
                <h2 className="text-xl font-display font-bold text-foreground flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-primary" /> Theory
                </h2>
                <div className="prose prose-invert max-w-none text-foreground">
                  <ReactMarkdown>{lesson.theory || "Content not available"}</ReactMarkdown>
                </div>
              </div>
            )}

            {activeTab === "code" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-display font-bold text-foreground flex items-center gap-2 mb-3">
                    <Code2 className="h-5 w-5 text-neon-cyan" /> Syntax Example
                  </h2>
                  <pre className="bg-background p-4 rounded-lg text-sm font-mono text-primary overflow-x-auto border border-border whitespace-pre-wrap">
                    {lesson.syntax_example || "Not available"}
                  </pre>
                </div>
                <div>
                  <h2 className="text-xl font-display font-bold text-foreground flex items-center gap-2 mb-3">
                    <Terminal className="h-5 w-5 text-neon-green" /> Example Program
                  </h2>
                  <pre className="bg-background p-4 rounded-lg text-sm font-mono text-primary overflow-x-auto border border-border whitespace-pre-wrap">
                    {lesson.example_program || "Not available"}
                  </pre>
                </div>
              </div>
            )}

            {activeTab === "challenge" && (
              <div className="space-y-4">
                <h2 className="text-xl font-display font-bold text-foreground flex items-center gap-2">
                  <Puzzle className="h-5 w-5 text-neon-orange" /> Coding Challenge
                </h2>
                <div className="prose prose-invert max-w-none text-foreground">
                  <ReactMarkdown>{lesson.coding_challenge || "Not available"}</ReactMarkdown>
                </div>
              </div>
            )}

            {activeTab === "quiz" && lesson.quiz_questions && (
              <div className="space-y-6">
                <h2 className="text-xl font-display font-bold text-foreground flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-neon-purple" /> Quiz
                </h2>
                {lesson.quiz_questions.map((q: any, qi: number) => (
                  <div key={qi} className="space-y-3 p-4 rounded-lg bg-background/50 border border-border">
                    <p className="font-display font-bold text-foreground">{qi + 1}. {q.question}</p>
                    <div className="space-y-2">
                      {q.options?.map((opt: string, oi: number) => {
                        let cls = "bg-secondary border-border hover:border-primary/50 cursor-pointer";
                        if (quizSubmitted) {
                          if (oi === q.correctAnswer) cls = "bg-primary/20 border-primary";
                          else if (oi === quizAnswers[qi]) cls = "bg-destructive/20 border-destructive";
                          else cls = "bg-secondary border-border opacity-50";
                        } else if (quizAnswers[qi] === oi) {
                          cls = "bg-primary/20 border-primary";
                        }
                        return (
                          <button
                            key={oi}
                            disabled={quizSubmitted}
                            onClick={() => setQuizAnswers(prev => ({ ...prev, [qi]: oi }))}
                            className={`w-full text-left p-3 rounded-lg border flex items-center gap-3 transition-all ${cls}`}
                          >
                            <span className="h-6 w-6 rounded-full bg-secondary flex items-center justify-center text-xs font-mono text-secondary-foreground shrink-0">
                              {String.fromCharCode(65 + oi)}
                            </span>
                            <span className="text-sm text-foreground">{opt}</span>
                            {quizSubmitted && oi === q.correctAnswer && <CheckCircle className="h-4 w-4 text-primary ml-auto" />}
                            {quizSubmitted && oi === quizAnswers[qi] && oi !== q.correctAnswer && <XCircle className="h-4 w-4 text-destructive ml-auto" />}
                          </button>
                        );
                      })}
                    </div>
                    {quizSubmitted && (
                      <p className={`text-sm p-2 rounded ${quizAnswers[qi] === q.correctAnswer ? "text-primary" : "text-destructive"}`}>
                        {q.explanation}
                      </p>
                    )}
                  </div>
                ))}

                {!quizSubmitted ? (
                  <Button
                    onClick={() => setQuizSubmitted(true)}
                    disabled={Object.keys(quizAnswers).length < (lesson.quiz_questions?.length ?? 0)}
                    className="w-full"
                  >
                    Submit Quiz
                  </Button>
                ) : (
                  <div className="text-center p-4 gradient-card rounded-lg">
                    <p className="text-lg font-display font-bold text-foreground">
                      Score: {quizScore()}/{lesson.quiz_questions.length}
                    </p>
                  </div>
                )}
              </div>
            )}
          </motion.div>

          {/* Complete & Navigate */}
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              disabled={!adjacentLessons.prev}
              onClick={() => adjacentLessons.prev && navigate(`/lesson/${adjacentLessons.prev}`)}
            >
              <ChevronLeft className="h-4 w-4 mr-1" /> Previous
            </Button>

            {!completed ? (
              <Button onClick={completeLesson} className="glow-green">
                <Zap className="h-4 w-4 mr-1" />
                Complete Lesson (+{lesson.difficulty === "beginner" ? 20 : lesson.difficulty === "intermediate" ? 35 : 50} XP)
              </Button>
            ) : (
              <span className="text-primary font-mono text-sm flex items-center gap-1">
                <CheckCircle className="h-4 w-4" /> Completed
              </span>
            )}

            <Button
              variant="outline"
              disabled={!adjacentLessons.next}
              onClick={() => adjacentLessons.next && navigate(`/lesson/${adjacentLessons.next}`)}
            >
              Next <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

export default LessonViewer;
