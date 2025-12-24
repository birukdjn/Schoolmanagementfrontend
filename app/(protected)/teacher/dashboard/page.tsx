// app/(protected)/teacher/dashboard/page.tsx

"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { getAllCourses } from "@/services/course.service";
import { getAllEnrollments, updateEnrollment } from "@/services/enrollment.service";
import { ReadCourseDto } from "@/types/course";
import { ReadEnrollmentDto, UpdateEnrollmentDto } from "@/types/enrollment";
import { toast } from "react-toastify";

const TeacherDashboard: React.FC = () => {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [courses, setCourses] = useState<ReadCourseDto[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<ReadCourseDto | null>(null);
  const [enrollments, setEnrollments] = useState<ReadEnrollmentDto[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingEnrollments, setLoadingEnrollments] = useState(false);

  useEffect(() => {
    if (!isLoading && user?.role !== "Teacher") {
      router.push("/dashboard");
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await getAllCourses();
        setCourses(response);
      } catch (error) {
        console.error("Failed to fetch courses:", error);
        toast.error("Failed to load courses");
      } finally {
        setLoadingCourses(false);
      }
    };

    if (user?.role === "Teacher") {
      fetchCourses();
    }
  }, [user]);

  const handleSelectCourse = async (course: ReadCourseDto) => {
    setSelectedCourse(course);
    setLoadingEnrollments(true);
    try {
      const response = await getAllEnrollments();
      // Filter enrollments for the selected course
      const courseEnrollments = response.data.filter(
        (e) => e.courseId === course.courseId
      );
      setEnrollments(courseEnrollments);
    } catch (error) {
      console.error("Failed to fetch enrollments:", error);
      toast.error("Failed to load enrollments");
    } finally {
      setLoadingEnrollments(false);
    }
  };

  const handleGradeUpdate = async (enrollment: ReadEnrollmentDto, newGrade: string) => {
    try {
      const updateDto: UpdateEnrollmentDto = {
        enrollmentId: enrollment.enrollmentId,
        year: enrollment.year,
        semester: enrollment.semester,
        grade: newGrade,
      };
      await updateEnrollment(enrollment.enrollmentId, updateDto);
      toast.success("Grade updated successfully!");
      // Refresh enrollments
      if (selectedCourse) {
        handleSelectCourse(selectedCourse);
      }
    } catch (error) {
      console.error("Failed to update grade:", error);
      toast.error("Failed to update grade");
    }
  };

  if (isLoading || loadingCourses) {
    return <div className="text-center py-10">Loading dashboard...</div>;
  }

  return (
    <div className="container mx-auto p-4 sm:p-6">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800 mb-2">
          👨‍🏫 Teacher Dashboard
        </h1>
        <p className="text-sm sm:text-base text-gray-600">
          Welcome back, <span className="font-semibold">{user?.username}</span>!
          Manage your courses and student grades.
        </p>
      </div>

      {/* Assigned Courses */}
      <div className="mb-6 sm:mb-8">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4">My Courses</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map((course) => (
            <div
              key={course.courseId}
              className={`p-4 rounded-lg border-2 cursor-pointer transition ${
                selectedCourse?.courseId === course.courseId
                  ? "border-indigo-600 bg-indigo-50"
                  : "border-gray-300 bg-white hover:border-indigo-400"
              }`}
              onClick={() => handleSelectCourse(course)}
            >
              <h3 className="font-bold text-lg text-gray-800">{course.code}</h3>
              <p className="text-gray-600">{course.title}</p>
              <p className="text-sm text-gray-500 mt-2">{course.departmentName}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Enrollment Grading Section */}
      {selectedCourse && (
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4">
            Class Roster - {selectedCourse.code}
          </h2>
          {loadingEnrollments ? (
            <p className="text-center py-4">Loading enrollments...</p>
          ) : enrollments.length === 0 ? (
            <p className="text-center py-4 text-gray-500">
              No students enrolled in this course.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Student Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Year
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Semester
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Current Grade
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {enrollments.map((enrollment) => (
                  <tr key={enrollment.enrollmentId}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {enrollment.studentName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {enrollment.year}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {enrollment.semester}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {enrollment.grade || "Not graded"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <input
                        type="text"
                        placeholder="Enter grade"
                        className="border border-gray-300 rounded px-2 py-1 mr-2 w-20"
                        onBlur={(e) => {
                          if (e.target.value) {
                            handleGradeUpdate(enrollment, e.target.value);
                            e.target.value = "";
                          }
                        }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TeacherDashboard;
