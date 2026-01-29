import { api } from "@/convex/_generated/api.js";
import { useQuery } from "convex/react";

export type UserRole = "admin" | "analyst" | "viewer";

export function useUserRole() {
  const user = useQuery(api.users.getCurrentUser);

  return {
    user,
    isLoading: user === undefined,
    isAdmin: user?.role === "admin",
    isAnalyst: user?.role === "analyst",
    isViewer: user?.role === "viewer",
    hasRole: (roles: UserRole[]) => {
      return user ? roles.includes(user.role) : false;
    },
    canAccessAnalytics: user?.role === "admin" || user?.role === "analyst",
    canManageUsers: user?.role === "admin",
  };
}
