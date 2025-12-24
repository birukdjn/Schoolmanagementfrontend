// src/components/forms/LoginForm.tsx

"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { LoginUserDto } from "@/types/user";
import { useAuth } from "@/hooks/useAuth";
import { AxiosError } from "axios";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

const LoginForm: React.FC = () => {
  const router = useRouter();
  const { login } = useAuth();

  const [formData, setFormData] = useState<LoginUserDto>({
    emailOrUsername: "",
    password: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      // 1. Attempt to log in via the Auth Context
      const authResult = await login(formData);
      
      // 2. Get user data from localStorage (set by login function)
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const user = JSON.parse(storedUser);
        
        // 3. Redirect based on role
        const roleRoutes = {
          Admin: "/admin/dashboard",
          Teacher: "/teacher/dashboard",
          Student: "/student/dashboard",
          Guest: "/guest/dashboard",
        };
        
        const redirectPath = roleRoutes[user.role as keyof typeof roleRoutes] || "/dashboard";
        router.push(redirectPath);
      } else {
        // Fallback to generic dashboard
        router.push("/dashboard");
      }
    } catch (err) {
      // 3. Handle specific authentication errors
      if (err instanceof AxiosError && err.response) {
        // The backend `UserController.Login` returns 401 Unauthorized for bad credentials.
        if (err.response.status === 401) {
          setError("Invalid email or password.");
        } else {
          setError(
            err.response.data?.title ||
              "An unexpected error occurred during login."
          );
        }
      } else {
        setError("Network error. Please try again.");
      }
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg">
      <h2 className="text-3xl font-bold text-center text-gray-900">Sign In</h2>

      {error && (
        <div
          className="p-3 text-sm text-red-700 bg-red-100 rounded-lg"
          role="alert"
        >
          {error}
        </div>
      )}

      <form className="space-y-6" onSubmit={handleSubmit}>
        <div>
          <label
            htmlFor="emailOrUsername"
            className="block text-sm font-medium text-gray-700"
          >
            Email Address or Username
          </label>
          <Input
            id="emailOrUsername"
            name="emailOrUsername"
            type="text"
            required
            value={formData.emailOrUsername}
            onChange={handleChange}
            placeholder="you@example.com or username"
          />
        </div>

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
            placeholder="•••••••••••••"
          />
        </div>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Signing In..." : "Sign In"}
        </Button>
      </form>

      <p className="text-center text-sm text-gray-600">
        Don't have an account?
        <button
          type="button"
          onClick={() => router.push("/register")}
          className="font-medium text-indigo-600 hover:text-indigo-500 ml-1"
        >
          Register here
        </button>
      </p>
    </div>
  );
};

export default LoginForm;
