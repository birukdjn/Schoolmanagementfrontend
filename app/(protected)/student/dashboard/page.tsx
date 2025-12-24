// app/(protected)/student/dashboard/page.tsx

"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { getAllEnrollments, withdrawEnrollment } from "@/services/enrollment.service";
import { ReadEnrollmentDto } from "@/types/enrollment";
import { toast } from "react-toastify";
import Link from "next/link";

const StudentDashboard: React.FC = () => {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [enrollments, setEnrollments] = useState<ReadEnrollmentDto[]>([]);
  const [loadingEnrollments, setLoadingEnrollments] = useState(true);

  useEffect(() => {
    if (!isLoading && user?.role !== "Student") {
      router.push("/dashboard");
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    const fetchEnrollments = async () => {
      try {
        const response = await getAllEnrollments();
        // Filter enrollments for current student
        const myEnrollments = response.data.filter(
          (e) => e.studentId === user?.userId
        );
        setEnrollments(myEnrollments);
      } catch (error) {
        console.error("Failed to fetch enrollments:", error);
        toast.error("Failed to load enrollments");
      } finally {
        setLoadingEnrollments(false);
      }
    };

    if (user?.role === "Student") {
      fetchEnrollments();
    }
  }, [user]);

  const handleWithdraw = async (enrollmentId: number) => {
    if (confirm("Are you sure you want to withdraw from this course?")) {
      try {
        await withdrawEnrollment(enrollmentId, "W");
        toast.success("Successfully withdrawn from course");
        // Refresh enrollments
        const response = await getAllEnrollments();
        const myEnrollments = response.data.filter(
          (e) => e.studentId === user?.userId
        );
        setEnrollments(myEnrollments);
      } catch (error) {
        console.error("Failed to withdraw:", error);
        toast.error("Failed to withdraw from course");
      }
    }
  };

  if (isLoading || loadingEnrollments) {
    return <div className="text-center py-10">Loading dashboard...</div>;
  }

  return (
    <div className="container mx-auto p-4 sm:p-6">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800 mb-2">
          🎓 Student Dashboard
        </h1>
        <p className="text-sm sm:text-base text-gray-600">
          Welcome back, <span className="font-semibold">{user?.username}</span>!
          Track your academic progress.
        </p>
      </div>

      {/* Personal Profile Section */}
      <div className="bg-white p-4 sm:p-6 rounded-xl shadow-lg mb-6 sm:mb-8">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4">My Profile</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">Email</p>
            <p className="font-semibold text-gray-800">{user?.email}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Username</p>
            <p className="font-semibold text-gray-800">{user?.username}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Role</p>
            <p className="font-semibold text-gray-800">{user?.role}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Phone</p>
            <p className="font-semibold text-gray-800">{user?.phone || "N/A"}</p>
          </div>
        </div>
        <div className="mt-6 flex flex-col sm:flex-row gap-3 sm:gap-4">
          <Link href={`/profile/${user?.userId}`}>
            <Button variant="secondary">Update Profile</Button>
          </Link>
          <Link href={`/profile/${user?.userId}/change-password`}>
            <Button variant="secondary">Change Password</Button>
          </Link>
        </div>
      </div>

      {/* My Enrollments Section */}
      <div className="bg-white p-4 sm:p-6 rounded-xl shadow-lg">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4">
          My Enrollments ({enrollments.length})
        </h2>
        {enrollments.length === 0 ? (
          <p className="text-center py-8 text-gray-500">
            You are not enrolled in any courses yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {enrollments.map((enrollment) => (
              <div
                key={enrollment.enrollmentId}
                className="border border-gray-300 rounded-lg p-4 hover:shadow-lg transition"
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg text-gray-800">
                    {enrollment.courseCode}
                  </h3>
                  {enrollment.grade ? (
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                      {enrollment.grade}
                    </span>
                  ) : (
                    <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm">
                      In Progress
                    </span>
                  )}
                </div>
                <p className="text-gray-700 mb-2">{enrollment.courseTitle}</p>
                <div className="text-sm text-gray-500 space-y-1 mb-4">
                  <p>Year: {enrollment.year}</p>
                  <p>Semester: {enrollment.semester}</p>
                </div>
                {!enrollment.grade && (
                  <Button
                    size="sm"
                    variant="danger"
                    className="w-full"
                    onClick={() => handleWithdraw(enrollment.enrollmentId)}
                  >
                    Withdraw
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
