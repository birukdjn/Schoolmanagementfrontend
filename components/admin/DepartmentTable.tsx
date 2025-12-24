// components/admin/DepartmentTable.tsx
import React from "react";
import { ReadDepartmentDto } from "@/types/department";
import { Button } from "@/components/ui/Button";

interface DepartmentTableProps {
  departments?: ReadDepartmentDto[];
  onEdit: (department: ReadDepartmentDto) => void;
  onToggleStatus: (department: ReadDepartmentDto) => void;
  showStatusColumn: boolean;
  archivingDepartment?: number | null;
  restoringDepartment?: number | null;
}

const DepartmentTable: React.FC<DepartmentTableProps> = ({
  departments = [], 
  onEdit,
  onToggleStatus,
  showStatusColumn,
  archivingDepartment,
  restoringDepartment
}) => {
  const isDepartmentUpdating = (departmentId?: number) => {
    if (!departmentId) return false;
    return archivingDepartment === departmentId || restoringDepartment === departmentId;
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:hidden">
        {departments.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-lg shadow text-gray-500">
            No departments found
          </div>
        ) : (
          departments.map((department) => {
            if (!department) return null; 
            
            const isUpdating = isDepartmentUpdating(department.departmentId);
            
            return (
              <div 
                key={department.departmentId} 
                className={`bg-white p-4 rounded-lg shadow space-y-3 border-l-4 ${
                  department.isActive ? 'border-green-500' : 'border-red-500'
                } ${isUpdating ? 'opacity-60' : ''}`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-gray-900">{department.name || 'Unnamed Department'}</h3>
                    {department.departmentId && (
                      <p className="text-sm text-gray-600">ID: {department.departmentId}</p>
                    )}
                  </div>
                  {showStatusColumn && (
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      department.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {department.isActive ? 'Active' : 'Archived'}
                    </span>
                  )}
                </div>
                
                <div className="flex space-x-2 pt-2 border-t border-gray-100">
                  <Button 
                    size="sm" 
                    variant="secondary" 
                    onClick={() => onEdit(department)}
                    className="flex-1"
                    disabled={isUpdating}
                  >
                    Edit
                  </Button>
                  <Button 
                    size="sm" 
                    onClick={() => onToggleStatus(department)}
                    className={`flex-1 ${
                      department.isActive 
                        ? 'bg-red-600 hover:bg-red-700 text-white' 
                        : 'bg-green-600 hover:bg-green-700 text-white'
                    }`}
                    disabled={isUpdating}
                  >
                    {isUpdating ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2"></div>
                        Updating...
                      </div>
                    ) : (
                      <div className="flex items-center justify-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          {department.isActive ? (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                          ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                          )}
                        </svg>
                        {department.isActive ? 'Archive' : 'Restore'}
                      </div>
                    )}
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Table View */}
      <div className="hidden sm:block bg-white shadow-md rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Descripton
                </th>
                {showStatusColumn && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                )}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {departments.length === 0 ? (
                <tr>
                  <td 
                    colSpan={showStatusColumn ? 5 : 4} 
                    className="px-6 py-4 text-center text-sm text-gray-500"
                  >
                    No departments found
                  </td>
                </tr>
              ) : (
                departments.map((department) => {
                  if (!department) return null; 
                  
                  const isUpdating = isDepartmentUpdating(department.departmentId);
                  
                  return (
                    <tr 
                      key={department.departmentId}
                      className={`hover:bg-gray-50 ${!department.isActive ? "bg-gray-50" : ""} ${
                        isUpdating ? "opacity-60" : ""
                      }`}
                    >
                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {department.departmentId || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {department.name || 'Unnamed Department'}
                      </td>
                     
                      <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                        {department.description || 'No description'}
                      </td>
                      {showStatusColumn && (
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              department.isActive
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {department.isActive ? "Active" : "Archived"}
                          </span>
                        </td>
                      )}
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <Button 
                          onClick={() => onEdit(department)}
                          variant="secondary"
                          size="sm"
                          className="inline-flex items-center"
                          disabled={isUpdating}
                        >
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          Edit
                        </Button>
                        <Button
                          onClick={() => onToggleStatus(department)}
                          disabled={isUpdating}
                          className={`inline-flex items-center ml-2 ${
                            department.isActive 
                              ? 'bg-red-600 hover:bg-red-700' 
                              : 'bg-green-600 hover:bg-green-700'
                          } disabled:opacity-50`}
                          size="sm"
                        >
                          {isUpdating ? (
                            <>
                              <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2"></div>
                              Updating...
                            </>
                          ) : (
                            <>
                              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                {department.isActive ? (
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                                ) : (
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                                )}
                              </svg>
                              {department.isActive ? 'Archive' : 'Restore'}
                            </>
                          )}
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DepartmentTable;