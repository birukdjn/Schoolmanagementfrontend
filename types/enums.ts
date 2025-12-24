// src/types/enums.ts (Corrected)

// --- Runtime Value Exports (for use in logic like AdminLayout) ---
export const UserRoles = {
  Guest: "Guest",
  Student: "Student",
  Teacher: "Teacher",
  Admin: "Admin",
} as const;

// --- Type Exports (for use in interfaces/DTOs) ---
export type GenderEnum = "Male" | "Female";
export type SemesterEnum = "Semester1" | "Semester2";

// The type is derived from the constant object keys
export type UserRoleEnum = (typeof UserRoles)[keyof typeof UserRoles];

