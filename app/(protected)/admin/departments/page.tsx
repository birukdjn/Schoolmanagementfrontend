"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ReadDepartmentDto } from "@/types/department";
import { 
  getAllActiveDepartments, 
  getArchivedDepartments, 
  archiveDepartment, 
  restoreDepartment 
} from "@/services/department.service";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import DepartmentTable from "@/components/admin/DepartmentTable";
import DepartmentFormModal from "@/components/admin/DepartmentFormModal";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select";

type ViewMode = 'all' | 'active' | 'archived';

const DepartmentManagementPage: React.FC = () => {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [activeDepartments, setActiveDepartments] = useState<ReadDepartmentDto[]>([]);
  const [archivedDepartments, setArchivedDepartments] = useState<ReadDepartmentDto[]>([]);
  const [allDepartments, setAllDepartments] = useState<ReadDepartmentDto[]>([]);
  const [filteredDepartments, setFilteredDepartments] = useState<ReadDepartmentDto[]>([]);
  const [currentDepartments, setCurrentDepartments] = useState<ReadDepartmentDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<ReadDepartmentDto | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>('all');
  
  const [archivingDepartment, setArchivingDepartment] = useState<number | null>(null);
  const [restoringDepartment, setRestoringDepartment] = useState<number | null>(null);
  
  const [currentPage, setCurrentPage] = useState(1);
  const [departmentsPerPage] = useState(10);

  const fetchDepartments = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const [activeResponse, archivedResponse] = await Promise.all([
        getAllActiveDepartments(),
        getArchivedDepartments()
      ]);
      
      setActiveDepartments(activeResponse?.data || []);
      setArchivedDepartments(archivedResponse?.data || []);
      const combined = [...(activeResponse?.data || []), ...(archivedResponse?.data || [])];
      setAllDepartments(combined);
      setFilteredDepartments(combined); 
      toast.success('Departments refreshed successfully');
    } catch (error) {
      console.error("Failed to fetch departments:", error);
      toast.error("Failed to load departments.");
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      fetchDepartments();
    }
  }, [authLoading, isAuthenticated, fetchDepartments]);

  useEffect(() => {
    let departmentsToFilter: ReadDepartmentDto[] = [];
    
    switch (viewMode) {
      case 'active':
        departmentsToFilter = activeDepartments || [];
        break;
      case 'archived':
        departmentsToFilter = archivedDepartments || [];
        break;
      case 'all':
      default:
        departmentsToFilter = allDepartments || [];
        break;
    }
    
    if (searchTerm.trim()) {
      const lowerSearch = searchTerm.toLowerCase();
      const filtered = departmentsToFilter.filter(
        (department) =>
          department?.name?.toLowerCase().includes(lowerSearch) ||
          department?.description?.toLowerCase().includes(lowerSearch) ||
          department?.departmentId?.toString().includes(lowerSearch)
      );
      setFilteredDepartments(filtered);
    } else {
      setFilteredDepartments(departmentsToFilter);
    }
    setCurrentPage(1); 
  }, [searchTerm, viewMode, activeDepartments, archivedDepartments, allDepartments]);

  useEffect(() => {
    const indexOfLastDepartment = currentPage * departmentsPerPage;
    const indexOfFirstDepartment = indexOfLastDepartment - departmentsPerPage;
    setCurrentDepartments(filteredDepartments?.slice(indexOfFirstDepartment, indexOfLastDepartment) || []);
  }, [filteredDepartments, currentPage, departmentsPerPage]);

  const totalPages = Math.ceil((filteredDepartments?.length || 0) / departmentsPerPage);
  const indexOfLastDepartment = currentPage * departmentsPerPage;
  const indexOfFirstDepartment = indexOfLastDepartment - departmentsPerPage;

  const handleEdit = (department: ReadDepartmentDto) => {
    setSelectedDepartment(department);
    setIsModalOpen(true);
  };

  const handleCreateNew = () => {
    setSelectedDepartment(null);
    setIsModalOpen(true);
  };

  const handleSuccess = () => {
    setIsModalOpen(false);
    setSelectedDepartment(null);
    fetchDepartments();
  };

  const handleToggleStatus = async (department: ReadDepartmentDto) => {
    const action = department?.isActive ? 'archive' : 'restore';
    const confirmMessage = department?.isActive 
      ? 'Are you sure you want to archive this department? Associated courses may be affected.'
      : 'Are you sure you want to restore this department?';
    
    if (!window.confirm(confirmMessage)) {
      return;
    }
    
    if (!department?.departmentId) {
      toast.error('Invalid department data');
      return;
    }
    
    if (department.isActive) {
      setArchivingDepartment(department.departmentId);
    } else {
      setRestoringDepartment(department.departmentId);
    }
    
    try {
      if (department.isActive) {
        await archiveDepartment(department.departmentId);
        toast.success("Department archived successfully!");
      } else {
        await restoreDepartment(department.departmentId);
        toast.success("Department restored successfully!");
      }
      fetchDepartments();
    } catch (error) {
      console.error("Failed to toggle department status:", error);
      toast.error("Failed to update department status.");
    } finally {
      setArchivingDepartment(null);
      setRestoringDepartment(null);
    }
  };

  const exportToCSV = () => {
    if (!filteredDepartments || filteredDepartments.length === 0) {
      toast.warning('No departments to export');
      return;
    }
    
    const headers = ['Name', 'ID', 'Status'];
    const csvContent = [
      headers.join(','),
      ...filteredDepartments.map(department => [
        `"${department?.name || ''}"`,
        `"${department?.departmentId || 'N/A'}"`,
        `"${department?.isActive ? 'Active' : 'Archived'}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `departments_${new Date().toISOString().split('T')[0]}.csv`;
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

  if (authLoading || loading) {
    return (
      <div className="p-6 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p className="mt-2 text-gray-600">Loading departments...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">🏛️ Department Management</h1>
          <p className="text-sm text-gray-600 mt-1">
            Showing {currentDepartments?.length || 0} of {filteredDepartments?.length || 0} filtered departments (Total: {allDepartments?.length || 0})
          </p>
        </div>
        <Button onClick={handleCreateNew} className="w-full sm:w-auto">
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          Create New Department
        </Button>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
          <Input
            type="text"
            placeholder="Search by department name, id, or status..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:max-w-md"
          />
          <div className="flex gap-2 w-full sm:w-auto">
            <Button 
              onClick={fetchDepartments} 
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
              disabled={!filteredDepartments || filteredDepartments.length === 0}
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
                <SelectItem value="all">All Departments</SelectItem>
                <SelectItem value="active">Active Departments</SelectItem>
                <SelectItem value="archived">Archived Departments</SelectItem>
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
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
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
            <h3 className="font-medium text-gray-700">Active Departments</h3>
            {viewMode === 'active' && (
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Viewing</span>
            )}
          </div>
          <p className="text-2xl font-bold text-green-600">{activeDepartments?.length || 0}</p>
        </div>
        <div className={`bg-white p-4 rounded-lg border ${viewMode === 'archived' ? 'border-blue-300 bg-blue-50' : 'border-gray-200'} shadow-sm`}>
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-gray-700">Archived Departments</h3>
            {viewMode === 'archived' && (
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Viewing</span>
            )}
          </div>
          <p className="text-2xl font-bold text-amber-600">{archivedDepartments?.length || 0}</p>
        </div>
        <div className={`bg-white p-4 rounded-lg border ${viewMode === 'all' ? 'border-blue-300 bg-blue-50' : 'border-gray-200'} shadow-sm`}>
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-gray-700">Total Departments</h3>
            {viewMode === 'all' && (
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Viewing</span>
            )}
          </div>
          <p className="text-2xl font-bold text-blue-600">{allDepartments?.length || 0}</p>
        </div>
      </div>

      {!currentDepartments || currentDepartments.length === 0 ? (
        <div className="text-center py-12 border border-gray-200 rounded-lg bg-gray-50">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No departments found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchTerm || viewMode !== 'all' 
              ? "Try adjusting your filters to find what you're looking for." 
              : "No departments available in the system."}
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
            <DepartmentTable
              departments={currentDepartments}
              onEdit={handleEdit}
              onToggleStatus={handleToggleStatus}
              showStatusColumn={true}
              archivingDepartment={archivingDepartment}
              restoringDepartment={restoringDepartment}
            />
          </div>

          {filteredDepartments && filteredDepartments.length > departmentsPerPage && (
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
                    Showing <span className="font-medium">{indexOfFirstDepartment + 1}</span> to{' '}
                    <span className="font-medium">
                      {Math.min(indexOfLastDepartment, filteredDepartments.length)}
                    </span>{' '}
                    of <span className="font-medium">{filteredDepartments.length}</span> results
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
            Showing {activeDepartments?.length || 0} active and {archivedDepartments?.length || 0} archived departments
          </span>
        )}
        {viewMode === 'active' && (
          <span>Showing only active departments</span>
        )}
        {viewMode === 'archived' && (
          <span>Showing only archived departments</span>
        )}
      </div>

      <DepartmentFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={selectedDepartment}
        onSuccess={handleSuccess}
      />
    </div>
  );
};

export default DepartmentManagementPage;