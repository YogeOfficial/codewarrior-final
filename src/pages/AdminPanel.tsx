import { motion } from "framer-motion";
import { Shield, Users, BookOpen, BarChart3, Settings } from "lucide-react";
import { currentUser, leaderboard, courses } from "@/data/mockData";

const AdminPanel = () => (
  <div className="p-6 max-w-5xl mx-auto space-y-6">
    <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
      <Shield className="h-8 w-8 text-neon-pink" /> Admin Panel
    </h1>

    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {[
        { icon: <Users className="h-5 w-5 text-neon-cyan" />, label: "Total Users", value: "2,847" },
        { icon: <BookOpen className="h-5 w-5 text-neon-green" />, label: "Active Courses", value: courses.length },
        { icon: <BarChart3 className="h-5 w-5 text-neon-purple" />, label: "Quizzes Taken", value: "12,350" },
        { icon: <Settings className="h-5 w-5 text-neon-orange" />, label: "Reports", value: "3" },
      ].map((s, i) => (
        <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="gradient-card rounded-xl p-4">
          <div className="flex items-center gap-3">
            {s.icon}
            <div>
              <p className="text-xs text-muted-foreground uppercase font-mono">{s.label}</p>
              <p className="text-xl font-display font-bold text-foreground">{s.value}</p>
            </div>
          </div>
        </motion.div>
      ))}
    </div>

    <div className="gradient-card rounded-xl p-6">
      <h3 className="font-display font-bold text-foreground mb-4">Recent Users</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-muted-foreground font-mono uppercase border-b border-border">
              <th className="text-left py-2">User</th>
              <th className="text-left py-2">Level</th>
              <th className="text-left py-2">XP</th>
              <th className="text-left py-2">Streak</th>
            </tr>
          </thead>
          <tbody>
            {leaderboard.slice(0, 5).map((u) => (
              <tr key={u.rank} className="border-b border-border last:border-0">
                <td className="py-3 flex items-center gap-2">
                  <span className="text-lg">{u.avatar}</span>
                  <span className="text-foreground">{u.username}</span>
                </td>
                <td className="py-3 font-mono text-muted-foreground">{u.level}</td>
                <td className="py-3 font-mono text-primary">{u.xp.toLocaleString()}</td>
                <td className="py-3 font-mono text-neon-orange">{u.streak}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

export default AdminPanel;
