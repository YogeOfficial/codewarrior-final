import { useState } from "react";
import { motion } from "framer-motion";
import { useProfile } from "@/hooks/useProfile";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import XPBar from "@/components/XPBar";
import BadgeCard from "@/components/BadgeCard";
import { Calendar, Code2, Award, Flame, Loader2, Pencil, Check, X, Volume2, VolumeX } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { isSfxMuted, setSfxMuted } from "@/lib/celebrationSounds";

const AVATAR_OPTIONS = ["🥷", "🧙", "👸", "🦅", "⚔️", "🐉", "🧙‍♂️", "🔍", "🦉", "🐍", "🦊", "🐺", "🦁", "🐻", "🎮", "💻", "🚀", "⭐", "🔥", "💎"];

const Profile = () => {
  const { profile, badges, xpToNext, quizStats, loading } = useProfile();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [username, setUsername] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState("");
  const [saving, setSaving] = useState(false);
  const [muted, setMuted] = useState(isSfxMuted());

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!profile) {
    return <div className="p-6 text-muted-foreground">Profile not found.</div>;
  }

  const daysActive = Math.floor((Date.now() - new Date(profile.created_at).getTime()) / 86400000);
  const earnedCount = badges.filter((b) => b.earned).length;

  const startEdit = () => {
    setUsername(profile.username);
    setSelectedAvatar(profile.avatar);
    setEditing(true);
  };

  const saveProfile = async () => {
    if (!user || !username.trim()) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ username: username.trim(), avatar: selectedAvatar })
      .eq("user_id", user.id);
    setSaving(false);
    if (error) {
      toast.error("Failed to update profile");
    } else {
      toast.success("Profile updated!");
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      setEditing(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="gradient-card rounded-xl p-8 text-center glow-green relative"
      >
        <button
          onClick={startEdit}
          className="absolute top-4 right-4 p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
        >
          <Pencil className="h-4 w-4" />
        </button>

        <div className="text-6xl mb-3">{profile.avatar}</div>
        <h1 className="text-3xl font-display font-bold text-foreground">{profile.username}</h1>
        <p className="text-primary font-mono text-sm mb-4">{profile.rank}</p>
        <div className="max-w-md mx-auto">
          <XPBar current={profile.xp} max={xpToNext} level={profile.level} size="lg" />
        </div>

        <div className="flex justify-center gap-8 mt-6">
          <div className="text-center">
            <Flame className="h-5 w-5 mx-auto text-neon-orange" />
            <p className="text-2xl font-display font-bold text-foreground">{profile.streak}</p>
            <p className="text-xs text-muted-foreground">Day Streak</p>
          </div>
          <div className="text-center">
            <Code2 className="h-5 w-5 mx-auto text-neon-cyan" />
            <p className="text-2xl font-display font-bold text-foreground">{quizStats.completed}</p>
            <p className="text-xs text-muted-foreground">Quizzes Done</p>
          </div>
          <div className="text-center">
            <Award className="h-5 w-5 mx-auto text-neon-purple" />
            <p className="text-2xl font-display font-bold text-foreground">{earnedCount}</p>
            <p className="text-xs text-muted-foreground">Badges</p>
          </div>
          <div className="text-center">
            <Calendar className="h-5 w-5 mx-auto text-muted-foreground" />
            <p className="text-2xl font-display font-bold text-foreground">{daysActive}</p>
            <p className="text-xs text-muted-foreground">Days Active</p>
          </div>
        </div>
      </motion.div>

      {/* Settings */}
      <div className="gradient-card rounded-xl p-5">
        <h2 className="text-lg font-display font-bold text-foreground mb-4">Settings</h2>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {muted ? <VolumeX className="h-4 w-4 text-muted-foreground" /> : <Volume2 className="h-4 w-4 text-primary" />}
            <div>
              <p className="text-sm font-body text-foreground">Celebration Sounds</p>
              <p className="text-xs text-muted-foreground">Play sound effects on badges & level-ups</p>
            </div>
          </div>
          <Switch
            checked={!muted}
            onCheckedChange={(checked) => {
              setMuted(!checked);
              setSfxMuted(!checked);
              toast.success(checked ? "Sounds enabled" : "Sounds muted");
            }}
          />
        </div>
      </div>

      {/* Edit Profile Dialog */}
      <Dialog open={editing} onOpenChange={setEditing}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="font-display text-foreground">Edit Profile</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 pt-2">
            <div>
              <label className="text-sm font-body text-muted-foreground mb-2 block">Username</label>
              <Input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="bg-secondary border-border text-foreground"
                maxLength={20}
              />
            </div>
            <div>
              <label className="text-sm font-body text-muted-foreground mb-2 block">Avatar</label>
              <div className="grid grid-cols-10 gap-2">
                {AVATAR_OPTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => setSelectedAvatar(emoji)}
                    className={`text-2xl p-2 rounded-lg transition-all ${
                      selectedAvatar === emoji
                        ? "bg-primary/20 ring-2 ring-primary scale-110"
                        : "hover:bg-secondary"
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setEditing(false)} className="border-border">
                <X className="h-4 w-4 mr-1" /> Cancel
              </Button>
              <Button onClick={saveProfile} disabled={saving || !username.trim()} className="bg-primary text-primary-foreground">
                {saving ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Check className="h-4 w-4 mr-1" />}
                Save
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <div>
        <h2 className="text-xl font-display font-bold text-foreground mb-4 flex items-center gap-2">
          <Award className="h-5 w-5 text-neon-purple" /> Achievement Gallery
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {badges.map((badge, i) => (
            <motion.div key={badge.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
              <BadgeCard badge={badge as any} />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Profile;
