// components/admin/EnrollmentTable.tsx

import React from 'react';
import { ReadEnrollmentDto } from '@/types/enrollment';
import { Button } from '@/components/ui/Button';

interface EnrollmentTableProps {
  enrollments: ReadEnrollmentDto[];
  onEdit: (enrollment: ReadEnrollmentDto) => void;
  onDelete: (id: number) => void;
  onWithdraw: (id: number) => void;
  onActivate: (id: number) => void;
  showStatusColumn: boolean;
  deletingEnrollment?: number | null;
  withdrawingEnrollment?: number | null;
  activatingEnrollment?: number | null;
}

const EnrollmentTable: React.FC<EnrollmentTableProps> = ({ 
  enrollments = [],
  onEdit, 
  onDelete,
  onWithdraw,
  onActivate,
  showStatusColumn = true,
  deletingEnrollment,
  withdrawingEnrollment,
  activatingEnrollment
}) => {
  const isWithdrawn = (grade: string | null) => grade === 'W';

  const isEnrollmentUpdating = (enrollmentId: number) => {
    return deletingEnrollment === enrollmentId || 
           withdrawingEnrollment === enrollmentId || 
           activatingEnrollment === enrollmentId;
  };

  const getGradeBadgeClass = (grade: string | null) => {
    if (!grade) return "bg-gray-100 text-gray-800";
    if (grade === 'W') return "bg-red-100 text-red-800";
    if (['A', 'B'].includes(grade)) return "bg-green-100 text-green-800";
    if (['C', 'D'].includes(grade)) return "bg-yellow-100 text-yellow-800";
    if (grade === 'F') return "bg-red-100 text-red-800";
    return "bg-blue-100 text-blue-800";
  };

  return (
    <div className="space-y-4">
      {/* Mobile Card View */}
      <div className="grid grid-cols-1 gap-4 sm:hidden">
        {enrollments.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-lg shadow text-gray-500">
            No enrollments found
          </div>
        ) : (
          enrollments.map((enrollment) => {
            const isUpdating = isEnrollmentUpdating(enrollment.enrollmentId);
            
            return (
              <div 
                key={enrollment.enrollmentId} 
                className={`bg-white p-4 rounded-lg shadow space-y-3 border-l-4 ${
                  isWithdrawn(enrollment.grade) ? 'border-red-500' : 'border-green-500'
                } ${isUpdating ? 'opacity-60' : ''}`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-gray-900">{enrollment.courseCode}</h3>
                    <p className="text-sm text-gray-600">{enrollment.courseTitle}</p>
                  </div>
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getGradeBadgeClass(enrollment.grade)}`}>
                    {enrollment.grade || 'No Grade'}
                  </span>
                </div>
                
                <div className="text-sm text-gray-500 space-y-1">
                  <p><span className="font-medium">Student:</span> {enrollment.studentName}</p>
                  <p><span className="font-medium">Year/Sem:</span> {enrollment.year} / {enrollment.semester}</p>
                  {showStatusColumn && (
                    <p>
                      <span className="font-medium">Status:</span> 
                      <span className={`ml-1 ${isWithdrawn(enrollment.grade) ? "text-red-600" : "text-green-600"}`}>
                        {isWithdrawn(enrollment.grade) ? "Withdrawn" : "Active"}
                      </span>
                    </p>
                  )}
                </div>
                
                <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
                  <Button 
                    size="sm" 
                    variant="secondary" 
                    onClick={() => onEdit(enrollment)}
                    className="flex-1"
                    disabled={isUpdating}
                  >
                    Edit
                  </Button>
                  
                  {!isWithdrawn(enrollment.grade) ? (
                    <Button
                      size="sm"
                      onClick={() => onWithdraw(enrollment.enrollmentId)}
                      className="flex-1 bg-amber-600 hover:bg-amber-700 text-white"
                      disabled={isUpdating}
                    >
                      {withdrawingEnrollment === enrollment.enrollmentId ? (
                        <span className="flex items-center justify-center">
                          <svg className="animate-spin h-3 w-3 mr-2 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          Withdrawing...
                        </span>
                      ) : 'Withdraw'}
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => onActivate(enrollment.enrollmentId)}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                      disabled={isUpdating}
                    >
                      {activatingEnrollment === enrollment.enrollmentId ? (
                        <span className="flex items-center justify-center">
                          <svg className="animate-spin h-3 w-3 mr-2 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          Activating...
                        </span>
                      ) : 'Activate'}
                    </Button>
                  )}
                  
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => onDelete(enrollment.enrollmentId)}
                    className="flex-1"
                    disabled={isUpdating}
                  >
                    {deletingEnrollment === enrollment.enrollmentId ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin h-3 w-3 mr-2 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Deleting...
                      </span>
                    ) : 'Delete'}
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
                  Student
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Course
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Year/Semester
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Grade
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
              {enrollments.length === 0 ? (
                <tr>
                  <td 
                    colSpan={showStatusColumn ? 6 : 5} 
                    className="px-6 py-4 text-center text-sm text-gray-500"
                  >
                    No enrollments found
                  </td>
                </tr>
              ) : (
                enrollments.map((enrollment) => {
                  const isUpdating = isEnrollmentUpdating(enrollment.enrollmentId);
                  
                  return (
                    <tr 
                      key={enrollment.enrollmentId}
                      className={`hover:bg-gray-50 ${isWithdrawn(enrollment.grade) ? "bg-gray-50" : ""} ${
                        isUpdating ? "opacity-60" : ""
                      }`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-8 w-8 flex-shrink-0 rounded-full bg-blue-100 flex items-center justify-center">
                            <span className="text-blue-600 text-xs font-semibold">
                              {enrollment.studentName?.charAt(0).toUpperCase() || 'S'}
                            </span>
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900">
                              {enrollment.studentName}
                            </div>
                            <div className="text-xs text-gray-500">
                              ID: {enrollment.studentId}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {enrollment.courseCode}
                        </div>
                        <div className="text-xs text-gray-500 truncate max-w-xs">
                          {enrollment.courseTitle}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{enrollment.year}</div>
                        <div className="text-xs text-gray-500">{enrollment.semester}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getGradeBadgeClass(enrollment.grade)}`}
                        >
                          {enrollment.grade || 'No Grade'}
                        </span>
                      </td>
                      {showStatusColumn && (
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              isWithdrawn(enrollment.grade)
                                ? "bg-red-100 text-red-800"
                                : "bg-green-100 text-green-800"
                            }`}
                          >
                            {isWithdrawn(enrollment.grade) ? "Withdrawn" : "Active"}
                          </span>
                        </td>
                      )}
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => onEdit(enrollment)}
                            disabled={isUpdating}
                            className="inline-flex items-center"
                          >
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            Edit
                          </Button>
                          
                          {!isWithdrawn(enrollment.grade) ? (
                            <Button
                              size="sm"
                              onClick={() => onWithdraw(enrollment.enrollmentId)}
                              disabled={isUpdating}
                              className="inline-flex items-center bg-amber-600 hover:bg-amber-700 text-white"
                            >
                              {withdrawingEnrollment === enrollment.enrollmentId ? (
                                <>
                                  <svg className="animate-spin h-3 w-3 mr-2 text-white" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                  </svg>
                                  Withdrawing...
                                </>
                              ) : (
                                <>
                                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                  Withdraw
                                </>
                              )}
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              onClick={() => onActivate(enrollment.enrollmentId)}
                              disabled={isUpdating}
                              className="inline-flex items-center bg-green-600 hover:bg-green-700 text-white"
                            >
                              {activatingEnrollment === enrollment.enrollmentId ? (
                                <>
                                  <svg className="animate-spin h-3 w-3 mr-2 text-white" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                  </svg>
                                  Activating...
                                </>
                              ) : (
                                <>
                                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                                  </svg>
                                  Activate
                                </>
                              )}
                            </Button>
                          )}
                          
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => onDelete(enrollment.enrollmentId)}
                            disabled={isUpdating}
                            className="inline-flex items-center"
                          >
                            {deletingEnrollment === enrollment.enrollmentId ? (
                              <>
                                <svg className="animate-spin h-3 w-3 mr-2 text-white" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                                Deleting...
                              </>
                            ) : (
                              <>
                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                                Delete
                              </>
                            )}
                          </Button>
                        </div>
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

export default EnrollmentTable;