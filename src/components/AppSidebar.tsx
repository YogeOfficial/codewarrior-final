import {
  Home, LayoutDashboard, Brain, Trophy, User, Shield, Swords, BookOpen, Code2,
  Target, Medal, GitBranch, Flame, Award, MessageSquare,
  BarChart3, Zap, Sun, Moon, Linkedin, Route, Wrench
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";
import { useTheme } from "next-themes";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from "@/components/ui/sidebar";
import { useAdmin } from "@/admin/contexts/AdminContext";

const mainNav = [
  { title: "Home", url: "/", icon: Home },
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "AI Mentor", url: "/ai-mentor", icon: Brain },
  { title: "Quiz Challenge", url: "/quiz", icon: Zap },
  { title: "Leaderboard", url: "/leaderboard", icon: Trophy },
  { title: "Profile", url: "/profile", icon: User },
];

const learningNav = [
  { title: "Course Lessons", url: "/courses", icon: BookOpen },
  { title: "Skill Tree", url: "/skill-tree", icon: GitBranch },
  { title: "Story Mode", url: "/story-mode", icon: BookOpen },
  { title: "Code Playground", url: "/playground", icon: Code2 },
  { title: "Debugging Challenges", url: "/debugging", icon: Target },
  { title: "Interview Mode", url: "/interview", icon: MessageSquare },
];

const competitionNav = [
  { title: "PvP Battles", url: "/pvp", icon: Swords },
  { title: "Tournaments", url: "/tournaments", icon: Medal },
  { title: "Achievement Gallery", url: "/achievements", icon: Award },
  { title: "Streak Rewards", url: "/streaks", icon: Flame },
];

const careerNav = [
  { title: "Certifications", url: "/certifications", icon: Shield },
  { title: "GitHub Integration", url: "/github", icon: GitBranch },
  { title: "LinkedIn Integration", url: "/linkedin", icon: Linkedin },
  { title: "Analytics", url: "/analytics", icon: BarChart3 },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const { theme, setTheme } = useTheme();
  const { isAdmin } = useAdmin();

  const renderGroup = (label: string, items: typeof mainNav) => (
    <SidebarGroup>
      <SidebarGroupLabel className="font-display text-[10px] tracking-widest text-muted-foreground uppercase">
        {!collapsed && label}
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton asChild>
                <NavLink
                  to={item.url}
                  end={item.url === "/"}
                  className="hover:bg-secondary/80 text-muted-foreground transition-colors"
                  activeClassName="bg-primary/10 text-primary font-semibold"
                >
                  <item.icon className="mr-2 h-4 w-4 shrink-0" />
                  {!collapsed && <span className="text-sm">{item.title}</span>}
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );

  return (
    <Sidebar collapsible="icon">
      <SidebarContent className="py-2">
        <div className={`px-4 py-3 ${collapsed ? "text-center" : ""}`}>
          <h1 className="font-display font-bold text-primary text-glow-green text-lg">
            {collapsed ? "CW" : "CodeWarrior"}
          </h1>
          {!collapsed && <p className="text-[10px] text-muted-foreground font-mono">LEVEL UP YOUR CODE</p>}
        </div>
        {renderGroup("Main", mainNav)}
        {renderGroup("Learning", learningNav)}
        {renderGroup("Compete", competitionNav)}
        {renderGroup("Career", careerNav)}
        {isAdmin && renderGroup("Admin", [{ title: "Admin Panel", url: "/admin", icon: Shield }])}

        <div className="mt-auto px-3 pb-4">
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm text-muted-foreground hover:bg-secondary/80 hover:text-foreground transition-colors"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 shrink-0" />
            ) : (
              <Moon className="h-4 w-4 shrink-0" />
            )}
            {!collapsed && (
              <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
            )}
          </button>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}
