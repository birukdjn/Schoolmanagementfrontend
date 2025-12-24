// src/services/api.ts

import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { AuthResult } from "../types/user";

// Replace with your actual backend URL from .env
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://localhost:7203";

// 1. Create the base Axios instance
export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// A flag to prevent multiple refresh requests simultaneously
let isRefreshing = false;
let failedQueue: {
  resolve: (token: string) => void;
  reject: (error: AxiosError) => void;
}[] = [];

// Function to process the queue of failed requests
const processQueue = (
  error: AxiosError | null,
  token: string | null = null
) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else if (token) {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// --- REQUEST INTERCEPTOR (Attach JWT) ---
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // 2. Get the current JWT from local storage
    const token = localStorage.getItem("accessToken");

    // Attach the token if it exists
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// --- RESPONSE INTERCEPTOR (Handle 401 Unauthorized & Refresh Token) ---
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry: boolean;
    };

    // Check for 401 error and ensure it's not the refresh endpoint itself
    if (
      error.response?.status === 401 &&
      originalRequest.url !== "/api/User/refresh"
    ) {
      if (isRefreshing) {
        // If refreshing, queue the failed request
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token: any) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      isRefreshing = true;

      // 3. Attempt to refresh the token
      const refreshToken = localStorage.getItem("refreshToken");

      // If no refresh token, or refresh fails, redirect to login
      if (!refreshToken) {
        processQueue(error);
        localStorage.clear(); // Clear all tokens
        // Check for window to avoid errors during server-side rendering
        if (typeof window !== "undefined") window.location.href = "/login";
        return Promise.reject(error);
      }

      try {
        // Call the refresh endpoint
        const response = await axios.post<AuthResult>(
          `${API_BASE_URL}/api/User/refresh`,
          // FIX APPLIED HERE: Send the token in a standard JSON object DTO
          { refreshToken: refreshToken },
          { headers: { "Content-Type": "application/json" } }
        );

        const { token, refreshToken: newRefreshToken } = response.data;

        // 4. Update tokens and retry failed requests
        localStorage.setItem("accessToken", token);
        localStorage.setItem("refreshToken", newRefreshToken);

        isRefreshing = false;
        processQueue(null, token);

        // Retry the original request with the new token
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return api(originalRequest);
      } catch (refreshError) {
        // 5. Refresh failed (token invalid/expired) - force logout
        isRefreshing = false;
        processQueue(refreshError as AxiosError);
        localStorage.clear();
        // Check for window to avoid errors during server-side rendering
        if (typeof window !== "undefined") window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    // For all other errors (400, 404, 500, etc.)
    return Promise.reject(error);
  }
);
