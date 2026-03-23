import { supabase } from "@/integrations/supabase/client";

// Map certification exam titles to badge names
const certBadgeMap: Record<string, string> = {
  "JavaScript Fundamentals": "JS Certified",
  "Python Fundamentals": "Python Certified",
  "Java Fundamentals": "Java Certified",
  "C# Fundamentals": "C# Certified",
  "PHP Fundamentals": "PHP Certified",
  "Advanced JavaScript": "Advanced JS Master",
  "Advanced Python": "Advanced Python Master",
  "MySQL Mastery": "MySQL Expert",
  "PostgreSQL Mastery": "PostgreSQL Expert",
  "MongoDB Mastery": "MongoDB Expert",
  "Redis Mastery": "Redis Expert",
  "Full Stack Developer": "Full Stack Legend",
};

// Milestone badge thresholds
const lessonMilestones = [
  { count: 1, name: "First Lesson" },
  { count: 10, name: "10 Lessons" },
  { count: 50, name: "50 Lessons" },
  { count: 100, name: "100 Lessons" },
];

const quizMilestones = [
  { count: 1, name: "Quiz Starter" },
  { count: 50, name: "Quiz Champion" },
];

const xpMilestones = [
  { xp: 1000, name: "XP Hunter" },
  { xp: 5000, name: "XP Master" },
  { xp: 10000, name: "XP Legend" },
];

export interface AwardedBadge {
  name: string;
  icon: string;
  rarity: string;
  description: string;
}

async function awardBadgeByName(userId: string, badgeName: string): Promise<AwardedBadge | undefined> {
  const { data: badge } = await supabase
    .from("badges")
    .select("id, name, icon, rarity, description")
    .eq("name", badgeName)
    .single();
  if (!badge) return;

  // Check if already awarded
  const { data: existing } = await supabase
    .from("user_badges")
    .select("id")
    .eq("user_id", userId)
    .eq("badge_id", badge.id)
    .maybeSingle();
  if (existing) return;

  await supabase.from("user_badges").insert({
    user_id: userId,
    badge_id: badge.id,
  });

  return { name: badge.name, icon: badge.icon, rarity: badge.rarity, description: badge.description };
}

/** Call after passing a certification exam */
export async function checkCertificationBadge(userId: string, examTitle: string): Promise<AwardedBadge | undefined> {
  const badgeName = certBadgeMap[examTitle];
  if (!badgeName) return;
  return awardBadgeByName(userId, badgeName);
}

/** Call after completing a lesson */
export async function checkLessonMilestones(userId: string): Promise<AwardedBadge[]> {
  const { count } = await supabase
    .from("lesson_progress")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("completed", true);

  const awarded: AwardedBadge[] = [];
  for (const m of lessonMilestones) {
    if ((count || 0) >= m.count) {
      const result = await awardBadgeByName(userId, m.name);
      if (result) awarded.push(result);
    }
  }
  return awarded;
}

/** Call after answering quiz questions */
export async function checkQuizMilestones(userId: string): Promise<AwardedBadge[]> {
  const { count } = await supabase
    .from("quiz_progress")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("correct", true);

  const awarded: AwardedBadge[] = [];
  for (const m of quizMilestones) {
    if ((count || 0) >= m.count) {
      const result = await awardBadgeByName(userId, m.name);
      if (result) awarded.push(result);
    }
  }
  return awarded;
}

/** Call after XP changes */
export async function checkXpMilestones(userId: string): Promise<AwardedBadge[]> {
  const { data: profile } = await supabase
    .from("profiles")
    .select("xp")
    .eq("user_id", userId)
    .single();

  const awarded: AwardedBadge[] = [];
  for (const m of xpMilestones) {
    if ((profile?.xp || 0) >= m.xp) {
      const result = await awardBadgeByName(userId, m.name);
      if (result) awarded.push(result);
    }
  }
  return awarded;
}

/** Run all milestone checks at once */
export async function checkAllMilestones(userId: string): Promise<AwardedBadge[]> {
  const [lessons, quizzes, xp] = await Promise.all([
    checkLessonMilestones(userId),
    checkQuizMilestones(userId),
    checkXpMilestones(userId),
  ]);
  return [...lessons, ...quizzes, ...xp];
}
