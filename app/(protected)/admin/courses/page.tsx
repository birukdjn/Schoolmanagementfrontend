"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ReadCourseDto } from "@/types/course";
import { 
  getAllActiveCourses, 
  getArchivedCourses, 
  archiveCourse, 
  restoreCourse 
} from "@/services/course.service";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import CourseTable from "@/components/admin/CourseTable";
import CourseFormModal from "@/components/admin/CourseFormModal";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select";

type ViewMode = 'all' | 'active' | 'archived';

const CourseManagementPage: React.FC = () => {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [activeCourses, setActiveCourses] = useState<ReadCourseDto[]>([]);
  const [archivedCourses, setArchivedCourses] = useState<ReadCourseDto[]>([]);
  const [allCourses, setAllCourses] = useState<ReadCourseDto[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<ReadCourseDto[]>([]);
  const [currentCourses, setCurrentCourses] = useState<ReadCourseDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<ReadCourseDto | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>('all');
  
  const [archivingCourse, setArchivingCourse] = useState<number | null>(null);
  const [restoringCourse, setRestoringCourse] = useState<number | null>(null);
  
  const [currentPage, setCurrentPage] = useState(1);
  const [coursesPerPage] = useState(10);

  const fetchCourses = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const [activeResponse, archivedResponse] = await Promise.all([
        getAllActiveCourses(),
        getArchivedCourses()
      ]);
      
      setActiveCourses(activeResponse.data);
      setArchivedCourses(archivedResponse.data);
      const combined = [...activeResponse.data, ...archivedResponse.data];
      setAllCourses(combined);
      setFilteredCourses(combined);
      toast.success('Courses refreshed successfully');
    } catch (error) {
      console.error("Failed to fetch courses:", error);
      toast.error("Failed to load courses.");
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      fetchCourses();
    }
  }, [authLoading, isAuthenticated, fetchCourses]);

  useEffect(() => {
    let coursesToFilter: ReadCourseDto[] = [];
    
    switch (viewMode) {
      case 'active':
        coursesToFilter = activeCourses;
        break;
      case 'archived':
        coursesToFilter = archivedCourses;
        break;
      case 'all':
      default:
        coursesToFilter = allCourses;
        break;
    }
    
    if (searchTerm.trim()) {
      const lowerSearch = searchTerm.toLowerCase();
      const filtered = coursesToFilter.filter(
        (course) =>
          course.code.toLowerCase().includes(lowerSearch) ||
          course.title.toLowerCase().includes(lowerSearch) ||
          course.departmentName.toLowerCase().includes(lowerSearch)
      );
      setFilteredCourses(filtered);
    } else {
      setFilteredCourses(coursesToFilter);
    }
    setCurrentPage(1); 
  }, [searchTerm, viewMode, activeCourses, archivedCourses, allCourses]);

  useEffect(() => {
    const indexOfLastCourse = currentPage * coursesPerPage;
    const indexOfFirstCourse = indexOfLastCourse - coursesPerPage;
    setCurrentCourses(filteredCourses.slice(indexOfFirstCourse, indexOfLastCourse));
  }, [filteredCourses, currentPage, coursesPerPage]);

  const totalPages = Math.ceil(filteredCourses.length / coursesPerPage);
  const indexOfLastCourse = currentPage * coursesPerPage;
  const indexOfFirstCourse = indexOfLastCourse - coursesPerPage;

  const handleEdit = (course: ReadCourseDto) => {
    setSelectedCourse(course);
    setIsModalOpen(true);
  };

  const handleCreateNew = () => {
    setSelectedCourse(null);
    setIsModalOpen(true);
  };

  const handleSuccess = () => {
    setIsModalOpen(false);
    setSelectedCourse(null);
    fetchCourses();
  };

  const handleToggleStatus = async (course: ReadCourseDto) => {
    const action = course.isActive ? 'archive' : 'restore';
    const confirmMessage = course.isActive 
      ? 'Are you sure you want to archive this course? It will no longer be visible to students.'
      : 'Are you sure you want to restore this course?';
    
    if (!window.confirm(confirmMessage)) {
      return;
    }
    
    if (course.isActive) {
      setArchivingCourse(course.courseId);
    } else {
      setRestoringCourse(course.courseId);
    }
    
    try {
      if (course.isActive) {
        await archiveCourse(course.courseId);
        toast.success("Course archived successfully!");
      } else {
        await restoreCourse(course.courseId);
        toast.success("Course restored successfully!");
      }
      fetchCourses();
    } catch (error) {
      console.error("Failed to toggle course status:", error);
      toast.error("Failed to update course status.");
    } finally {
      setArchivingCourse(null);
      setRestoringCourse(null);
    }
  };

  const exportToCSV = () => {
    const headers = ['Code', 'Title', 'Department', 'Credits', 'Status'];
    const csvContent = [
      headers.join(','),
      ...filteredCourses.map(course => [
        `"${course.code}"`,
        `"${course.title}"`,
        `"${course.departmentName}"`,
        `"${course.credits}"`,
        `"${course.isActive ? 'Active' : 'Archived'}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `courses_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success('CSV exported successfully');
  };

  const clearFilters = () => {
    setSearchTerm('');
    setViewMode('all');
    setCurrentPage(1);
    toast.info('All filters cleared');
  };

  const getViewModeButtonClass = (mode: ViewMode) => {
    const baseClass = "px-4 py-2 text-sm font-medium rounded-md transition-colors";
    return viewMode === mode 
      ? `${baseClass} bg-blue-600 text-white`
      : `${baseClass} bg-gray-100 text-gray-700 hover:bg-gray-200`;
  };

  if (authLoading || loading) {
    return (
      <div className="p-6 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p className="mt-2 text-gray-600">Loading courses...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">📚 Course Management</h1>
          <p className="text-sm text-gray-600 mt-1">
            Showing {currentCourses.length} of {filteredCourses.length} filtered courses (Total: {allCourses.length})
          </p>
        </div>
        <Button onClick={handleCreateNew} className="w-full sm:w-auto">
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          Create New Course
        </Button>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
          <Input
            type="text"
            placeholder="Search by code, title, or department..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:max-w-md"
          />
          <div className="flex gap-2 w-full sm:w-auto">
            <Button 
              onClick={fetchCourses} 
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
              disabled={filteredCourses.length === 0}
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Export CSV
            </Button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
          <div className="w-full sm:w-auto">
            <Select 
              value={viewMode} 
              onValueChange={(value: ViewMode) => setViewMode(value)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Courses</SelectItem>
                <SelectItem value="active">Active Courses</SelectItem>
                <SelectItem value="archived">Archived Courses</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {(searchTerm || viewMode !== 'all') && (
            <Button 
              variant="outline" 
              onClick={clearFilters}
              className="w-full sm:w-auto"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
              Clear Filters
            </Button>
          )}
        </div>

        {(searchTerm || viewMode !== 'all') && (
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
            {viewMode !== 'all' && (
              <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                View: {viewMode.charAt(0).toUpperCase() + viewMode.slice(1)}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className={`bg-white p-4 rounded-lg border ${viewMode === 'active' ? 'border-blue-300 bg-blue-50' : 'border-gray-200'} shadow-sm`}>
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-gray-700">Active Courses</h3>
            {viewMode === 'active' && (
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Viewing</span>
            )}
          </div>
          <p className="text-2xl font-bold text-green-600">{activeCourses.length}</p>
        </div>
        <div className={`bg-white p-4 rounded-lg border ${viewMode === 'archived' ? 'border-blue-300 bg-blue-50' : 'border-gray-200'} shadow-sm`}>
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-gray-700">Archived Courses</h3>
            {viewMode === 'archived' && (
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Viewing</span>
            )}
          </div>
          <p className="text-2xl font-bold text-amber-600">{archivedCourses.length}</p>
        </div>
        <div className={`bg-white p-4 rounded-lg border ${viewMode === 'all' ? 'border-blue-300 bg-blue-50' : 'border-gray-200'} shadow-sm`}>
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-gray-700">Total Courses</h3>
            {viewMode === 'all' && (
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Viewing</span>
            )}
          </div>
          <p className="text-2xl font-bold text-blue-600">{allCourses.length}</p>
        </div>
      </div>

      {currentCourses.length === 0 ? (
        <div className="text-center py-12 border border-gray-200 rounded-lg bg-gray-50">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No courses found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchTerm || viewMode !== 'all' 
              ? "Try adjusting your filters to find what you're looking for." 
              : "No courses available in the system."}
          </p>
          {(searchTerm || viewMode !== 'all') && (
            <Button 
              variant="outline" 
              onClick={clearFilters}
              className="mt-4"
            >
              Clear all filters
            </Button>
          )}
        </div>
      ) : (
        <div className="overflow-hidden bg-white rounded-lg shadow">
          <div className="overflow-x-auto">
            <CourseTable
              courses={currentCourses}
              onEdit={handleEdit}
              onToggleStatus={handleToggleStatus}
              showStatusColumn={true}
              archivingCourse={archivingCourse}
              restoringCourse={restoringCourse}
            />
          </div>

          {filteredCourses.length > coursesPerPage && (
            <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-t border-gray-200 sm:px-6">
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
              
              <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    Showing <span className="font-medium">{indexOfFirstCourse + 1}</span> to{' '}
                    <span className="font-medium">
                      {Math.min(indexOfLastCourse, filteredCourses.length)}
                    </span>{' '}
                    of <span className="font-medium">{filteredCourses.length}</span> results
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

      <div className="text-sm text-gray-500 text-center">
        {viewMode === 'all' && (
          <span>
            Showing {activeCourses.length} active and {archivedCourses.length} archived courses
          </span>
        )}
        {viewMode === 'active' && (
          <span>Showing only active courses</span>
        )}
        {viewMode === 'archived' && (
          <span>Showing only archived courses</span>
        )}
      </div>

      <CourseFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={selectedCourse}
        onSuccess={handleSuccess}
      />
    </div>
  );
};

export default CourseManagementPage;