import { motion } from "framer-motion";
import { GitBranch, Check } from "lucide-react";
import { useProfile } from "@/hooks/useProfile";

const GitHubIntegration = () => {
  const { profile } = useProfile();

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
        <GitBranch className="h-8 w-8 text-foreground" /> GitHub Integration
      </h1>
      <p className="text-muted-foreground">Sync your CodeWarrior projects with GitHub</p>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="gradient-card rounded-xl p-6 text-center">
        <div className="text-5xl mb-4">🐙</div>
        <h2 className="font-display font-bold text-foreground text-xl mb-2">Connect Your GitHub</h2>
        <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
          Hey {profile?.username || "Coder"}! Link your GitHub account to automatically push your projects, track contributions, and showcase your coding journey.
        </p>
        <button className="bg-foreground text-background px-6 py-3 rounded-lg font-display font-bold flex items-center gap-2 mx-auto">
          <GitBranch className="h-4 w-4" /> Connect GitHub
        </button>
      </motion.div>

      <div className="gradient-card rounded-xl p-6">
        <h3 className="font-display font-bold text-foreground mb-4">Features</h3>
        <div className="space-y-3">
          {[
            "Auto-push completed projects to GitHub repositories",
            "Track your contribution graph from CodeWarrior activity",
            "Generate README files for each project",
            "Create GitHub Pages portfolio from your profile",
          ].map((f, i) => (
            <div key={i} className="flex items-center gap-3 text-sm text-muted-foreground">
              <Check className="h-4 w-4 text-primary shrink-0" />
              <span>{f}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GitHubIntegration;
