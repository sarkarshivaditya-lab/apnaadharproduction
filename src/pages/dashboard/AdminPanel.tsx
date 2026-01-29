import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api.js";
import { useUserRole } from "@/hooks/use-user-role.ts";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select.tsx";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table.tsx";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog.tsx";
import { Users, Shield, ShieldCheck, Eye, Trash2, UserCog } from "lucide-react";
import { toast } from "sonner";
import type { Id } from "@/convex/_generated/dataModel.d.ts";
import { InsightPanel } from "@/components/ui/insight-panel.tsx";
import { ComplianceFooter } from "@/components/ui/compliance-footer.tsx";

type UserRole = "admin" | "analyst" | "viewer";

const roleConfig: Record<UserRole, { label: string; icon: typeof Shield; color: string }> = {
  admin: { label: "Administrator", icon: ShieldCheck, color: "bg-red-500/10 text-red-600 border-red-200" },
  analyst: { label: "Analyst", icon: UserCog, color: "bg-blue-500/10 text-blue-600 border-blue-200" },
  viewer: { label: "Viewer", icon: Eye, color: "bg-gray-500/10 text-gray-600 border-gray-200" },
};

export default function AdminPanel() {
  const navigate = useNavigate();
  const { user: currentUser, isAdmin, isLoading: roleLoading } = useUserRole();
  const users = useQuery(api.users.getAllUsers, isAdmin ? {} : "skip");
  const updateRole = useMutation(api.users.updateUserRole);
  const deleteUser = useMutation(api.users.deleteUser);
  const [updatingUser, setUpdatingUser] = useState<Id<"users"> | null>(null);

  useEffect(() => {
    if (!roleLoading && !isAdmin) {
      navigate("/dashboard/enrolment-gap");
      toast.error("Admin access required");
    }
  }, [roleLoading, isAdmin, navigate]);

  if (roleLoading || !isAdmin) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const handleRoleChange = async (userId: Id<"users">, newRole: UserRole) => {
    setUpdatingUser(userId);
    try {
      await updateRole({ userId, role: newRole });
      toast.success("User role updated");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to update role";
      toast.error(message);
    } finally {
      setUpdatingUser(null);
    }
  };

  const handleDeleteUser = async (userId: Id<"users">) => {
    try {
      await deleteUser({ userId });
      toast.success("User deleted");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to delete user";
      toast.error(message);
    }
  };

  const usersByRole = {
    admin: users?.filter((u) => u.role === "admin").length ?? 0,
    analyst: users?.filter((u) => u.role === "analyst").length ?? 0,
    viewer: users?.filter((u) => u.role === "viewer").length ?? 0,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">User Administration</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage user access and permissions for the Aadhaar Insight Platform
        </p>
      </div>

      <InsightPanel>
        <strong>Role-Based Access Control:</strong> The platform implements three access levels: Administrators have full system access including user management; Analysts can access all analytics modules and data; Viewers have read-only access to reports and dashboards. Role assignments should follow the principle of least privilege.
      </InsightPanel>

      {/* Role Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(Object.entries(roleConfig) as [UserRole, typeof roleConfig.admin][]).map(([role, config]) => {
          const Icon = config.icon;
          return (
            <Card key={role}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-sm ${config.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">{config.label}s</p>
                      <p className="text-2xl font-bold">{usersByRole[role]}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Users className="h-5 w-5 text-muted-foreground" />
            <div>
              <CardTitle className="text-lg">System Users</CardTitle>
              <CardDescription>
                {users?.length ?? 0} registered users
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {users === undefined ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : users.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No users found</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => {
                  const config = roleConfig[user.role];
                  const isCurrentUser = user._id === currentUser?._id;
                  
                  return (
                    <TableRow key={user._id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-sm bg-primary/10 flex items-center justify-center">
                            <span className="text-sm font-medium text-primary">
                              {user.name?.charAt(0).toUpperCase() || "U"}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium">
                              {user.name || "Unnamed User"}
                              {isCurrentUser && (
                                <Badge variant="outline" className="ml-2 text-xs">You</Badge>
                              )}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {user.email || "No email"}
                      </TableCell>
                      <TableCell>
                        <Select
                          value={user.role}
                          onValueChange={(value) => handleRoleChange(user._id, value as UserRole)}
                          disabled={updatingUser === user._id}
                        >
                          <SelectTrigger className="w-36">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="admin">
                              <div className="flex items-center gap-2">
                                <ShieldCheck className="h-4 w-4" />
                                Administrator
                              </div>
                            </SelectItem>
                            <SelectItem value="analyst">
                              <div className="flex items-center gap-2">
                                <UserCog className="h-4 w-4" />
                                Analyst
                              </div>
                            </SelectItem>
                            <SelectItem value="viewer">
                              <div className="flex items-center gap-2">
                                <Eye className="h-4 w-4" />
                                Viewer
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-right">
                        {!isCurrentUser && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete User</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete {user.name || "this user"}? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDeleteUser(user._id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Role Permissions Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Role Permissions</CardTitle>
          <CardDescription>
            Access levels for each role in the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start gap-4 p-4 rounded-sm bg-red-500/5 border border-red-200/50">
              <ShieldCheck className="h-5 w-5 text-red-600 mt-0.5" />
              <div>
                <p className="font-medium text-red-700">Administrator</p>
                <p className="text-sm text-muted-foreground">
                  Full system access including user management, role assignments, and all analytics modules.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-4 rounded-sm bg-blue-500/5 border border-blue-200/50">
              <UserCog className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <p className="font-medium text-blue-700">Analyst</p>
                <p className="text-sm text-muted-foreground">
                  Access to all analytics modules including enrolment analysis, anomaly detection, predictive analytics, and risk scoring.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-4 rounded-sm bg-gray-500/5 border border-gray-200/50">
              <Eye className="h-5 w-5 text-gray-600 mt-0.5" />
              <div>
                <p className="font-medium text-gray-700">Viewer</p>
                <p className="text-sm text-muted-foreground">
                  Read-only access to view reports and dashboards. Cannot modify data or access administrative functions.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <ComplianceFooter />
    </div>
  );
}
