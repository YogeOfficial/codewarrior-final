import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/contexts/AuthContext";
import { BadgeCelebrationProvider } from "@/contexts/BadgeCelebrationContext";
import { LevelUpProvider } from "@/contexts/LevelUpContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import AppLayout from "@/components/AppLayout";
import HomePage from "@/pages/HomePage";
import Dashboard from "@/pages/Dashboard";
import AIMentor from "@/pages/AIMentor";
import QuizChallenge from "@/pages/QuizChallenge";
import Leaderboard from "@/pages/Leaderboard";
import Profile from "@/pages/Profile";
import Certifications from "@/pages/Certifications";
import Achievements from "@/pages/Achievements";
import Tournaments from "@/pages/Tournaments";
import StreakRewards from "@/pages/StreakRewards";
import InterviewMode from "@/pages/InterviewMode";
import RoadmapPage from "@/pages/RoadmapPage";
import GitHubIntegration from "@/pages/GitHubIntegration";
import LinkedInIntegration from "@/pages/LinkedInIntegration";
import AnalyticsPage from "@/pages/AnalyticsPage";
import SkillTreePage from "@/pages/SkillTreePage";
import LoginPage from "@/pages/LoginPage";
import StoryMode from "@/pages/StoryMode";
import Playground from "@/pages/Playground";
import DebuggingChallenges from "@/pages/DebuggingChallenges";
import PvPBattles from "@/pages/PvPBattles";
import CourseLessons from "@/pages/CourseLessons";
import LessonViewer from "@/pages/LessonViewer";
import CertificationExam from "@/pages/CertificationExam";
import VerifyEmail from "@/pages/VerifyEmail";
import SignupPage from "@/pages/SignupPage";
import AuthCallback from "@/pages/AuthCallback";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";
import NotFound from "@/pages/NotFound";
import ComingSoon from "./pages/ComingSoon";
// ── Admin imports ────────────────────────────────────────────────────────────
import { AdminProvider } from "@/admin/contexts/AdminContext";
import AdminRoute from "@/admin/components/AdminRoute";
import { AdminLayout } from "@/admin/components/AdminLayout";
import AdminDashboard from "@/admin/pages/AdminDashboard";
import AdminUsers from "@/admin/pages/AdminUsers";
import AdminContent from "@/admin/pages/AdminContent";
import AdminAnalytics from "@/admin/pages/AdminAnalytics";
import AdminAchievements from "@/admin/pages/AdminAchievements";
import AdminActivity from "@/admin/pages/AdminActivity";
import AdminSettings from "@/admin/pages/AdminSettings";

// ... ALL IMPORTS SAME (no change)

const queryClient = new QueryClient();

/** Regular app route wrapper */
const P = ({ children }: { children: React.ReactNode }) => (
  <ProtectedRoute>
    <AppLayout>{children}</AppLayout>
  </ProtectedRoute>
);

/** Admin route wrapper */
const AR = ({ children }) => (
  <AdminRoute>
    <AdminLayout>{children}</AdminLayout>
  </AdminRoute>
);

const AppRoutes = () => (
  <Routes>

    {/* Public routes */}
    <Route path="/login" element={<LoginPage />} />
    <Route path="/signup" element={<SignupPage />} />
    <Route path="/verify-email" element={<VerifyEmail />} />
    <Route path="/auth/callback" element={<AuthCallback />} />
    <Route path="/forgot-password" element={<ForgotPassword />} />
    <Route path="/reset-password" element={<ResetPassword />} />

    {/* Main app routes */}
    <Route path="/" element={<P><HomePage /></P>} />
    <Route path="/dashboard" element={<P><Dashboard /></P>} />
    <Route path="/ai-mentor" element={<P><AIMentor /></P>} />
    <Route path="/quiz" element={<P><QuizChallenge /></P>} />
    <Route path="/leaderboard" element={<P><Leaderboard /></P>} />
    <Route path="/profile" element={<P><Profile /></P>} />
    <Route path="/certifications" element={<P><Certifications /></P>} />
    <Route path="/achievements" element={<P><Achievements /></P>} />
    <Route path="/tournaments" element={<P><Tournaments /></P>} />
    <Route path="/streaks" element={<P><StreakRewards /></P>} />
    <Route path="/interview" element={<P><InterviewMode /></P>} />
    <Route path="/roadmap" element={<P><RoadmapPage /></P>} />
    <Route path="/github" element={<P><GitHubIntegration /></P>} />
    <Route path="/linkedin" element={<P><LinkedInIntegration /></P>} />
    <Route path="/analytics" element={<P><AnalyticsPage /></P>} />
    <Route path="/skill-tree" element={<P><SkillTreePage /></P>} />
    <Route path="/story-mode" element={<P><StoryMode /></P>} />
    <Route path="/playground" element={<P><Playground /></P>} />
    <Route path="/debugging" element={<P><DebuggingChallenges /></P>} />
    <Route path="/pvp" element={<P><PvPBattles /></P>} />
    <Route path="/courses" element={<P><CourseLessons /></P>} />
    <Route path="/lesson/:lessonId" element={<P><LessonViewer /></P>} />
    <Route path="/certification/:examId" element={<P><CertificationExam /></P>} />

    {/* ✅ FIXED HERE */}
    <Route path="/coming-soon" element={<P><ComingSoon /></P>} />

    {/* Admin routes */}
    <Route path="/admin" element={<AR><AdminDashboard /></AR>} />
    <Route path="/admin/users" element={<AR><AdminUsers /></AR>} />
    <Route path="/admin/content" element={<AR><AdminContent /></AR>} />
    <Route path="/admin/analytics" element={<AR><AdminAnalytics /></AR>} />
    <Route path="/admin/achievements" element={<AR><AdminAchievements /></AR>} />
    <Route path="/admin/activity" element={<AR><AdminActivity /></AR>} />
    <Route path="/admin/settings" element={<AR><AdminSettings /></AR>} />

    <Route path="*" element={<NotFound />} />

  </Routes>
);

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <AdminProvider>
              <BadgeCelebrationProvider>
                <LevelUpProvider>
                  <AppRoutes />
                </LevelUpProvider>
              </BadgeCelebrationProvider>
            </AdminProvider>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;