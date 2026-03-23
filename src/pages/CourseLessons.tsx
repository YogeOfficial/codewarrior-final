import { useState, useEffect, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2, Search, X, PlayCircle } from "lucide-react";
import TopicSection from "@/components/TopicSection";

interface LessonMeta {
  id: string;
  language: string;
  title: string;
  topic: string;
  difficulty: string;
  lesson_order: number;
  content_generated: boolean;
}

const LANGUAGES = ["JavaScript", "Python", "Java", "C#", "PHP", "MySQL", "MongoDB", "PostgreSQL", "Redis"];

const DIFFICULTY_ORDER = ["beginner", "intermediate", "advanced"];
const DIFFICULTY_LABELS: Record<string, { label: string; color: string; emoji: string }> = {
  beginner: { label: "Beginner", color: "bg-primary", emoji: "🌱" },
  intermediate: { label: "Intermediate", color: "bg-neon-orange", emoji: "⚡" },
  advanced: { label: "Advanced", color: "bg-neon-pink", emoji: "🔥" },
};

const CourseLessons = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const lang = searchParams.get("lang") || "JavaScript";
  const { user } = useAuth();

  const [lessons, setLessons] = useState<LessonMeta[]>([]);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [selectedLang, setSelectedLang] = useState(lang);
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState<string | null>(null);

  useEffect(() => {
    loadLessons(selectedLang);
  }, [selectedLang, user]);

  const loadLessons = async (language: string) => {
    setLoading(true);
    const { data, error } = await supabase
      .from("lessons")
      .select("id, language, title, topic, difficulty, lesson_order, content_generated")
      .eq("language", language)
      .order("lesson_order");

    if (!error && data) setLessons(data as LessonMeta[]);

    if (user) {
      const lessonIds = (data || []).map((l: any) => l.id);
      if (lessonIds.length > 0) {
        const { data: progress } = await supabase
          .from("lesson_progress")
          .select("lesson_id")
          .eq("user_id", user.id)
          .eq("completed", true)
          .in("lesson_id", lessonIds);
        setCompletedIds(new Set((progress || []).map((p: any) => p.lesson_id)));
      }
    }
    setLoading(false);
  };

  const filtered = useMemo(() => lessons.filter(l => {
    const matchesSearch = !searchQuery ||
      l.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.topic.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDifficulty = !difficultyFilter || l.difficulty === difficultyFilter;
    return matchesSearch && matchesDifficulty;
  }), [lessons, searchQuery, difficultyFilter]);

  // Group by difficulty → topic (preserving order)
  const groupedByDifficulty = useMemo(() => {
    const result: Record<string, { topic: string; lessons: LessonMeta[] }[]> = {};
    for (const diff of DIFFICULTY_ORDER) {
      const diffLessons = filtered.filter(l => l.difficulty === diff);
      const topicMap = new Map<string, LessonMeta[]>();
      for (const l of diffLessons) {
        if (!topicMap.has(l.topic)) topicMap.set(l.topic, []);
        topicMap.get(l.topic)!.push(l);
      }
      result[diff] = Array.from(topicMap.entries()).map(([topic, lessons]) => ({ topic, lessons }));
    }
    return result;
  }, [filtered]);

  const completedCount = filtered.filter(l => completedIds.has(l.id)).length;
  const progress = filtered.length > 0 ? Math.round((completedCount / filtered.length) * 100) : 0;
  const nextLesson = useMemo(() => {
    return lessons.find(l => !completedIds.has(l.id));
  }, [lessons, completedIds]);

  const isDatabase = ["MySQL", "MongoDB", "PostgreSQL", "Redis"].includes(selectedLang);

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">
          {isDatabase ? "🗄️" : "📚"} {selectedLang} Course
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          150 structured lessons from beginner to advanced
        </p>
      </div>

      {/* Language Tabs */}
      <div className="space-y-2">
        <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Programming</p>
        <div className="flex gap-2 flex-wrap">
          {LANGUAGES.filter(l => !["MySQL", "MongoDB", "PostgreSQL", "Redis"].includes(l)).map(l => (
            <button
              key={l}
              onClick={() => { setSelectedLang(l); setSearchQuery(""); setDifficultyFilter(null); }}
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
        <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mt-3">Databases</p>
        <div className="flex gap-2 flex-wrap">
          {LANGUAGES.filter(l => ["MySQL", "MongoDB", "PostgreSQL", "Redis"].includes(l)).map(l => (
            <button
              key={l}
              onClick={() => { setSelectedLang(l); setSearchQuery(""); setDifficultyFilter(null); }}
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
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search lessons by title or topic..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-9 py-2 rounded-lg border border-border bg-secondary text-foreground text-sm font-mono placeholder:text-muted-foreground focus:outline-none focus:border-primary/50"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="flex gap-1.5">
          {[{ value: null, label: "All" }, ...DIFFICULTY_ORDER.map(d => ({ value: d, label: DIFFICULTY_LABELS[d].label }))].map(d => (
            <button
              key={d.label}
              onClick={() => setDifficultyFilter(d.value)}
              className={`text-xs font-mono px-3 py-1.5 rounded-full border transition-colors ${
                difficultyFilter === d.value
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-secondary text-secondary-foreground border-border hover:border-primary/50"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Overall Progress */}
      <div className="gradient-card rounded-xl p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-display text-foreground">{selectedLang} Progress</span>
          <span className="text-sm font-mono text-primary">{completedCount}/{filtered.length} lessons</span>
        </div>
        <div className="h-2 bg-secondary rounded-full overflow-hidden">
          <div className="h-full xp-gradient rounded-full transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Continue Where You Left Off */}
      {nextLesson && user && !loading && (
        <motion.button
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={() => navigate(`/lesson/${nextLesson.id}`)}
          className="w-full gradient-card rounded-xl p-4 border border-primary/30 hover:border-primary/60 transition-colors flex items-center gap-4 group"
        >
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
            <PlayCircle className="h-5 w-5 text-primary" />
          </div>
          <div className="text-left flex-1 min-w-0">
            <p className="text-xs font-mono text-muted-foreground">Continue where you left off</p>
            <p className="text-sm font-display font-bold text-foreground truncate">
              Lesson {nextLesson.lesson_order}: {nextLesson.title}
            </p>
            <p className="text-xs text-muted-foreground font-mono">{nextLesson.topic} · {nextLesson.difficulty}</p>
          </div>
          <span className="text-xs font-mono text-primary shrink-0">Resume →</span>
        </motion.button>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-32">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="space-y-8">
          {DIFFICULTY_ORDER.map(diff => {
            const topics = groupedByDifficulty[diff];
            if (!topics || topics.length === 0) return null;
            const meta = DIFFICULTY_LABELS[diff];
            const diffCompleted = topics.reduce((sum, t) => sum + t.lessons.filter(l => completedIds.has(l.id)).length, 0);
            const diffTotal = topics.reduce((sum, t) => sum + t.lessons.length, 0);

            return (
              <motion.div
                key={diff}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3"
              >
                <div className="flex items-center gap-2">
                  <span className={`h-3 w-3 rounded-full ${meta.color}`} />
                  <h2 className="text-lg font-display font-bold text-foreground">
                    {meta.emoji} {meta.label}
                  </h2>
                  <span className="text-muted-foreground font-mono text-xs">
                    ({diffCompleted}/{diffTotal})
                  </span>
                </div>
                <div className="space-y-2 pl-1">
                  {topics.map((t, i) => (
                    <TopicSection
                      key={`${diff}-${t.topic}`}
                      topic={t.topic}
                      lessons={t.lessons}
                      completedIds={completedIds}
                      defaultOpen={i === 0 && diff === "beginner"}
                    />
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CourseLessons;
