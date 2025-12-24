import React, { useState, useEffect } from "react";
import {
  ReadCourseDto,
  CreateCourseDto,
  UpdateCourseDto,
} from "@/types/course";
import { ReadDepartmentDto } from "@/types/department";
import { 
  createCourse, 
  updateCourse,
  getCourseById 
} from "@/services/course.service";
import { getAllDepartments } from "@/services/department.service";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { toast } from "react-toastify";

interface CourseFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: ReadCourseDto | null;
  onSuccess: () => void;
}

const CourseFormModal: React.FC<CourseFormModalProps> = ({
  isOpen,
  onClose,
  initialData,
  onSuccess,
}) => {
  const isEditing = !!initialData;
  const [formData, setFormData] = useState<CreateCourseDto>({
    title: "",
    code: "",
    credits: 3,
    departmentId: 0,
  });
  const [departments, setDepartments] = useState<ReadDepartmentDto[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingDeps, setLoadingDeps] = useState(true);
  const [departmentMap, setDepartmentMap] = useState<Map<number, string>>(new Map());

  useEffect(() => {
    async function loadDepartments() {
      try {
        const response = await getAllDepartments();
        // Filter only active departments
        const activeDepts = response.filter(d => d.isActive);
        setDepartments(activeDepts);
        
        // Create a map for easy lookup by departmentId
        const map = new Map<number, string>();
        activeDepts.forEach(dept => {
          map.set(dept.departmentId, dept.name);
        });
        setDepartmentMap(map);
        
        setLoadingDeps(false);
      } catch (e) {
        toast.error("Failed to load departments.");
        setLoadingDeps(false);
      }
    }
    if (isOpen) {
      loadDepartments();
    }
  }, [isOpen]);

  // Load full course data when editing
  useEffect(() => {
    async function loadFullCourseData() {
      if (isEditing && initialData) {
        try {
          // Fetch the full course to get departmentId
          const fullCourseResponse = await getCourseById(initialData.courseId);
          const fullCourse = fullCourseResponse.data;
          
          // Now we need to find the departmentId
          // We can look it up from the department name
          const matchingDept = departments.find(
            d => d.name === initialData.departmentName
          );
          
          if (matchingDept) {
            setFormData({
              title: fullCourse.title,
              code: fullCourse.code,
              credits: fullCourse.credits,
              departmentId: matchingDept.departmentId,
            });
          }
        } catch (error) {
          console.error("Failed to load full course data:", error);
          // Fallback to basic data
          setFormData({
            title: initialData.title,
            code: initialData.code,
            credits: initialData.credits,
            departmentId: 0,
          });
        }
      }
    }
    
    if (departments.length > 0 && isEditing && initialData) {
      loadFullCourseData();
    }
  }, [departments, isEditing, initialData]);

  // Set default department when departments load (for create mode)
  useEffect(() => {
    if (!isEditing && departments.length > 0 && formData.departmentId === 0) {
      setFormData(prev => ({
        ...prev,
        departmentId: departments[0]?.departmentId || 0
      }));
    }
  }, [departments, isEditing]);

  if (!isOpen) return null;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "credits" || name === "departmentId" ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const courseCredits = Number(formData.credits) || 0;
    const deptId = Number(formData.departmentId) || 0;

    if (
      !formData.title ||
      !formData.code ||
      courseCredits <= 0 ||
      deptId === 0
    ) {
      setError(
        "Please fill in all fields (Title, Code, Credits > 0) and select a Department."
      );
      setIsSubmitting(false);
      return;
    }

    try {
      if (isEditing && initialData) {
        const updateDto: UpdateCourseDto = {
          courseId: initialData.courseId,
          title: formData.title,
          code: formData.code,
          credits: courseCredits,
          departmentId: deptId,
          isActive: true, // Keep it active when updating
        };
        await updateCourse(initialData.courseId, updateDto);
        toast.success(`Course ${formData.title} updated successfully!`);
      } else {
        const createDto: CreateCourseDto = {
          title: formData.title,
          code: formData.code,
          credits: courseCredits,
          departmentId: deptId,
        };
        await createCourse(createDto);
        toast.success(`Course ${formData.title} created successfully!`);
      }

      onSuccess();
      onClose(); // Close the modal after successful operation
    } catch (err: any) {
      const errorMessage = 
        err.response?.data?.title ||
        err.response?.data ||
        err.message ||
        `Failed to ${isEditing ? "update" : "create"} course.`;
      
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const title = isEditing ? "Edit Course" : "Create New Course";

  if (loadingDeps) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
        <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg text-center">
          Loading department options...
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">📖 {title}</h2>

        {error && (
          <div className="p-3 mb-4 text-sm text-red-700 bg-red-100 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="title"
              className="block text-sm font-medium text-gray-700"
            >
              Course Title *
            </label>
            <Input
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Introduction to Programming"
              required
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label
              htmlFor="code"
              className="block text-sm font-medium text-gray-700"
            >
              Course Code *
            </label>
            <Input
              name="code"
              type="text"
              value={formData.code}
              onChange={handleChange}
              placeholder="e.g., CS101"
              required
              maxLength={10}
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label
              htmlFor="departmentId"
              className="block text-sm font-medium text-gray-700"
            >
              Department *
            </label>
            <select
              name="departmentId"
              value={formData.departmentId}
              onChange={handleChange}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
              required
              disabled={isSubmitting || departments.length === 0}
            >
              <option value="" disabled>
                {departments.length === 0 ? "No active departments available" : "Select Department"}
              </option>
              {departments.map((dept) => (
                <option key={dept.departmentId} value={dept.departmentId}>
                  {dept.name}
                </option>
              ))}
            </select>
            {departments.length === 0 && (
              <p className="mt-1 text-sm text-red-600">
                No active departments available. Please create a department first.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="credits"
              className="block text-sm font-medium text-gray-700"
            >
              Credits *
            </label>
            <Input
              name="credits"
              type="number"
              step="1"
              min="1"
              max="6"
              value={formData.credits}
              onChange={handleChange}
              placeholder="3"
              required
              disabled={isSubmitting}
            />
            <p className="mt-1 text-sm text-gray-500">
              Typically between 1-6 credits
            </p>
          </div>

          <div className="pt-4 flex justify-end space-x-3">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isSubmitting || departments.length === 0}
            >
              {isSubmitting
                ? "Saving..."
                : isEditing
                ? "Save Changes"
                : "Create Course"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CourseFormModal;