// app/(protected)/guest/dashboard/page.tsx

"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { getAllCourses } from "@/services/course.service";
import { getAllDepartments } from "@/services/department.service";
import { getAllUsers } from "@/services/user.service";
import { ReadCourseDto } from "@/types/course";
import { ReadDepartmentDto } from "@/types/department";
import { Input } from "@/components/ui/Input";

const GuestDashboard: React.FC = () => {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [courses, setCourses] = useState<ReadCourseDto[]>([]);
  const [departments, setDepartments] = useState<ReadDepartmentDto[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<ReadCourseDto[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    activeDepartments: 0,
    inactiveDepartments: 0,
    totalCourses: 0,
    totalStudents: 0,
    totalTeachers: 0,
    totalUsers: 0,
    hasUserAccess: false,
  });

  useEffect(() => {
    if (!isLoading && user?.role !== "Guest") {
      router.push("/dashboard");
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch courses and departments (publicly accessible)
        const [coursesRes, departmentsRes] = await Promise.all([
          getAllCourses(),
          getAllDepartments(),
        ]);
        
        setCourses(coursesRes);
        setFilteredCourses(coursesRes);
        setDepartments(departmentsRes);
        
        // Calculate department stats
        const activeDepts = departmentsRes.filter((d: ReadDepartmentDto) => d.isActive);
        const inactiveDepts = departmentsRes.filter((d: ReadDepartmentDto) => !d.isActive);
        
        // Try to fetch user data (may be restricted)
        let userStats = {
          totalStudents: 0,
          totalTeachers: 0,
          totalUsers: 0,
          hasUserAccess: false,
        };
        
        try {
          const usersRes = await getAllUsers();
          const teachers = usersRes.data.filter((u) => u.role === "Teacher");
          const students = usersRes.data.filter((u) => u.role === "Student");
          
          userStats = {
            totalStudents: students.length,
            totalTeachers: teachers.length,
            totalUsers: usersRes.data.length,
            hasUserAccess: true,
          };
        } catch (error: any) {
          // If 403, user doesn't have access - that's okay
          if (error?.response?.status !== 403) {
            console.error("Failed to fetch user data:", error);
          }
        }
        
        setStats({
          activeDepartments: activeDepts.length,
          inactiveDepartments: inactiveDepts.length,
          totalCourses: coursesRes.length,
          ...userStats,
        });
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const lowerSearch = searchTerm.toLowerCase();
    const filtered = courses.filter(
      (course) =>
        course.code.toLowerCase().includes(lowerSearch) ||
        course.title.toLowerCase().includes(lowerSearch) ||
        course.departmentName.toLowerCase().includes(lowerSearch)
    );
    setFilteredCourses(filtered);
  }, [searchTerm, courses]);

  if (isLoading || loading) {
    return <div className="text-center py-10">Loading...</div>;
  }

  const activeDepartments = departments.filter((d) => d.isActive);
  const inactiveDepartments = departments.filter((d) => !d.isActive);

  return (
    <div className="container mx-auto p-4 sm:p-6">
      {/* Welcome Section */}
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800 mb-2">
          🎓 Welcome to Our School
        </h1>
        <p className="text-sm sm:text-base text-gray-600">
          Explore our academic offerings and programs
        </p>
      </div>

      {/* School Overview Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold mb-2">Active Departments</h3>
              <p className="text-4xl font-bold">{stats.activeDepartments}</p>
              <p className="text-sm mt-2 opacity-90">Currently active</p>
            </div>
            <span className="text-5xl opacity-30">🏛️</span>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-gray-500 to-gray-600 text-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold mb-2">Inactive Departments</h3>
              <p className="text-4xl font-bold">{stats.inactiveDepartments}</p>
              <p className="text-sm mt-2 opacity-90">Archived</p>
            </div>
            <span className="text-5xl opacity-30">📦</span>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold mb-2">Total Courses</h3>
              <p className="text-4xl font-bold">{stats.totalCourses}</p>
              <p className="text-sm mt-2 opacity-90">Available courses</p>
            </div>
            <span className="text-5xl opacity-30">📚</span>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold mb-2">Total Students</h3>
              <p className="text-4xl font-bold">
                {stats.hasUserAccess ? stats.totalStudents : "N/A"}
              </p>
              <p className="text-sm mt-2 opacity-90">
                {stats.hasUserAccess ? "Enrolled students" : "Restricted access"}
              </p>
            </div>
            <span className="text-5xl opacity-30">🎓</span>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold mb-2">Total Teachers</h3>
              <p className="text-4xl font-bold">
                {stats.hasUserAccess ? stats.totalTeachers : "N/A"}
              </p>
              <p className="text-sm mt-2 opacity-90">
                {stats.hasUserAccess ? "Faculty members" : "Restricted access"}
              </p>
            </div>
            <span className="text-5xl opacity-30">👨‍🏫</span>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold mb-2">Total Users</h3>
              <p className="text-4xl font-bold">
                {stats.hasUserAccess ? stats.totalUsers : "N/A"}
              </p>
              <p className="text-sm mt-2 opacity-90">
                {stats.hasUserAccess ? "System users" : "Restricted access"}
              </p>
            </div>
            <span className="text-5xl opacity-30">👥</span>
          </div>
        </div>
      </div>

      {/* Departments Section */}
      <div className="mb-12">
        <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-800 mb-6">
          Departments Overview
        </h2>
        
        {/* Active Departments */}
        {activeDepartments.length > 0 && (
          <div className="mb-8">
            <h3 className="text-xl font-semibold text-gray-700 mb-4">
              ✨ Active Departments ({activeDepartments.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeDepartments.map((dept) => (
                <div
                  key={dept.departmentId}
                  className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition border border-gray-200"
                >
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-xl font-bold text-gray-800">{dept.name}</h3>
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                      Active
                    </span>
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <p className="text-sm text-gray-600">
                      <span className="font-semibold">
                        {courses.filter(c => c.departmentName === dept.name).length}
                      </span> courses offered
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Inactive Departments */}
        {inactiveDepartments.length > 0 && (
          <div>
            <h3 className="text-xl font-semibold text-gray-500 mb-4">
              📦 Inactive Departments ({inactiveDepartments.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {inactiveDepartments.map((dept) => (
                <div
                  key={dept.departmentId}
                  className="bg-gray-50 p-6 rounded-xl shadow-md border border-gray-300 opacity-75"
                >
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-xl font-bold text-gray-600">{dept.name}</h3>
                    <span className="px-3 py-1 bg-gray-200 text-gray-600 rounded-full text-sm">
                      Inactive
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Course Catalog Section */}
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-800">
            Course Catalog
          </h2>
          <span className="text-sm text-gray-500">
            {filteredCourses.length} of {courses.length} courses
          </span>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <Input
            type="text"
            placeholder="Search courses by code, title, or department..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:max-w-md"
          />
        </div>

        {/* Course Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <div
              key={course.courseId}
              className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition border border-gray-200"
            >
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-xl font-bold text-gray-800">
                  {course.code}
                </h3>
                <span className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-xs font-semibold">
                  {course.credits} Credits
                </span>
              </div>
              <p className="text-gray-700 font-medium mb-2">{course.title}</p>
              <p className="text-sm text-gray-500 flex items-center">
                <span className="mr-1">🏛️</span>
                {course.departmentName}
              </p>
            </div>
          ))}
        </div>

        {filteredCourses.length === 0 && (
          <div className="text-center py-12 bg-gray-50 rounded-xl">
            <p className="text-gray-500 text-lg mb-2">No courses found</p>
            <p className="text-gray-400 text-sm">
              Try adjusting your search criteria
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default GuestDashboard;