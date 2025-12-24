// components/admin/EnrollmentFormModal.tsx

import React, { useState, useEffect } from 'react';
import { CreateEnrollmentDto, ReadEnrollmentDto, UpdateEnrollmentDto } from '@/types/enrollment';
import { SemesterEnum } from '@/types/enums';
import { createEnrollment, updateEnrollment } from '@/services/enrollment.service';
import { getAllUsers } from '@/services/user.service';
import { getAllActiveCourses } from '@/services/course.service';
import { ReadUserDto } from '@/types/user';
import { ReadCourseDto } from '@/types/course';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { toast } from 'react-toastify';

interface EnrollmentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: ReadEnrollmentDto | null;
  onSuccess: () => void;
}

const EnrollmentFormModal: React.FC<EnrollmentFormModalProps> = ({
  isOpen,
  onClose,
  initialData,
  onSuccess,
}) => {
  const [formData, setFormData] = useState({
    studentId: 0,
    courseId: 0,
    year: new Date().getFullYear(),
    semester: 'Semester1' as SemesterEnum,
  });

  const [students, setStudents] = useState<ReadUserDto[]>([]);
  const [courses, setCourses] = useState<ReadCourseDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingOptions, setLoadingOptions] = useState(false);

  const isEditing = !!initialData;

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
          studentId: initialData.studentId,
          courseId: initialData.courseId,
          year: initialData.year,
          semester: initialData.semester,
        });
      } else {
        setFormData({
          studentId: 0,
          courseId: 0,
          year: new Date().getFullYear(),
          semester: 'Semester1',
        });
      }
    }
  }, [isOpen, initialData]);

  // Fetch students and courses when modal opens
  useEffect(() => {
    const fetchOptions = async () => {
      if (!isOpen) return;
      
      setLoadingOptions(true);
      try {
        const [usersRes, coursesRes] = await Promise.all([
          getAllUsers(),
          getAllActiveCourses()
        ]);
        
        // Filter for active students only
        const studentList = usersRes.data.filter((user: ReadUserDto) => 
          user.role === 'Student' && user.isActive
        );
        
        setStudents(studentList);
        setCourses(coursesRes.data);
      } catch (error) {
        console.error("Failed to fetch dropdown data", error);
        toast.error("Failed to load students or courses.");
      } finally {
        setLoadingOptions(false);
      }
    };

    fetchOptions();
  }, [isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'studentId' || name === 'courseId' || name === 'year' 
        ? Number(value) 
        : value,
    }));
  };

  const validateForm = (): boolean => {
    if (!formData.studentId || formData.studentId === 0) {
      toast.error("Please select a student");
      return false;
    }
    if (!formData.courseId || formData.courseId === 0) {
      toast.error("Please select a course");
      return false;
    }
    if (!formData.year || formData.year < 2000 || formData.year > 2100) {
      toast.error("Please enter a valid year (2000-2100)");
      return false;
    }
    if (!formData.semester) {
      toast.error("Please select a semester");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      if (isEditing) {
        // Update enrollment
        const updateDto: UpdateEnrollmentDto = {
          enrollmentId: initialData!.enrollmentId,
          year: formData.year,
          semester: formData.semester,
        };
        await updateEnrollment(initialData!.enrollmentId, updateDto);
        toast.success('Enrollment updated successfully');
      } else {
        // Create new enrollment
        const createDto: CreateEnrollmentDto = {
          studentId: formData.studentId,
          courseId: formData.courseId,
          year: formData.year,
          semester: formData.semester,
        };
        
        await createEnrollment(createDto);
        toast.success('Enrollment created successfully');
      }
      
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Operation failed:', error);
      
      if (error.response) {
        const status = error.response.status;
        const data = error.response.data;
        
        if (status === 409) {
          toast.error('This student is already enrolled in this course for the selected year and semester.');
        } else if (status === 400) {
          if (typeof data === 'string') {
            toast.error(`Error: ${data}`);
          } else {
            toast.error('Invalid data provided. Please check your selections.');
          }
        } else {
          toast.error(`Error ${status}: ${data || 'Unknown error'}`);
        }
      } else {
        toast.error('Network error. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  if (loadingOptions) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
        <div className="bg-white rounded-lg p-8 w-full max-w-md text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading options...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            {isEditing ? '📝 Edit Enrollment' : '➕ New Enrollment'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
            aria-label="Close"
          >
            ×
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Student Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Student *
            </label>
            <select
              name="studentId"
              value={formData.studentId || 0}
              onChange={handleChange}
              disabled={isEditing || students.length === 0}
              className={`w-full rounded-lg border px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                isEditing ? 'bg-gray-100 cursor-not-allowed' : ''
              } ${students.length === 0 ? 'bg-gray-100 cursor-not-allowed' : ''}`}
              required
            >
              <option value={0}>
                {students.length === 0 ? 'No active students available' : 'Select Student'}
              </option>
              {students.map(student => (
                <option key={student.userId} value={student.userId}>
                  {student.firstName} {student.lastName} ({student.username})
                </option>
              ))}
            </select>
            {students.length === 0 && (
              <p className="mt-2 text-sm text-red-600">
                No active students available. Please activate a student account first.
              </p>
            )}
          </div>

          {/* Course Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Course *
            </label>
            <select
              name="courseId"
              value={formData.courseId || 0}
              onChange={handleChange}
              disabled={isEditing || courses.length === 0}
              className={`w-full rounded-lg border px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                isEditing ? 'bg-gray-100 cursor-not-allowed' : ''
              } ${courses.length === 0 ? 'bg-gray-100 cursor-not-allowed' : ''}`}
              required
            >
              <option value={0}>
                {courses.length === 0 ? 'No active courses available' : 'Select Course'}
              </option>
              {courses.map(course => (
                <option key={course.courseId} value={course.courseId}>
                  {course.code} - {course.title} ({course.credits} credits)
                </option>
              ))}
            </select>
            {courses.length === 0 && (
              <p className="mt-2 text-sm text-red-600">
                No active courses available. Please create or activate a course first.
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Year */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Academic Year *
              </label>
              <Input
                type="number"
                name="year"
                value={formData.year}
                onChange={handleChange}
                min="2000"
                max="2100"
                placeholder="2024"
                required
              />
            </div>

            {/* Semester */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Semester *
              </label>
              <select
                name="semester"
                value={formData.semester}
                onChange={handleChange}
                className="w-full rounded-lg border px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="Semester1">Semester 1</option>
                <option value="Semester2">Semester 2</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || students.length === 0 || courses.length === 0}
            >
              {loading ? (
                <span className="flex items-center">
                  <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
                  Saving...
                </span>
              ) : isEditing ? (
                'Update Enrollment'
              ) : (
                'Create Enrollment'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EnrollmentFormModal;