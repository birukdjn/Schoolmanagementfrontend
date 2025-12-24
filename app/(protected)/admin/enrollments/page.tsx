// app/(protected)/admin/enrollments/page.tsx

'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { ReadEnrollmentDto } from '@/types/enrollment';
import { ReadUserDto } from '@/types/user';
import { ReadCourseDto } from '@/types/course';
import { 
  getAllEnrollments, 
  deleteEnrollment,
  withdrawEnrollment,
  activateEnrollment,
  filterEnrollments
} from '@/services/enrollment.service';
import { getAllUsers } from '@/services/user.service';
import { getAllActiveCourses } from '@/services/course.service';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import EnrollmentTable from '@/components/admin/EnrollmentTable';
import EnrollmentFormModal from '@/components/admin/EnrollmentFormModal';
import { toast } from 'sonner';

type EnrollmentStatus = 'all' | 'active' | 'withdrawn';

const EnrollmentManagementPage: React.FC = () => {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [enrollments, setEnrollments] = useState<ReadEnrollmentDto[]>([]);
  const [filteredEnrollments, setFilteredEnrollments] = useState<ReadEnrollmentDto[]>([]);
  const [currentEnrollments, setCurrentEnrollments] = useState<ReadEnrollmentDto[]>([]);
  const [students, setStudents] = useState<ReadUserDto[]>([]);
  const [courses, setCourses] = useState<ReadCourseDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEnrollment, setSelectedEnrollment] = useState<ReadEnrollmentDto | null>(null);
  
  // Loading states for individual actions
  const [deletingEnrollment, setDeletingEnrollment] = useState<number | null>(null);
  const [withdrawingEnrollment, setWithdrawingEnrollment] = useState<number | null>(null);
  const [activatingEnrollment, setActivatingEnrollment] = useState<number | null>(null);
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<EnrollmentStatus>('all');
  const [studentFilter, setStudentFilter] = useState<number>(0);
  const [courseFilter, setCourseFilter] = useState<number>(0);
  const [yearFilter, setYearFilter] = useState<number>(0);
  const [semesterFilter, setSemesterFilter] = useState<string>('');
  const [gradeFilter, setGradeFilter] = useState<string>('');
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [enrollmentsPerPage] = useState(10);

  const fetchEnrollments = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const response = await getAllEnrollments();
      setEnrollments(response?.data || []);
      setFilteredEnrollments(response?.data || []);
      toast.success('Enrollments refreshed successfully');
    } catch (error) {
      console.error("Failed to fetch enrollments:", error);
      toast.error("Failed to load enrollments.");
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const fetchOptions = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoadingOptions(true);
    try {
      const [usersRes, coursesRes] = await Promise.all([
        getAllUsers(),
        getAllActiveCourses()
      ]);
      
      // Filter for active students only
      const studentList = usersRes?.data?.filter((user: ReadUserDto) => 
        user.role === 'Student' && user.isActive
      ) || [];
      
      setStudents(studentList);
      setCourses(coursesRes?.data || []);
    } catch (error) {
      console.error("Failed to fetch options:", error);
      toast.error("Failed to load students or courses.");
    } finally {
      setLoadingOptions(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      fetchEnrollments();
      fetchOptions();
    }
  }, [authLoading, isAuthenticated, fetchEnrollments, fetchOptions]);

  // Apply filters whenever filter criteria change
  useEffect(() => {
    const applyFilters = async () => {
      if (!enrollments || enrollments.length === 0) return;

      try {
        const filters = {
          studentId: studentFilter || undefined,
          courseId: courseFilter || undefined,
          year: yearFilter || undefined,
          semester: semesterFilter || undefined,
          status: statusFilter === 'all' ? undefined : (statusFilter === 'active' ? 'active' : 'withdrawn'),
          grade: gradeFilter || undefined,
        };

        let filtered = [...enrollments];
        
        // Apply client-side filters if we don't have a filter API
        if (studentFilter) {
          filtered = filtered.filter(e => e.studentId === studentFilter);
        }
        if (courseFilter) {
          filtered = filtered.filter(e => e.courseId === courseFilter);
        }
        if (yearFilter) {
          filtered = filtered.filter(e => e.year === yearFilter);
        }
        if (semesterFilter) {
          filtered = filtered.filter(e => e.semester === semesterFilter);
        }
        if (statusFilter === 'active') {
          filtered = filtered.filter(e => e.grade !== 'W');
        } else if (statusFilter === 'withdrawn') {
          filtered = filtered.filter(e => e.grade === 'W');
        }
        if (gradeFilter) {
          filtered = filtered.filter(e => e.grade === gradeFilter);
        }
        
        // Apply search filter
        if (searchTerm.trim()) {
          const lowerSearch = searchTerm.toLowerCase();
          filtered = filtered.filter(
            (enrollment) =>
              enrollment.studentName?.toLowerCase().includes(lowerSearch) ||
              enrollment.courseTitle?.toLowerCase().includes(lowerSearch) ||
              enrollment.courseCode?.toLowerCase().includes(lowerSearch) ||
              enrollment.grade?.toLowerCase().includes(lowerSearch)
          );
        }

        setFilteredEnrollments(filtered);
      } catch (error) {
        console.error("Failed to apply filters:", error);
        setFilteredEnrollments(enrollments);
      }
    };

    applyFilters();
    setCurrentPage(1); // Reset to first page when filters change
  }, [searchTerm, statusFilter, studentFilter, courseFilter, yearFilter, semesterFilter, gradeFilter, enrollments]);

  // Update pagination when filtered enrollments change
  useEffect(() => {
    const indexOfLastEnrollment = currentPage * enrollmentsPerPage;
    const indexOfFirstEnrollment = indexOfLastEnrollment - enrollmentsPerPage;
    setCurrentEnrollments(filteredEnrollments?.slice(indexOfFirstEnrollment, indexOfLastEnrollment) || []);
  }, [filteredEnrollments, currentPage, enrollmentsPerPage]);

  // Calculate pagination
  const totalPages = Math.ceil((filteredEnrollments?.length || 0) / enrollmentsPerPage);
  const indexOfLastEnrollment = currentPage * enrollmentsPerPage;
  const indexOfFirstEnrollment = indexOfLastEnrollment - enrollmentsPerPage;

  const handleEdit = (enrollment: ReadEnrollmentDto) => {
    setSelectedEnrollment(enrollment);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to permanently delete this enrollment? This action cannot be undone.')) {
      return;
    }
    
    setDeletingEnrollment(id);
    try {
      await deleteEnrollment(id);
      toast.success('Enrollment deleted successfully');
      await fetchEnrollments();
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || 'Failed to delete enrollment';
      toast.error(errorMsg);
    } finally {
      setDeletingEnrollment(null);
    }
  };

  const handleWithdraw = async (id: number) => {
    if (!window.confirm('Are you sure you want to withdraw this enrollment? The student will no longer be enrolled in this course.')) {
      return;
    }
    
    setWithdrawingEnrollment(id);
    try {
      await withdrawEnrollment(id);
      toast.success('Enrollment withdrawn successfully');
      await fetchEnrollments();
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || 'Failed to withdraw enrollment';
      toast.error(errorMsg);
    } finally {
      setWithdrawingEnrollment(null);
    }
  };

  const handleActivate = async (id: number) => {
    if (!window.confirm('Are you sure you want to activate this enrollment? The student will be re-enrolled in this course.')) {
      return;
    }
    
    setActivatingEnrollment(id);
    try {
      await activateEnrollment(id);
      toast.success('Enrollment activated successfully');
      await fetchEnrollments();
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || 'Failed to activate enrollment';
      toast.error(errorMsg);
    } finally {
      setActivatingEnrollment(null);
    }
  };

  const handleCreateNew = () => {
    setSelectedEnrollment(null);
    setIsModalOpen(true);
  };

  const handleSuccess = () => {
    setIsModalOpen(false);
    setSelectedEnrollment(null);
    fetchEnrollments();
  };

  // Export to CSV
  const exportToCSV = () => {
    if (!filteredEnrollments || filteredEnrollments.length === 0) {
      toast.warning('No enrollments to export');
      return;
    }
    
    const headers = ['Student', 'Course', 'Year', 'Semester', 'Grade', 'Status'];
    const csvContent = [
      headers.join(','),
      ...filteredEnrollments.map(enrollment => [
        `"${enrollment.studentName || 'Unknown'}"`,
        `"${enrollment.courseCode} - ${enrollment.courseTitle}"`,
        `"${enrollment.year}"`,
        `"${enrollment.semester}"`,
        `"${enrollment.grade || 'N/A'}"`,
        `"${enrollment.grade === 'W' ? 'Withdrawn' : 'Active'}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `enrollments_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success('CSV exported successfully');
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setStudentFilter(0);
    setCourseFilter(0);
    setYearFilter(0);
    setSemesterFilter('');
    setGradeFilter('');
    setCurrentPage(1);
    toast.info('All filters cleared');
  };

  // Calculate statistics
  const activeEnrollments = enrollments?.filter(e => e.grade !== 'W').length || 0;
  const withdrawnEnrollments = enrollments?.filter(e => e.grade === 'W').length || 0;
  
  // Get unique years, semesters, and grades for filter options
  const uniqueYears = Array.from(new Set(enrollments?.map(e => e.year) || [])).sort((a, b) => b - a);
  const uniqueSemesters = Array.from(new Set(enrollments?.map(e => e.semester) || [])).sort();
  const uniqueGrades = Array.from(new Set(enrollments?.map(e => e.grade).filter(g => g !== null) || [])) as string[];

  if (authLoading || loading) {
    return (
      <div className="p-6 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p className="mt-2 text-gray-600">Loading enrollments...</p>
      </div>
    );
  }

  const hasActiveFilters = searchTerm || statusFilter !== 'all' || studentFilter !== 0 || courseFilter !== 0 || 
                           yearFilter !== 0 || semesterFilter !== '' || gradeFilter !== '';

  return (
    <div className="space-y-6">
      {/* Header with enrollment count */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">📝 Enrollment Management</h1>
          <p className="text-sm text-gray-600 mt-1">
            Showing {currentEnrollments?.length || 0} of {filteredEnrollments?.length || 0} filtered enrollments (Total: {enrollments?.length || 0})
          </p>
        </div>
        <Button onClick={handleCreateNew} className="w-full sm:w-auto">
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          New Enrollment
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className={`bg-white p-4 rounded-lg border ${!hasActiveFilters ? 'border-blue-300 bg-blue-50' : 'border-gray-200'} shadow-sm`}>
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-gray-700">Total Enrollments</h3>
            {!hasActiveFilters && (
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Viewing</span>
            )}
          </div>
          <p className="text-2xl font-bold text-blue-600">{enrollments?.length || 0}</p>
        </div>
        <div className={`bg-white p-4 rounded-lg border ${statusFilter === 'active' ? 'border-blue-300 bg-blue-50' : 'border-gray-200'} shadow-sm`}>
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-gray-700">Active Enrollments</h3>
            {statusFilter === 'active' && (
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Viewing</span>
            )}
          </div>
          <p className="text-2xl font-bold text-green-600">{activeEnrollments}</p>
        </div>
        <div className={`bg-white p-4 rounded-lg border ${statusFilter === 'withdrawn' ? 'border-blue-300 bg-blue-50' : 'border-gray-200'} shadow-sm`}>
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-gray-700">Withdrawn</h3>
            {statusFilter === 'withdrawn' && (
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Viewing</span>
            )}
          </div>
          <p className="text-2xl font-bold text-amber-600">{withdrawnEnrollments}</p>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
          <h3 className="font-medium text-gray-700">Showing</h3>
          <p className="text-2xl font-bold text-purple-600">{filteredEnrollments?.length || 0}</p>
        </div>
      </div>

      {/* Search and Filter Controls */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
          <Input
            type="text"
            placeholder="Search by student, course, or grade..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:max-w-md"
          />
          <div className="flex gap-2 w-full sm:w-auto">
            <Button 
              onClick={fetchEnrollments} 
              className="flex-1 sm:flex-none"
              variant="outline"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh
            </Button>
            <Button 
              onClick={exportToCSV} 
              variant="outline"
              className="flex-1 sm:flex-none"
              disabled={!filteredEnrollments || filteredEnrollments.length === 0}
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Export CSV
            </Button>
          </div>
        </div>

        {/* Advanced Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {/* Status Filter */}
          <Select value={statusFilter} onValueChange={(value: EnrollmentStatus) => setStatusFilter(value)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="active">Active Only</SelectItem>
              <SelectItem value="withdrawn">Withdrawn Only</SelectItem>
            </SelectContent>
          </Select>

          {/* Student Filter */}
          <Select value={studentFilter.toString()} onValueChange={(value) => setStudentFilter(Number(value))}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Student" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">All Students</SelectItem>
              {students.map(student => (
                <SelectItem key={student.userId} value={student.userId.toString()}>
                  {student.firstName} {student.lastName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Course Filter */}
          <Select value={courseFilter.toString()} onValueChange={(value) => setCourseFilter(Number(value))}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Course" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">All Courses</SelectItem>
              {courses.map(course => (
                <SelectItem key={course.courseId} value={course.courseId.toString()}>
                  {course.code} - {course.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Year Filter */}
          <Select value={yearFilter.toString()} onValueChange={(value) => setYearFilter(Number(value))}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Year" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">All Years</SelectItem>
              {uniqueYears.map(year => (
                <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Semester Filter */}
          <Select value={semesterFilter} onValueChange={setSemesterFilter}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Semester" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Semesters</SelectItem>
              {uniqueSemesters.map(semester => (
                <SelectItem key={semester} value={semester}>{semester}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Grade Filter */}
          <Select value={gradeFilter} onValueChange={setGradeFilter}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Grade" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Grades</SelectItem>
              {uniqueGrades.map(grade => (
                <SelectItem key={grade} value={grade}>{grade}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Filter Actions */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
          {/* Clear Filters Button */}
          {hasActiveFilters && (
            <Button 
              variant="outline" 
              onClick={handleClearFilters}
              className="w-full sm:w-auto"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
              Clear Filters
            </Button>
          )}
        </div>

        {/* Active Filters Display */}
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-2 text-sm">
            <span className="text-gray-600">Active filters:</span>
            {searchTerm && (
              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Search: "{searchTerm}"
              </span>
            )}
            {statusFilter !== 'all' && (
              <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Status: {statusFilter === 'active' ? 'Active' : 'Withdrawn'}
              </span>
            )}
            {studentFilter !== 0 && (
              <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Student: {students.find(s => s.userId === studentFilter)?.firstName || 'Selected'}
              </span>
            )}
            {courseFilter !== 0 && (
              <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                Course: {courses.find(c => c.courseId === courseFilter)?.code || 'Selected'}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Enrollment Table */}
      {currentEnrollments.length === 0 ? (
        <div className="text-center py-12 border border-gray-200 rounded-lg bg-gray-50">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No enrollments found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {enrollments.length === 0 
              ? "No enrollments available in the system." 
              : "Try adjusting your filters to find what you're looking for."}
          </p>
          {hasActiveFilters && (
            <Button 
              variant="outline" 
              onClick={handleClearFilters}
              className="mt-4"
            >
              Clear all filters
            </Button>
          )}
          {enrollments.length === 0 && (
            <Button 
              onClick={handleCreateNew}
              className="mt-4"
            >
              Create first enrollment
            </Button>
          )}
        </div>
      ) : (
        <div className="overflow-hidden bg-white rounded-lg shadow">
          <div className="overflow-x-auto">
            <EnrollmentTable
              enrollments={currentEnrollments}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onWithdraw={handleWithdraw}
              onActivate={handleActivate}
              showStatusColumn={true}
              deletingEnrollment={deletingEnrollment}
              withdrawingEnrollment={withdrawingEnrollment}
              activatingEnrollment={activatingEnrollment}
            />
          </div>

          {/* Pagination */}
          {filteredEnrollments.length > enrollmentsPerPage && (
            <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-t border-gray-200 sm:px-6">
              {/* Mobile pagination */}
              <div className="flex justify-between flex-1 sm:hidden">
                <Button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  size="sm"
                  variant="outline"
                >
                  Previous
                </Button>
                <div className="px-4 py-2 text-sm text-gray-700">
                  {currentPage} of {totalPages}
                </div>
                <Button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  size="sm"
                  variant="outline"
                >
                  Next
                </Button>
              </div>
              
              {/* Desktop pagination */}
              <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    Showing <span className="font-medium">{indexOfFirstEnrollment + 1}</span> to{' '}
                    <span className="font-medium">
                      {Math.min(indexOfLastEnrollment, filteredEnrollments.length)}
                    </span>{' '}
                    of <span className="font-medium">{filteredEnrollments.length}</span> results
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                    size="sm"
                    variant="outline"
                    className="px-3"
                  >
                    First
                  </Button>
                  <Button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    size="sm"
                    variant="outline"
                    className="px-3"
                  >
                    Previous
                  </Button>
                  
                  {/* Page numbers */}
                  <div className="hidden md:flex items-center gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }
                      
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`px-3 py-1 text-sm rounded-md ${
                            currentPage === pageNum
                              ? 'bg-blue-600 text-white'
                              : 'text-gray-700 hover:bg-gray-100'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  
                  <span className="px-3 py-2 text-sm text-gray-700 hidden md:inline">
                    Page {currentPage} of {totalPages}
                  </span>
                  
                  <Button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    size="sm"
                    variant="outline"
                    className="px-3"
                  >
                    Next
                  </Button>
                  <Button
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                    size="sm"
                    variant="outline"
                    className="px-3"
                  >
                    Last
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Summary Statistics */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">📊 Enrollment Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <h4 className="font-medium text-gray-700 mb-2">By Year</h4>
            <ul className="space-y-1">
              {uniqueYears.map(year => (
                <li key={year} className="flex justify-between text-sm">
                  <span className="text-gray-600">{year}</span>
                  <span className="font-medium text-gray-900">
                    {enrollments.filter(e => e.year === year).length}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-gray-700 mb-2">By Semester</h4>
            <ul className="space-y-1">
              {uniqueSemesters.map(semester => (
                <li key={semester} className="flex justify-between text-sm">
                  <span className="text-gray-600">{semester}</span>
                  <span className="font-medium text-gray-900">
                    {enrollments.filter(e => e.semester === semester).length}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-gray-700 mb-2">By Grade</h4>
            <ul className="space-y-1">
              {uniqueGrades.map(grade => (
                <li key={grade} className="flex justify-between text-sm">
                  <span className="text-gray-600">{grade}</span>
                  <span className="font-medium text-gray-900">
                    {enrollments.filter(e => e.grade === grade).length}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <EnrollmentFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={selectedEnrollment}
        onSuccess={handleSuccess}
      />
    </div>
  );
};

export default EnrollmentManagementPage;