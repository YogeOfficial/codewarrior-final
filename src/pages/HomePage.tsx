import { motion } from "framer-motion";
import { courses } from "@/data/mockData";
import CourseCard from "@/components/CourseCard";
import StatCard from "@/components/StatCard";
import { useNavigate } from "react-router-dom";

import { Zap, Trophy, Target, Flame, Loader2 } from "lucide-react";
import { useProfile } from "@/hooks/useProfile";

const HomePage = () => {
  const navigate = useNavigate();
  
  const { profile, quizStats, loading } = useProfile();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-full">
      <div className="p-6 space-y-8 overflow-auto">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="gradient-hero rounded-xl p-8 grid-bg relative overflow-hidden"
        >
          <div className="relative z-10">
            <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-2">
              Welcome back, <span className="text-primary text-glow-green">{profile?.username || "Coder"}</span>
            </h1>
            <p className="text-lg text-muted-foreground font-body max-w-xl">
              Your coding quest continues. Complete challenges, earn XP, and climb the ranks to become a Code Legend.
            </p>
            <div className="flex gap-3 mt-6">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate("/quiz")}
                className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-display font-bold text-sm glow-green"
              >
                ⚡ Start Challenge
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate("/dashboard")}
                className="bg-secondary text-secondary-foreground px-6 py-3 rounded-lg font-display font-bold text-sm"
              >
                📊 Dashboard
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon={<Zap className="h-5 w-5 text-primary" />} label="Total XP" value={(profile?.xp || 0).toLocaleString()} />
          <StatCard icon={<Trophy className="h-5 w-5 text-neon-yellow" />} label="Level" value={profile?.level || 1} glowClass="glow-cyan" />
          <StatCard icon={<Target className="h-5 w-5 text-neon-cyan" />} label="Quizzes" value={quizStats.completed} />
          <StatCard icon={<Flame className="h-5 w-5 text-neon-orange" />} label="Streak" value={`${profile?.streak || 0} days`} glowClass="glow-purple" />
        </div>

        {/* Courses */}
        <div>
          <h2 className="text-2xl font-display font-bold text-foreground mb-4">Your Learning Paths</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {courses.map((course, i) => (
              <motion.div key={course.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <CourseCard course={course} />
              </motion.div>
            ))}
          </div>
        </div>
      </div>

    </div>

  );
};

export default HomePage;
