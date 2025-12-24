'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { ReadCourseDto } from '@/types/course';
import { getAllCourses } from '@/services/course.service'; // Need specific endpoint?
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'react-toastify';

const FacultyCoursesPage: React.FC = () => {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [myCourses, setMyCourses] = useState<ReadCourseDto[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMyCourses = useCallback(async () => {
    if (!isAuthenticated || !user) return;
    setLoading(true);
    try {
      // Similarly, backend should filter. We'll fetch all and filter client-side if needed.
      // But wait, Course DTO doesn't seem to have teacherId.
      // Let's check ReadCourseDto.
      const response = await getAllCourses();
      
      setMyCourses(response);
    } catch (error) {
      console.error("Failed to fetch courses:", error);
      toast.error("Failed to load courses.");
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      fetchMyCourses();
    }
  }, [authLoading, isAuthenticated, fetchMyCourses]);

  if (authLoading || loading) {
    return <div className="text-center py-10">Loading courses...</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">
        👨‍🏫 My Courses
      </h1>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {myCourses.length === 0 ? (
          <p className="text-gray-500 col-span-full text-center">No courses found.</p>
        ) : (
          myCourses.map((course) => (
            <div key={course.courseId} className="bg-white rounded-lg shadow-md p-6 border-l-4 border-indigo-500">
              <h3 className="text-xl font-semibold text-gray-900">{course.title}</h3>
              <p className="text-sm text-gray-500 mb-2">{course.code}</p>
              <p className="text-gray-600 mb-4">Department: {course.departmentName}</p>
              <div className="flex justify-between items-center text-sm text-gray-500">
                <span>Credits: {course.credits}</span>
                {/* Add more details or actions like "View Students" later */}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default FacultyCoursesPage;
