// src/app/(protected)/admin/layout.tsx

"use client";

import { useAuth } from "@/hooks/useAuth";
import { UserRoleEnum, UserRoles } from "@/types/enums";
import { useRouter } from "next/navigation";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, hasRole, isLoading } = useAuth();
  const router = useRouter(); // 1. Wait for the main ProtectedLayout checks to finish loading

  if (isLoading) {
    return null;
  } // 2. Check if the authenticated user has the "Admin" role

  if (!user || !hasRole(UserRoles.Admin as UserRoleEnum)) {
    // If not authorized, redirect immediately
    router.replace("/dashboard"); // Return null to prevent rendering the admin content during the redirect

    return null;
  } // 3. If authorized, render the children

  return <>{children}</>;
}
