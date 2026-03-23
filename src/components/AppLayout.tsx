import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { useProfile } from "@/hooks/useProfile";
import { useAuth } from "@/contexts/AuthContext";
import XPBar from "@/components/XPBar";
import { Flame, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const AppLayout = ({ children }: { children: React.ReactNode }) => {
  const { profile, xpToNext } = useProfile();
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 flex items-center justify-between border-b border-border px-4 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
            <div className="flex items-center gap-3">
              <SidebarTrigger />
              <div className="hidden sm:block w-48">
                <XPBar current={profile?.xp ?? 0} max={xpToNext} level={profile?.level ?? 1} size="sm" showLabel={false} />
              </div>
              <span className="text-xs font-mono text-muted-foreground hidden sm:inline">
                LVL {profile?.level ?? 1}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1 text-neon-orange">
                <Flame className="h-4 w-4" />
                <span className="text-sm font-display font-bold">{profile?.streak ?? 0}</span>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-2 cursor-pointer rounded-lg px-2 py-1 hover:bg-accent transition-colors">
                  <span className="text-lg">{profile?.avatar ?? "🥷"}</span>
                  <span className="text-sm font-body font-semibold text-foreground hidden sm:inline">{profile?.username ?? "..."}</span>
                </DropdownMenuTrigger>
               <DropdownMenuContent align="end" className="w-40">
  <DropdownMenuItem
    onClick={() => navigate("/profile")}
    className="cursor-pointer"
  >
    👤 Profile
  </DropdownMenuItem>

  <DropdownMenuItem
    onClick={handleSignOut}
    className="text-destructive focus:text-destructive cursor-pointer"
  >
    <LogOut className="h-4 w-4 mr-2" />
    Sign Out
  </DropdownMenuItem>
</DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>
          <main className="flex-1 overflow-auto">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default AppLayout;
