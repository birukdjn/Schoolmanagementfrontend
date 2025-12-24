// app/(protected)/admin/page.tsx

"use client";

import React from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";

// Dummy data for quick visualization (Replace with fetched API data later)
const dummyMetrics = [
  { title: "Active Users", value: "450", icon: "👤" },
  { title: "Total Departments", value: "12", icon: "🏛️" },
  { title: "Total Courses", value: "185", icon: "📚" },
  { title: "Pending Enrollments", value: "15", icon: "📝" },
];

const managementLinks = [
  {
    title: "Department Management",
    href: "/admin/departments",
    description: "Create, edit, and manage academic departments.",
    icon: "🏛️",
  },
  {
    title: "Course Management",
    href: "/admin/courses",
    description: "Create, edit, and manage all course offerings.",
    icon: "📚",
  },
  {
    title: "User Management",
    href: "/admin/users",
    description: "Manage student, faculty, and administrator accounts.",
    icon: "👥",
  },
  {
    title: "Enrollment Management",
    href: "/admin/enrollments",
    description: "Handle student course registration and status.",
    icon: "📝",
  },
];

const AdminDashboardPage: React.FC = () => {
  const { user } = useAuth();

  const firstName = user?.firstName || "Admin";

  return (
    <div className="container mx-auto p-6">
      {" "}
      <header className="mb-8">
        {" "}
        <h1 className="text-4xl font-extrabold text-gray-900">
          Welcome back, {firstName}! 👋{" "}
        </h1>{" "}
        <p className="text-lg text-gray-600 mt-2">
          Administrator Control Panel Overview{" "}
        </p>{" "}
      </header>
      <section className="mb-10">
        {" "}
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">
          Key System Metrics{" "}
        </h2>{" "}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {" "}
          {dummyMetrics.map((metric) => (
            <div
              key={metric.title}
              className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 transition duration-300 hover:shadow-xl"
            >
              {" "}
              <div className="flex items-center space-x-3">
                <span className="text-3xl">{metric.icon}</span> {" "}
                <div>
                  {" "}
                  <p className="text-sm font-medium text-gray-500">
                    {metric.title}{" "}
                  </p>{" "}
                  <p className="text-3xl font-bold text-gray-900">
                    {metric.value}{" "}
                  </p>{" "}
                </div>{" "}
              </div>{" "}
            </div>
          ))}{" "}
        </div>{" "}
      </section>{" "}
      <section>
        {" "}
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">
          Quick Management Access{" "}
        </h2>{" "}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {" "}
          {managementLinks.map((link) => (
            <Link key={link.href} href={link.href} passHref legacyBehavior>
              {" "}
              <a className="bg-white p-6 rounded-xl shadow-md border border-gray-200 block transition duration-200 hover:bg-gray-50 hover:shadow-lg">
                {" "}
                <h3 className="text-xl font-bold text-indigo-700 flex items-center">
                  <span className="mr-3">{link.icon}</span>
                  {link.title}{" "}
                </h3>{" "}
                <p className="text-gray-500 mt-2">{link.description}</p>{" "}
              </a>{" "}
            </Link>
          ))}{" "}
        </div>{" "}
      </section>{" "}
    </div>
  );
};

export default AdminDashboardPage;
