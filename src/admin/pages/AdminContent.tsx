import { useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, FileCheck, Trophy, Star, Search, ChevronDown } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { courses } from "@/data/mockData";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminStatCard } from "@/admin/components/AdminStatCard";

function useCertificationExams() {
  return useQuery({
    queryKey: ["admin-cert-exams"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("certification_exams")
        .select("*")
        .order("exam_order");
      if (error) throw error;
      return data ?? [];
    },
  });
}

function useBadges() {
  return useQuery({
    queryKey: ["admin-badges"],
    queryFn: async () => {
      const { data, error } = await supabase.from("badges").select("*").order("rarity");
      if (error) throw error;
      return data ?? [];
    },
  });
}

const diffColor: Record<string, string> = {
  beginner: "text-neon-green border-neon-green/30",
  intermediate: "text-neon-cyan border-neon-cyan/30",
  advanced: "text-accent border-accent/30",
  expert: "text-neon-pink border-neon-pink/30",
};

const rarityColor: Record<string, string> = {
  common: "text-muted-foreground border-border",
  rare: "text-neon-cyan border-neon-cyan/30",
  epic: "text-accent border-accent/30",
  legendary: "text-neon-orange border-neon-orange/30",
};

export default function AdminContent() {
  const { data: exams, isLoading: examsLoading } = useCertificationExams();
  const { data: badges, isLoading: badgesLoading } = useBadges();
  const [search, setSearch] = useState("");

  const filteredCourses = courses.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase())
  );

  const filteredExams = (exams ?? []).filter((e: any) =>
    e.language?.toLowerCase().includes(search.toLowerCase()) ||
    e.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Content Management</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage courses, certifications, and badges.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <AdminStatCard label="Courses" value={courses.length} icon={BookOpen} color="cyan" delay={0} />
        <AdminStatCard label="Cert Exams" value={exams?.length ?? "—"} icon={FileCheck} color="green" delay={0.05} />
        <AdminStatCard label="Badges" value={badges?.length ?? "—"} icon={Trophy} color="purple" delay={0.1} />
        <AdminStatCard label="Avg Difficulty" value="⭐⭐⭐" icon={Star} color="orange" delay={0.15} />
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search content…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 bg-secondary/50 border-border/50"
        />
      </div>

      <Tabs defaultValue="courses">
        <TabsList className="bg-secondary/50 border border-border/50">
          <TabsTrigger value="courses">Courses ({filteredCourses.length})</TabsTrigger>
          <TabsTrigger value="exams">Cert Exams ({filteredExams.length})</TabsTrigger>
          <TabsTrigger value="badges">Badges ({badges?.length ?? 0})</TabsTrigger>
        </TabsList>

        {/* Courses tab */}
        <TabsContent value="courses">
          <Card className="gradient-card border-border/50 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/50 bg-secondary/20">
                  {["Course", "Language", "Lessons", "Difficulty", "Progress"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs text-muted-foreground font-mono uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredCourses.map((course, i) => (
                  <motion.tr
                    key={course.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.02 }}
                    className="border-b border-border/20 last:border-0 hover:bg-secondary/20 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{course.icon}</span>
                        <span className="font-medium text-foreground">{course.title}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground font-mono">{course.language}</td>
                    <td className="px-4 py-3 font-mono text-neon-cyan">{course.totalLessons}</td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className={`text-xs ${diffColor[course.difficulty.toLowerCase()] ?? "text-muted-foreground border-border"}`}>
                        {course.difficulty}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden max-w-24">
                          <div
                            className="h-full bg-neon-cyan rounded-full"
                            style={{ width: `${course.progress}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono text-muted-foreground">{course.progress}%</span>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </Card>
        </TabsContent>

        {/* Certification exams */}
        <TabsContent value="exams">
          <Card className="gradient-card border-border/50 overflow-hidden">
            {examsLoading ? (
              <div className="p-4 space-y-3">
                {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/50 bg-secondary/20">
                    {["Language", "Description", "Difficulty", "Questions", "Passing Score"].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-xs text-muted-foreground font-mono uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredExams.map((exam: any, i: number) => (
                    <motion.tr
                      key={exam.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 }}
                      className="border-b border-border/20 last:border-0 hover:bg-secondary/20 transition-colors"
                    >
                      <td className="px-4 py-3 font-medium text-foreground font-mono">{exam.language}</td>
                      <td className="px-4 py-3 text-muted-foreground max-w-xs truncate">{exam.description}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={`text-xs ${diffColor[exam.difficulty] ?? ""}`}>
                          {exam.difficulty}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 font-mono text-neon-cyan">{exam.question_count}</td>
                      <td className="px-4 py-3 font-mono text-neon-green">{exam.passing_score}%</td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </TabsContent>

        {/* Badges */}
        <TabsContent value="badges">
          {badgesLoading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {(badges ?? []).map((badge: any, i: number) => (
                <motion.div
                  key={badge.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="gradient-card border border-border/50 rounded-xl p-4 hover:border-border transition-colors"
                >
                  <div className="text-3xl mb-2">{badge.icon}</div>
                  <p className="font-medium text-foreground text-sm">{badge.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{badge.description}</p>
                  <Badge variant="outline" className={`mt-2 text-[10px] ${rarityColor[badge.rarity] ?? ""}`}>
                    {badge.rarity}
                  </Badge>
                </motion.div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
