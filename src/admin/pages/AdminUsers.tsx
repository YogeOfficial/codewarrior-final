import { useState } from "react";
import { motion } from "framer-motion";
import {
  Search, Trash2, Shield, ChevronLeft, ChevronRight,
  UserCheck, UserX, RefreshCcw, Filter
} from "lucide-react";
import { useAdminUsers, useDeleteUser, useUpdateUserRole } from "@/admin/hooks/useAdminData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { toast } from "sonner";

const PAGE_SIZE = 10;

const rankColor: Record<string, string> = {
  Newbie: "text-muted-foreground border-border",
  "Beginner": "text-neon-green border-neon-green/30",
  "Intermediate": "text-neon-cyan border-neon-cyan/30",
  "Advanced": "text-accent border-accent/30",
  "Expert": "text-neon-orange border-neon-orange/30",
  "Elite Coder": "text-neon-pink border-neon-pink/30",
};

export default function AdminUsers() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [roleTarget, setRoleTarget] = useState<{ userId: string; username: string } | null>(null);
  const [selectedRole, setSelectedRole] = useState("user");

  const { data, isLoading, refetch } = useAdminUsers(debouncedSearch, page, PAGE_SIZE);
  const deleteMutation = useDeleteUser();
  const roleMutation = useUpdateUserRole();

  const handleSearch = (v: string) => {
    setSearch(v);
    // Simple debounce
    setTimeout(() => setDebouncedSearch(v), 300);
    setPage(0);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget);
      toast.success("User deleted.");
    } catch {
      toast.error("Failed to delete user.");
    }
    setDeleteTarget(null);
  };

  const handleRoleUpdate = async () => {
    if (!roleTarget) return;
    try {
      await roleMutation.mutateAsync({ userId: roleTarget.userId, role: selectedRole });
      toast.success(`Role updated to ${selectedRole}.`);
    } catch {
      toast.error("Failed to update role.");
    }
    setRoleTarget(null);
  };

  const total = data?.total ?? 0;
  const users = data?.users ?? [];
  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">User Management</h1>
          <p className="text-sm text-muted-foreground mt-1">{total.toLocaleString()} registered users</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} className="gap-2 border-border/50">
          <RefreshCcw className="h-3.5 w-3.5" />
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search users…"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-9 bg-secondary/50 border-border/50"
          />
        </div>
      </div>

      {/* Table */}
      <Card className="gradient-card border-border/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-secondary/20">
                {["User", "Level", "XP", "Streak", "Rank", "Joined", "Actions"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs text-muted-foreground font-mono uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: PAGE_SIZE }).map((_, i) => (
                  <tr key={i} className="border-b border-border/20">
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <Skeleton className="h-5 w-full" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((user, i) => (
                  <motion.tr
                    key={user.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.02 }}
                    className="border-b border-border/20 last:border-0 hover:bg-secondary/20 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-base">{user.avatar}</span>
                        <div>
                          <p className="font-medium text-foreground">{user.username}</p>
                          <p className="text-xs text-muted-foreground font-mono">{user.user_id.slice(0, 8)}…</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-muted-foreground">{user.level}</td>
                    <td className="px-4 py-3 font-mono text-neon-cyan">{user.xp.toLocaleString()}</td>
                    <td className="px-4 py-3 font-mono text-neon-orange">{user.streak}🔥</td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className={`text-xs ${rankColor[user.rank] ?? "text-muted-foreground border-border"}`}>
                        {user.rank}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs font-mono">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-accent hover:bg-accent/10"
                          title="Manage Role"
                          onClick={() => { setRoleTarget({ userId: user.user_id, username: user.username }); setSelectedRole("admin"); }}
                        >
                          <Shield className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                          title="Delete User"
                          onClick={() => setDeleteTarget(user.user_id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border/50">
            <p className="text-xs text-muted-foreground font-mono">
              Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, total)} of {total}
            </p>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7 border-border/50"
                disabled={page === 0}
                onClick={() => setPage((p) => p - 1)}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7 border-border/50"
                disabled={page >= totalPages - 1}
                onClick={() => setPage((p) => p + 1)}
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Delete Dialog */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground font-display flex items-center gap-2">
              <UserX className="h-5 w-5 text-destructive" /> Delete User
            </DialogTitle>
            <DialogDescription>
              This will permanently delete the user's profile and all associated data. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending}>
              {deleteMutation.isPending ? "Deleting…" : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Role Dialog */}
      <Dialog open={!!roleTarget} onOpenChange={() => setRoleTarget(null)}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground font-display flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-accent" /> Update Role
            </DialogTitle>
            <DialogDescription>
              Change the role for <strong>{roleTarget?.username}</strong>.
            </DialogDescription>
          </DialogHeader>
          <Select value={selectedRole} onValueChange={setSelectedRole}>
            <SelectTrigger className="bg-secondary border-border/50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-card border-border">
              {["user", "moderator", "admin", "super_admin"].map((r) => (
                <SelectItem key={r} value={r}>{r.replace("_", " ")}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRoleTarget(null)}>Cancel</Button>
            <Button onClick={handleRoleUpdate} disabled={roleMutation.isPending} className="bg-accent hover:bg-accent/80">
              {roleMutation.isPending ? "Saving…" : "Update Role"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
