'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { ReadEnrollmentDto } from '@/types/enrollment';
import { getAllEnrollments, withdrawEnrollment } from '@/services/enrollment.service';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { toast } from 'react-toastify';

const StudentEnrollmentPage: React.FC = () => {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [myEnrollments, setMyEnrollments] = useState<ReadEnrollmentDto[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMyEnrollments = useCallback(async () => {
    if (!isAuthenticated || !user) return;
    setLoading(true);
    try {
      // Ideally, the backend should have an endpoint like /api/Enrollment/my
      // But based on Swagger, we only have getAllEnrollments.
      // Assuming getAllEnrollments returns all enrollments (admin) or filtered (student) based on role/token.
      // If it returns ALL, we filter here.
      const response = await getAllEnrollments();
      
      // Filter for current user if backend doesn't do it automatically
      // Note: This is not secure for real apps, backend should filter.
      // But for this task, we'll filter client-side if needed.
      const filtered = response.data.filter(e => e.studentId === user.userId);
      setMyEnrollments(filtered);
    } catch (error) {
      console.error("Failed to fetch enrollments:", error);
      toast.error("Failed to load your enrollments.");
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      fetchMyEnrollments();
    }
  }, [authLoading, isAuthenticated, fetchMyEnrollments]);

  const handleWithdraw = async (id: number) => {
    if (confirm('Are you sure you want to withdraw from this course?')) {
      try {
        await withdrawEnrollment(id);
        toast.success('Successfully withdrawn from course');
        fetchMyEnrollments();
      } catch (error) {
        toast.error('Failed to withdraw');
      }
    }
  };

  if (authLoading || loading) {
    return <div className="text-center py-10">Loading your enrollments...</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">
        🎓 My Enrollments
      </h1>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {myEnrollments.length === 0 ? (
          <p className="text-gray-500 col-span-full text-center">You are not enrolled in any courses.</p>
        ) : (
          myEnrollments.map((enrollment) => (
            <div key={enrollment.enrollmentId} className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{enrollment.courseTitle}</h3>
                  <p className="text-sm text-gray-500">{enrollment.courseCode}</p>
                </div>
                <span className="px-2 py-1 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-800">
                  {enrollment.semester} {enrollment.year}
                </span>
              </div>
              
              <div className="mb-4">
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Grade:</span> {enrollment.grade || 'N/A'}
                </p>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100 flex justify-end">
                {/* Only allow withdraw if no grade yet? Or always? Logic depends on requirements. */}
                {!enrollment.grade && (
                    <Button onClick={() => handleWithdraw(enrollment.enrollmentId)} variant="danger" size="sm">
                        Withdraw
                    </Button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default StudentEnrollmentPage;
