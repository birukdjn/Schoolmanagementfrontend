import React, { useState, useEffect } from "react";
import { Textarea } from '@/components/ui/Textarea';
import {
  ReadDepartmentDto,
  CreateDepartmentDto,
  UpdateDepartmentDto,
} from "@/types/department";
import {
  createDepartment,
  updateDepartment,
} from "@/services/department.service";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { toast } from "sonner";

interface DepartmentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: ReadDepartmentDto | null;
  onSuccess: () => void;
}

const DepartmentFormModal: React.FC<DepartmentFormModalProps> = ({
  isOpen,
  onClose,
  initialData,
  onSuccess,
}) => {
  const isEditing = !!initialData;
  const [formData, setFormData] = useState<CreateDepartmentDto>({
    name: "",
    description: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        description: initialData.description || "",
      });
    } else {
      setFormData({
        name: "",
        description: "",
      });
    }
    setError(null);
  }, [initialData]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    if (!formData.name?.trim()) {
      setError("Please fill in all required fields.");
      setIsSubmitting(false);
      return;
    }

    try {
      if (isEditing && initialData) {
        const updateDto: UpdateDepartmentDto = {
          departmentId: initialData.departmentId,
          name: formData.name.trim(),
          description: formData.description?.trim(),
          isActive: initialData.isActive
        };
        await updateDepartment(initialData.departmentId, updateDto);
        toast.success(`Department "${formData.name}" updated successfully!`);
      } else {
        // --- Create New Department ---
        await createDepartment({
          name: formData.name.trim(),
          description: formData.description?.trim(),
        });
        toast.success(`Department "${formData.name}" created successfully!`);
      }

      onSuccess();
    } catch (err: any) {
      console.error("Department form error:", err);
      const errorMessage =
        err.response?.data?.title ||
        err.response?.data?.message ||
        err.message ||
        `Failed to ${isEditing ? "update" : "create"} department.`;
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const title = isEditing ? "Edit Department" : "Create New Department";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">{title}</h2>

        {error && (
          <div className="p-3 mb-4 text-sm text-red-700 bg-red-100 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Name <span className="text-red-500">*</span>
            </label>
            <Input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter department name"
              required
              disabled={isSubmitting}
            />
          </div>
          
          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Description
            </label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              placeholder="Enter department description (optional)"
              disabled={isSubmitting}
            />
          </div>

          <div className="pt-4 flex justify-end space-x-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="min-w-[100px]"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isSubmitting || !formData.name.trim()}
              className="min-w-[140px]"
            >
              {isSubmitting ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  {isEditing ? "Saving..." : "Creating..."}
                </span>
              ) : isEditing ? (
                "Save Changes"
              ) : (
                "Create Department"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DepartmentFormModal;