import { useState } from "react";
import { motion } from "framer-motion";
import { Linkedin, Check, Share2, Briefcase, Award, ExternalLink, User } from "lucide-react";
import { useProfile } from "@/hooks/useProfile";

const FEATURES = [
  {
    icon: User,
    title: "Profile Showcase",
    description: "Display your CodeWarrior achievements, skills, and learning progress on your LinkedIn profile.",
    details: [
      "Auto-sync your coding stats to LinkedIn",
      "Showcase completed courses and certifications",
      "Display your current rank and XP level",
      "Share your skill tree progress publicly",
    ],
  },
  {
    icon: Briefcase,
    title: "Job Matching",
    description: "Match your completed courses and skills with relevant LinkedIn job postings.",
    details: [
      "AI-powered job matching based on your skills",
      "See which jobs match your completed courses",
      "Get recommendations for skills to learn next",
      "Track in-demand skills in your field",
    ],
  },
  {
    icon: Award,
    title: "Certificate Sharing",
    description: "Share your earned certifications directly to your LinkedIn profile with one click.",
    details: [
      "One-click certificate sharing to LinkedIn",
      "Professional certificate format for recruiters",
      "Verified badges on your LinkedIn profile",
      "Share exam scores and completion dates",
    ],
  },
];

const LinkedInIntegration = () => {
  const { profile } = useProfile();
  const [activeTab, setActiveTab] = useState(0);

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
        <Linkedin className="h-8 w-8 text-primary" /> LinkedIn Integration
      </h1>
      <p className="text-muted-foreground text-sm">
        Connect your CodeWarrior journey with your professional network
      </p>

      {/* Connect Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="gradient-card rounded-xl p-6 text-center"
      >
        <div className="text-5xl mb-4">💼</div>
        <h2 className="font-display font-bold text-foreground text-xl mb-2">
          Connect Your LinkedIn
        </h2>
        <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
          Hey {profile?.username || "Coder"}! Link your LinkedIn account to showcase achievements,
          find matching jobs, and share certifications with your professional network.
        </p>
        <button className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-display font-bold flex items-center gap-2 mx-auto hover:opacity-90 transition-opacity">
          <Linkedin className="h-4 w-4" /> Connect LinkedIn
        </button>
      </motion.div>

      {/* Feature Tabs */}
      <div className="flex gap-2">
        {FEATURES.map((f, i) => (
          <button
            key={f.title}
            onClick={() => setActiveTab(i)}
            className={`flex-1 text-xs font-mono px-3 py-2 rounded-lg border transition-colors flex items-center justify-center gap-2 ${
              activeTab === i
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-secondary text-secondary-foreground border-border hover:border-primary/50"
            }`}
          >
            <f.icon className="h-3.5 w-3.5" />
            {f.title}
          </button>
        ))}
      </div>

      {/* Active Feature Detail */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="gradient-card rounded-xl p-6"
      >
        <div className="flex items-center gap-3 mb-3">
          {(() => {
            const Icon = FEATURES[activeTab].icon;
            return <Icon className="h-6 w-6 text-primary" />;
          })()}
          <h3 className="font-display font-bold text-foreground text-lg">
            {FEATURES[activeTab].title}
          </h3>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          {FEATURES[activeTab].description}
        </p>
        <div className="space-y-2.5">
          {FEATURES[activeTab].details.map((d, i) => (
            <div key={i} className="flex items-center gap-3 text-sm text-muted-foreground">
              <Check className="h-4 w-4 text-primary shrink-0" />
              <span>{d}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Stats Preview */}
      <div className="gradient-card rounded-xl p-6">
        <h3 className="font-display font-bold text-foreground mb-4 flex items-center gap-2">
          <Share2 className="h-5 w-5 text-primary" /> What Gets Shared
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Level", value: profile?.level || 1, emoji: "⭐" },
            { label: "XP Earned", value: profile?.xp || 0, emoji: "💎" },
            { label: "Streak", value: `${profile?.streak || 0} days`, emoji: "🔥" },
            { label: "Rank", value: profile?.rank || "Newbie", emoji: "🏆" },
          ].map((s) => (
            <div key={s.label} className="bg-secondary rounded-lg p-3 text-center">
              <div className="text-lg mb-1">{s.emoji}</div>
              <div className="text-sm font-bold text-foreground">{s.value}</div>
              <div className="text-xs text-muted-foreground font-mono">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LinkedInIntegration;
