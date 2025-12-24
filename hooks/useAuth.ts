// hooks/useAuth.ts
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import {
  ReadUserDto,
  LoginUserDto,
  RegisterUserDto,
  AuthResult,
} from "../types/user";
import { UserRoleEnum } from "../types/enums";
import { loginUser, registerUser } from "../services/user.service";
import { decodeJwt } from "@/utils/auth";

import { api } from "../services/api";

// --- 1. Define Context State Types ---

interface AuthContextType {
  user: ReadUserDto | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (dto: LoginUserDto) => Promise<AuthResult>;
  register: (dto: RegisterUserDto) => Promise<ReadUserDto>;
  logout: () => void;
  hasRole: (role: UserRoleEnum) => boolean;
}

// --- 2. Create Context ---

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// --- 3. Authentication Provider Component ---

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<ReadUserDto | null>(null);
  const [isLoading, setIsLoading] = useState(true); // Simplified helper to set the user state based on minimal decoded data

  const processAuthData = useCallback((decoded: any, token: string) => {
    const minimalUser: ReadUserDto = {
      userId: decoded.userId,
      email: decoded.userName,
      fullName: decoded.userName,
      gender: decoded.gender || "Unknown",
      dateOfBirth: decoded.dateOfBirth || "",
      role: decoded.role as UserRoleEnum,
      status: "Active",
      phone: decoded.phone || "",
      username: decoded.userName,
    };

    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    setUser(minimalUser);
    localStorage.setItem("user", JSON.stringify(minimalUser));
    setIsLoading(false);
  }, []);

  useEffect(() => {
    const storedToken = localStorage.getItem("accessToken");
    const storedUser = localStorage.getItem("user"); // We now rely on 'user' for minimal data

    if (storedToken && storedUser) {
      try {
        const minimalUser = JSON.parse(storedUser);
        setUser(minimalUser);

        // Set the Authorization header for subsequent API calls
        api.defaults.headers.common["Authorization"] = `Bearer ${storedToken}`;
      } catch (e) {
        console.error("Failed to parse stored user data:", e);
        localStorage.clear();
      }
    }
    setIsLoading(false);
  }, [processAuthData]);

  const login = async (dto: LoginUserDto): Promise<AuthResult> => {
    const response = await loginUser(dto);
    // This is the correct AuthResult object from the backend
    const authResult = response.data;
    const { token, refreshToken } = authResult;

    const decoded = decodeJwt(token);

    if (!decoded) {
      throw new Error("Login failed due to invalid token format.");
    } // Store tokens

    localStorage.setItem("accessToken", token);
    localStorage.setItem("refreshToken", refreshToken);

    // Process the decoded JWT data and set the state
    processAuthData(decoded, token);
    return authResult;
  };

  const register = async (dto: RegisterUserDto): Promise<ReadUserDto> => {
    const response = await registerUser(dto); // Store basic data on successful registration (assuming this is enough)

    localStorage.setItem("user", JSON.stringify(response.data));

    return response.data;
  };

  const logout = () => {
    localStorage.clear();
    setUser(null); // Remove default Authorization header
    delete api.defaults.headers.common["Authorization"];
    window.location.href = "/login"; // Force redirect on logout
  };

  const hasRole = useCallback(
    (role: UserRoleEnum) => {
      return user?.role === role;
    },
    [user]
  );

  const value = {
    user,
    isLoading, // isAuthenticated is true if user state is populated
    isAuthenticated: !!user,
    login,
    register,
    logout,
    hasRole,
  };

  return React.createElement(AuthContext.Provider, { value }, children);
};

// --- 4. Custom Hook for Consumption ---

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
