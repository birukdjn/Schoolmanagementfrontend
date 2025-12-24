// src/components/forms/RegisterForm.tsx

"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { RegisterUserDto } from "@/types/user";
import { useAuth } from "@/hooks/useAuth";
import { AxiosError } from "axios";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

// Initial state for the registration form
const initialData: RegisterUserDto = {
  email: "",
  password: "",
  firstName: "",
  lastName: "",
  username: "",
  confirmPassword: "",
  gender: "Male",
  dateOfBirth: "",
  phone: "",
};

// State to hold validation errors for each field
type FormErrors = {
  [key in keyof RegisterUserDto | "form"]?: string | null;
};

const RegisterForm: React.FC = () => {
  const router = useRouter();
  const { register } = useAuth();

  const [formData, setFormData] = useState<RegisterUserDto>(initialData);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // NEW STATE: Tracks if the user has attempted to submit the form
  const [isSubmitted, setIsSubmitted] = useState(false);

  /**
   * Client-side validation logic
   */
  const validateForm = (data: RegisterUserDto): FormErrors => {
    const errors: FormErrors = {};

    // First Name and Last Name Validation
    if (!data.firstName) errors.firstName = "First Name is required.";
    else if (data.firstName.length > 100)
      errors.firstName = "First Name cannot exceed 100 characters.";

    if (!data.lastName) errors.lastName = "Last Name is required.";
    else if (data.lastName.length > 100)
      errors.lastName = "Last Name cannot exceed 100 characters.";

    // Email Validation
    if (!data.email) errors.email = "Email address is required.";
    else if (!/\S+@\S+\.\S+/.test(data.email))
      errors.email =
        "The email address format is invalid. Example: user@domain.com";
    else if (data.email.length > 100)
      errors.email = "Email address cannot exceed 100 characters.";

    // Username Validation
    if (!data.username) errors.username = "Username is required.";
    else if (data.username.length > 50)
      errors.username = "Username cannot exceed 50 characters.";

    // Date of Birth
    if (!data.dateOfBirth) errors.dateOfBirth = "Date of Birth is required.";

    // Password Validation (Required & MinLength)
    if (!data.password) errors.password = "Password is required.";
    else if (data.password.length < 8)
      errors.password = "Password must be at least 8 characters.";

    // Compare Password (Required & Compare)
    if (!data.confirmPassword)
      errors.confirmPassword = "Confirmation password is required.";
    else if (data.password !== data.confirmPassword)
      errors.confirmPassword =
        "The password and confirmation password do not match.";

    return errors;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    // Update form data
    setFormData((prevData) => ({ ...prevData, [name]: value }));

    // Clear errors when user types (but only if submission has been attempted)
    if (isSubmitted) {
      setFieldErrors((prevErrors) => ({ ...prevErrors, [name]: null }));
    }
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSuccess(false);

    // CRITICAL: Mark form as submitted
    setIsSubmitted(true);

    // Run client-side validation
    const validationErrors = validateForm(formData);
    setFieldErrors(validationErrors);

    // If there are validation errors, stop submission
    if (Object.keys(validationErrors).length > 0) {
      console.log("Client-side validation failed:", validationErrors);
      setIsSubmitting(false);
      return;
    }

    setIsSubmitting(true);

    const dataToSend: RegisterUserDto = formData;

    try {
      await register(dataToSend);

      setSuccess(true);
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch (err) {
      if (err instanceof AxiosError && err.response) {
        if (err.response.status === 409) {
          setFormError("An account with this email already exists.");
        } else if (err.response.status === 400) {
          const backendError = err.response.data.errors
            ? Object.values(err.response.data.errors).flat().join(" ")
            : err.response.data.title ||
              err.response.data ||
              "Invalid registration data provided.";

          setFormError(backendError);
        } else {
          setFormError("An unexpected error occurred during registration.");
        }
      } else {
        setFormError("Network error. Please try again.");
      }
      setIsSubmitting(false);
    }
  };

  // Helper component to display errors below inputs
  const ErrorMessage: React.FC<{ message: string | null | undefined }> = ({
    message,
  }) =>
    message ? <p className="mt-1 text-xs text-red-500">{message}</p> : null;

  // Function to determine if a field has an error and should show the red border/message
  const shouldShowError = (fieldName: keyof FormErrors) =>
    isSubmitted && !!fieldErrors[fieldName];

  return (
    <div className="w-full max-w-lg p-8 space-y-6 bg-white rounded-xl shadow-lg">
      <h2 className="text-3xl font-bold text-center text-gray-900">
        Create Account
      </h2>

      {/* Main Error Banner: Only show if there's a network/formError OR if submission was attempted AND there are field errors */}
      {(formError || (isSubmitted && Object.keys(fieldErrors).length > 0)) && (
        <div
          className="p-3 text-sm text-red-700 bg-red-100 rounded-lg"
          role="alert"
        >
          {formError || "Please correct the errors below."}
        </div>
      )}

      {success && (
        <div
          className="p-3 text-sm text-green-700 bg-green-100 rounded-lg"
          role="alert"
        >
          Registration successful! Redirecting to login...
        </div>
      )}

      <form className="space-y-4" onSubmit={handleSubmit}>
        {/* Row 1: First Name and Last Name */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="firstName"
              className="block text-sm font-medium text-gray-700"
            >
              First Name
            </label>
            <Input
              id="firstName"
              name="firstName"
              type="text"
              required
              value={formData.firstName}
              onChange={handleChange}
              placeholder="John"
              // Use shouldShowError check for border
              className={shouldShowError("firstName") ? "border-red-500" : ""}
            />
            {/* Use shouldShowError check for message */}
            <ErrorMessage
              message={
                shouldShowError("firstName") ? fieldErrors.firstName : null
              }
            />
          </div>
          <div>
            <label
              htmlFor="lastName"
              className="block text-sm font-medium text-gray-700"
            >
              Last Name
            </label>
            <Input
              id="lastName"
              name="lastName"
              type="text"
              required
              value={formData.lastName}
              onChange={handleChange}
              placeholder="Doe"
              className={shouldShowError("lastName") ? "border-red-500" : ""}
            />
            <ErrorMessage
              message={
                shouldShowError("lastName") ? fieldErrors.lastName : null
              }
            />
          </div>
        </div>

        {/* Row 2: Email and Username */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700"
            >
              Email Address
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className={shouldShowError("email") ? "border-red-500" : ""}
            />
            <ErrorMessage
              message={shouldShowError("email") ? fieldErrors.email : null}
            />
          </div>
          <div>
            <label
              htmlFor="username"
              className="block text-sm font-medium text-gray-700"
            >
              Username
            </label>
            <Input
              id="username"
              name="username"
              type="text"
              required
              value={formData.username}
              onChange={handleChange}
              placeholder="johndoe123"
              className={shouldShowError("username") ? "border-red-500" : ""}
            />
            <ErrorMessage
              message={
                shouldShowError("username") ? fieldErrors.username : null
              }
            />
          </div>
        </div>

        {/* Row 3: Password and Confirm Password */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700"
            >
              Password
            </label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              className={shouldShowError("password") ? "border-red-500" : ""}
            />
            <ErrorMessage
              message={
                shouldShowError("password") ? fieldErrors.password : null
              }
            />
          </div>
          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-gray-700"
            >
              Confirm Password
            </label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="••••••••"
              className={
                shouldShowError("confirmPassword") ? "border-red-500" : ""
              }
            />
            <ErrorMessage
              message={
                shouldShowError("confirmPassword")
                  ? fieldErrors.confirmPassword
                  : null
              }
            />
          </div>
        </div>

        {/* Row 4: Gender and Date of Birth */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="gender"
              className="block text-sm font-medium text-gray-700"
            >
              Gender
            </label>
            <select
              id="gender"
              name="gender"
              required
              value={formData.gender}
              onChange={handleChange}
              className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                shouldShowError("gender") ? "border-red-500" : ""
              }`}
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              {/* 'Other' option is REMOVED */}
            </select>
            <ErrorMessage
              message={shouldShowError("gender") ? fieldErrors.gender : null}
            />
          </div>

          <div>
            <label
              htmlFor="dateOfBirth"
              className="block text-sm font-medium text-gray-700"
            >
              Date of Birth
            </label>
            <Input
              id="dateOfBirth"
              name="dateOfBirth"
              type="date"
              required
              value={formData.dateOfBirth}
              onChange={handleChange}
              className={shouldShowError("dateOfBirth") ? "border-red-500" : ""}
            />
            <ErrorMessage
              message={
                shouldShowError("dateOfBirth") ? fieldErrors.dateOfBirth : null
              }
            />
          </div>
        </div>

        {/* Phone Number (Optional field) */}
        <div>
          <label
            htmlFor="phone"
            className="block text-sm font-medium text-gray-700"
          >
            Phone Number (Optional)
          </label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            value={formData.phone || ""}
            onChange={handleChange}
            placeholder="(123) 456-7890"
            // Note: Phone is optional, so no field error check is strictly necessary for its required state, but included for consistency if max length validation were added later.
            className={fieldErrors.phone ? "border-red-500" : ""}
          />
          <ErrorMessage
            message={shouldShowError("phone") ? fieldErrors.phone : null}
          />
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={isSubmitting || success}
        >
          {isSubmitting ? "Creating Account..." : "Register"}
        </Button>
      </form>

      <p className="text-center text-sm text-gray-600">
        Already have an account?
        <button
          type="button"
          onClick={() => router.push("/login")}
          className="font-medium text-indigo-600 hover:text-indigo-500 ml-1"
        >
          Sign In
        </button>
      </p>
    </div>
  );
};

export default RegisterForm;
