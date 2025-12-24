// app/(protected)/dashboard/page.tsx

"use client";

import React from "react";
import { useAuth } from "@/hooks/useAuth";
// We still import UserRoleEnum, but only for type annotation, not value access.
import { UserRoleEnum } from "@/types/enums";

export default function DashboardPage() {
  const { user, hasRole } = useAuth();

  if (!user) {
    // This case should be rare since the layout protects the route,
    // but useful for client-side rendering protection.
    return <div>Loading user data...</div>;
  }

  // Determine the appropriate greeting based on the user's role
  const getGreeting = () => {
    switch (user.role) {
      // FIX: Use string literals instead of the type 'UserRoleEnum.Admin'
      case "Admin":
        return `Welcome, Administrator ${user.fullName}!`;
      case "Faculty":
        return `Hello, Professor ${user.fullName}.`;
      case "Student":
        return `Welcome back, ${user.fullName}.`;
      default:
        return `Welcome back!`;
    }
  };

  return (
    <div className="space-y-8">
      {/* --- Greeting Section --- */}
      <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-indigo-600">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {getGreeting()}
        </h1>
        <p className="text-lg text-gray-600">
          You are signed in as a **{user.role}**.
        </p>
      </div>

      {/* --- Quick Links / Widgets Section --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Widget 1: My Profile (Available to all) */}
        <DashboardWidget
          title="My Profile"
          description="View and update your personal details and password."
          link={`/profile/${user.userId}`}
          icon="👤"
        />

        {/* Widget 2: Role-Specific Link (Admin) */}
        {/* FIX: Use string literal 'Admin' */}
        {hasRole("Admin") && (
          <DashboardWidget
            title="Manage Users"
            description="View, activate, deactivate, and assign roles to users."
            link="/admin/users"
            icon="👑"
          />
        )}

        {/* Widget 3: Role-Specific Link (Students/Faculty) */}
        {/* FIX: Use string literal 'Student' */}
        {hasRole("Student") && (
          <DashboardWidget
            title="Course Enrollment"
            description="View your current courses and grades."
            link="/enrollment" // Assumed future route
            icon="📚"
          />
        )}

        {/* FIX: Use string literal 'Faculty' */}
        {hasRole("Faculty") && (
          <DashboardWidget
            title="Manage Courses"
            description="View and update the courses you teach."
            link="/courses/my" // Assumed future route
            icon="🎓"
          />
        )}
      </div>

      {/* Placeholder for future features */}
      <div className="text-center py-12 text-gray-500 border-t mt-8">
        More features and notifications coming soon...
      </div>
    </div>
  );
}

// Simple component for the Dashboard Widgets
const DashboardWidget: React.FC<{
  title: string;
  description: string;
  link: string;
  icon: string;
}> = ({ title, description, link, icon }) => {
  return (
    <a
      href={link}
      className="block p-6 bg-white rounded-lg shadow-md hover:shadow-xl transition duration-200 transform hover:scale-[1.02] border border-gray-100"
    >
      <div className="text-4xl mb-4">{icon}</div>
      <h2 className="text-xl font-semibold text-indigo-700 mb-2">{title}</h2>
      <p className="text-sm text-gray-500">{description}</p>
    </a>
  );
};
