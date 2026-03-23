import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { BookOpen, CheckCircle, ChevronDown, ChevronRight } from "lucide-react";

interface Lesson {
  id: string;
  title: string;
  topic: string;
  difficulty: string;
  lesson_order: number;
  content_generated: boolean;
}

interface TopicSectionProps {
  topic: string;
  lessons: Lesson[];
  completedIds: Set<string>;
  defaultOpen?: boolean;
}

const TopicSection = ({ topic, lessons, completedIds, defaultOpen = false }: TopicSectionProps) => {
  const [open, setOpen] = useState(defaultOpen);
  const navigate = useNavigate();
  const completed = lessons.filter(l => completedIds.has(l.id)).length;
  const progress = lessons.length > 0 ? Math.round((completed / lessons.length) * 100) : 0;
  const estimatedMinutes = lessons.length * 8;
  const hours = Math.floor(estimatedMinutes / 60);
  const mins = estimatedMinutes % 60;
  const timeLabel = hours > 0 ? `${hours}h ${mins > 0 ? `${mins}m` : ""}` : `${mins}m`;

  return (
    <div className="gradient-card rounded-xl overflow-hidden border border-border">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-4 hover:bg-accent/30 transition-colors"
      >
        <div className="flex items-center gap-3">
          {open ? (
            <ChevronDown className="h-4 w-4 text-primary shrink-0" />
          ) : (
            <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
          )}
          <div className="text-left">
            <h3 className="font-display font-bold text-foreground text-sm">{topic}</h3>
            <p className="text-xs text-muted-foreground font-mono">{completed}/{lessons.length} lessons · ~{timeLabel}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-24 h-1.5 bg-secondary rounded-full overflow-hidden">
            <div className="h-full xp-gradient rounded-full transition-all" style={{ width: `${progress}%` }} />
          </div>
          <span className="text-xs font-mono text-muted-foreground w-8 text-right">{progress}%</span>
        </div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-3 space-y-1">
              {lessons.map((lesson, i) => {
                const isCompleted = completedIds.has(lesson.id);
                return (
                  <motion.button
                    key={lesson.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.015 }}
                    onClick={() => navigate(`/lesson/${lesson.id}`)}
                    className={`w-full text-left p-2.5 rounded-lg flex items-center gap-3 transition-all hover:bg-accent/40 ${
                      isCompleted ? "bg-primary/5" : ""
                    }`}
                  >
                    <span className="h-6 w-6 rounded bg-secondary flex items-center justify-center text-[10px] font-mono text-secondary-foreground shrink-0">
                      {lesson.lesson_order}
                    </span>
                    <p className="text-sm font-display text-foreground truncate flex-1">{lesson.title}</p>
                    {isCompleted ? (
                      <CheckCircle className="h-4 w-4 text-primary shrink-0" />
                    ) : (
                      <BookOpen className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    )}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TopicSection;
