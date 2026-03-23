import { motion } from "framer-motion";
import { Map, ChevronRight, CheckCircle, Circle, Lock } from "lucide-react";

const roadmapSteps = [
  { id: 1, title: "Programming Fundamentals", description: "Variables, loops, functions, data types", status: "completed", weeks: "Week 1-2" },
  { id: 2, title: "Object-Oriented Programming", description: "Classes, inheritance, polymorphism, encapsulation", status: "completed", weeks: "Week 3-4" },
  { id: 3, title: "Data Structures & Algorithms", description: "Arrays, linked lists, trees, sorting, searching", status: "current", weeks: "Week 5-8" },
  { id: 4, title: "Database Fundamentals", description: "SQL, NoSQL, CRUD operations, joins, indexing", status: "upcoming", weeks: "Week 9-10" },
  { id: 5, title: "Web Development Basics", description: "HTML, CSS, JavaScript, responsive design", status: "upcoming", weeks: "Week 11-13" },
  { id: 6, title: "Backend Development", description: "Node.js, Express, REST APIs, authentication", status: "locked", weeks: "Week 14-16" },
  { id: 7, title: "Frontend Frameworks", description: "React, state management, routing, hooks", status: "locked", weeks: "Week 17-19" },
  { id: 8, title: "Full Stack Projects", description: "Build 3 complete applications from scratch", status: "locked", weeks: "Week 20-24" },
];

const statusConfig: Record<string, { icon: typeof CheckCircle; color: string }> = {
  completed: { icon: CheckCircle, color: "text-primary" },
  current: { icon: Circle, color: "text-neon-cyan" },
  upcoming: { icon: Circle, color: "text-muted-foreground" },
  locked: { icon: Lock, color: "text-muted-foreground" },
};

const RoadmapPage = () => (
  <div className="p-6 max-w-3xl mx-auto space-y-6">
    <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
      <Map className="h-8 w-8 text-neon-green" /> AI Learning Roadmap
    </h1>
    <p className="text-muted-foreground">Your personalized path from beginner to full-stack developer</p>

    <div className="relative">
      <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border" />
      <div className="space-y-1">
        {roadmapSteps.map((step, i) => {
          const config = statusConfig[step.status];
          const Icon = config.icon;
          return (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className={`relative pl-14 py-4 ${step.status === "locked" ? "opacity-40" : ""}`}
            >
              <div className={`absolute left-4 top-5 h-5 w-5 rounded-full flex items-center justify-center bg-background ${step.status === "current" ? "ring-2 ring-neon-cyan animate-pulse-glow" : ""}`}>
                <Icon className={`h-4 w-4 ${config.color}`} />
              </div>
              <div className={`gradient-card rounded-xl p-5 ${step.status === "current" ? "glow-cyan ring-1 ring-neon-cyan/30" : ""}`}>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-display font-bold text-foreground text-sm">{step.title}</h3>
                  <span className="text-xs text-muted-foreground font-mono">{step.weeks}</span>
                </div>
                <p className="text-xs text-muted-foreground">{step.description}</p>
                {step.status === "current" && (
                  <button className="mt-3 text-xs font-display text-primary flex items-center gap-1">
                    Continue Learning <ChevronRight className="h-3 w-3" />
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  </div>
);

export default RoadmapPage;
