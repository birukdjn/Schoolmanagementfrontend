"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { getAllUsers } from "@/services/user.service";
import { 
  getAllActiveCourses, 
  getArchivedCourses,
  getAllCourses
} from "@/services/course.service";
import { 
  getAllActiveDepartments, 
  getArchivedDepartments 
} from "@/services/department.service";
import { getAllEnrollments } from "@/services/enrollment.service";
import Link from "next/link";

const AdminDashboard: React.FC = () => {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    inactiveUsers: 0,
    students: 0,
    teachers: 0,
    admins: 0,
    guests: 0,
    
    totalCourses: 0,
    activeCourses: 0,
    archivedCourses: 0,
    
    totalDepartments: 0,
    activeDepartments: 0,
    archivedDepartments: 0,
    
    totalEnrollments: 0,
    activeEnrollments: 0,
    
    averageCreditsPerCourse: 0,
  });
  
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    if (!isLoading && user?.role !== "Admin") {
      router.push("/dashboard");
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [
          usersResponse,
          activeCoursesResponse,
          archivedCoursesResponse,
          allCoursesResponse,
          activeDeptsResponse,
          archivedDeptsResponse,
          enrollmentsResponse,
        ] = await Promise.all([
          getAllUsers(),
          getAllActiveCourses(),
          getArchivedCourses(),
          getAllCourses(),
          getAllActiveDepartments(),
          getArchivedDepartments(),
          getAllEnrollments(),
        ]);

        const users = usersResponse.data || [];
        const activeCourses = activeCoursesResponse.data || [];
        const archivedCourses = archivedCoursesResponse.data || [];
        const allCourses = allCoursesResponse || [];
        const activeDepts = activeDeptsResponse.data || [];
        const archivedDepts = archivedDeptsResponse.data || [];
        const enrollments = enrollmentsResponse.data || [];

        const activeUsers = users.filter(u => u.isActive).length;
        const inactiveUsers = users.filter(u => !u.isActive).length;
        const students = users.filter(u => u.role === "Student").length;
        const teachers = users.filter(u => u.role === "Teacher" ).length;
        const admins = users.filter(u => u.role === "Admin").length;
        const guests = users.filter(u => u.role === "Guest").length;

        const totalCredits = allCourses.reduce((sum, course) => sum + course.credits, 0);
        const avgCredits = allCourses.length > 0 ? totalCredits / allCourses.length : 0;

        const activeEnrollments = enrollments.length;

        setStats({
          totalUsers: users.length,
          activeUsers,
          inactiveUsers,
          students,
          teachers,
          admins,
          guests,
          
          totalCourses: allCourses.length,
          activeCourses: activeCourses.length,
          archivedCourses: archivedCourses.length,
          
          totalDepartments: activeDepts.length + archivedDepts.length,
          activeDepartments: activeDepts.length,
          archivedDepartments: archivedDepts.length,
          
          totalEnrollments: enrollments.length,
          activeEnrollments,
          
          averageCreditsPerCourse: parseFloat(avgCredits.toFixed(1)),
        });
      } catch (error) {
        console.error("Failed to fetch dashboard stats:", error);
      } finally {
        setLoadingStats(false);
      }
    };

    if (user?.role === "Admin") {
      fetchStats();
    }
  }, [user]);

  if (isLoading || loadingStats) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 sm:p-6">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800 mb-2">
          🎯 Admin Dashboard
        </h1>
        <p className="text-sm sm:text-base text-gray-600">
          Welcome back, <span className="font-semibold">{user?.firstName} {user?.lastName} {user?.username}</span>!
          Manage your system from here.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="bg-gradient-to-br from-gray-600 to-gray-800 text-white p-4 sm:p-6 rounded-xl shadow-lg">
          <h3 className="text-base sm:text-lg font-semibold mb-2">👥 Total Users</h3>
          <p className="text-4xl sm:text-5xl font-bold">{stats.totalUsers}</p>
          <p className="text-xs sm:text-sm opacity-90 mt-2">
            {stats.activeUsers} <span className="text-green-500">active</span> • {stats.inactiveUsers} <span className="text-red-500">inactive</span>
          </p>
        </div>
        
        <div className="bg-gradient-to-br from-gray-600 to-gray-800 text-white p-4 sm:p-6 rounded-xl shadow-lg">
          <h3 className="text-base sm:text-lg font-semibold mb-2">📚 Total Courses</h3>
          <p className="text-4xl sm:text-5xl font-bold">{stats.totalCourses}</p>
          <p className="text-xs sm:text-sm opacity-90 mt-2">
            {stats.activeCourses} <span className="text-green-500">active</span> • {stats.archivedCourses} <span className="text-red-500">archived</span>
          </p>
        </div>
        
        <div className="bg-gradient-to-br from-gray-600 to-gray-800 text-white p-4 sm:p-6 rounded-xl shadow-lg">
          <h3 className="text-base sm:text-lg font-semibold mb-2">🏛️ Departments</h3>
          <p className="text-4xl sm:text-5xl font-bold">{stats.totalDepartments}</p>
          <p className="text-xs sm:text-sm opacity-90 mt-2">
            {stats.activeDepartments} <span className="text-green-500">active</span> • {stats.archivedDepartments} <span className="text-red-500">archived</span>
          </p>
        </div>
        
        <div className="bg-gradient-to-br from-gray-600 to-gray-800 text-white p-4 sm:p-6 rounded-xl shadow-lg">
          <h3 className="text-base sm:text-lg font-semibold mb-2">📝 Enrollments</h3>
          <p className="text-4xl sm:text-5xl font-bold">{stats.totalEnrollments}</p>
          <p className="text-xs sm:text-sm opacity-90 mt-2">
            {stats.activeEnrollments} <span className="text-green-500">active</span> enrollments
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="flex flex-col justify-between bg-white p-6 rounded-xl shadow-lg border border-gray-200">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
            <span className="mr-2">👤</span> User Statistics
          </h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Guests</span>
              <span className="font-bold text-blue-600">{stats.guests}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Students</span>
              <span className="font-bold text-blue-600">{stats.students}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Teachers</span>
              <span className="font-bold text-blue-600">{stats.teachers}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Administrators</span>
              <span className="font-bold text-blue-600">{stats.admins}</span>
            </div>
            <div className="flex justify-between items-center pt-3 border-t">
              <span className="font-semibold text-gray-800">Active Users</span>
              <span className="font-bold text-gray-800">{stats.activeUsers}/{stats.totalUsers}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between bg-white p-6 rounded-xl shadow-lg border border-gray-200">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
            <span className="mr-2">📚</span> Course Statistics
          </h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Active Courses</span>
              <span className="font-bold text-green-600">{stats.activeCourses}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Archived Courses</span>
              <span className="font-bold text-red-600">{stats.archivedCourses}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Courses</span>
              <span className="font-bold text-blue-600">{stats.totalCourses}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Average Credits</span>
              <span className="font-bold text-blue-600">{stats.averageCreditsPerCourse}</span>
            </div>
            <div className="flex justify-between items-center pt-3 border-t">
              <span className="font-semibold text-gray-800">Course Status</span>
              <span className="font-bold text-gray-800">
                {stats.activeCourses}/{stats.totalCourses} active
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between bg-white p-6 rounded-xl shadow-lg border border-gray-200">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
            <span className="mr-2">🏛️</span> Department Statistics
          </h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Active Departments</span>
              <span className="font-bold text-green-600">{stats.activeDepartments}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Archived Departments</span>
              <span className="font-bold text-red-600">{stats.archivedDepartments}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Departments</span>
              <span className="font-bold text-blue-600">{stats.totalDepartments}</span>
            </div>
            <div className="pt-3 border-t">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600">Average active courses per active department (rounded)</span>
                <span className="font-bold text-green-600">
                  {stats.activeDepartments > 0 
                    ? Math.round(stats.activeCourses / stats.activeDepartments) 
                    : 0}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="flex flex-col justify-between bg-white p-6 rounded-xl shadow-lg border border-gray-200 hover:shadow-xl transition hover:scale-[1.02]">
          <div className="flex items-center mb-4">
            <span className="text-4xl mr-3">👥</span>
            <h2 className="text-2xl font-bold text-gray-800">
              User Management
            </h2>
          </div>
          <p className="text-gray-600 mb-4">
            Manage user accounts, roles, and permissions across the system.
          </p>
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-800">Guests:</span>
              <span className="font-bold text-gray-800">{stats.guests}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-800">Students:</span>
              <span className="font-bold text-gray-800">{stats.students}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-800">Teachers:</span>
              <span className="font-bold text-gray-800">{stats.teachers}</span>
            </div>
          </div>
          <Link href="/admin/users">
            <Button className="w-full bg-blue-600 hover:bg-blue-700">
              Manage Users
            </Button>
          </Link>
        </div>

        <div className="flex flex-col justify-between bg-white p-6 rounded-xl shadow-lg border border-gray-200 hover:shadow-xl transition hover:scale-[1.02]">
          <div className="flex items-center mb-4">
            <span className="text-4xl mr-3">🏛️</span>
            <h2 className="text-2xl font-bold text-gray-800">
              Department Management
            </h2>
          </div>
          <p className="text-gray-600 mb-4">
            Create, archive, and restore academic departments.
          </p>
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-800">Active:</span>
              <span className="font-bold text-green-600">{stats.activeDepartments}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-800">Archived:</span>
              <span className="font-bold text-red-600">{stats.archivedDepartments}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-800">Total:</span>
              <span className="font-bold text-gray-800">{stats.totalDepartments}</span>
            </div>
          </div>
          <Link href="/admin/departments">
            <Button className="w-full bg-green-600 hover:bg-green-700">
              Manage Departments
            </Button>
          </Link>
        </div>

        <div className="flex flex-col justify-between bg-white p-6 rounded-xl shadow-lg border border-gray-200 hover:shadow-xl transition hover:scale-[1.02]">
          <div className="flex items-center mb-4">
            <span className="text-4xl mr-3">📚</span>
            <h2 className="text-2xl font-bold text-gray-800">
              Course Management
            </h2>
          </div>
          <p className="text-gray-600 mb-4">
            Manage courses, credits, and course offerings across departments.
          </p>
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-800">Active:</span>
              <span className="font-bold text-green-600">{stats.activeCourses}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-800">Archived:</span>
              <span className="font-bold text-red-600">{stats.archivedCourses}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-800">Total:</span>
              <span className="font-bold text-gray-800">{stats.totalCourses}</span>
            </div>
          </div>
          <Link href="/admin/courses">
            <Button className="w-full bg-indigo-600 hover:bg-indigo-700">
              Manage Courses
            </Button>
          </Link>
        </div>
      </div>

      <div className="mt-8 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-700">System Status</h3>
            <p className="text-sm text-gray-700">All services operational</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-center">
              <div className="text-sm text-gray-700">Last Updated</div>
              <div className="font-medium text-gray-700">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
            </div>
            <div className="h-8 w-1 bg-gray-300"></div>
            <div className="text-center">
              <div className="text-sm text-gray-700">Total Records</div>
              <div className="font-medium text-gray-700">
                {stats.totalUsers + stats.totalCourses + stats.totalDepartments + stats.totalEnrollments}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;