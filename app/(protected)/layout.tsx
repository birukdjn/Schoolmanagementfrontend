// app/(protected)/layout.tsx

"use client";

import React, { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";
import Footer from "@/components/layout/Footer";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  // 1. Loading State
  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  // 2. Authentication Check (Client-side redirect if not authenticated)
  if (!isAuthenticated) {
    router.push("/login");
    return null; // Don't render anything while redirecting
  }

  // 3. Render Authenticated Layout
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header onMenuToggle={toggleSidebar} isSidebarOpen={isSidebarOpen} />

      <div className="flex flex-1 pt-16">
        <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} />
        
        {/* Main Content Area: responsive margin */}
        <main className="flex-1 lg:ml-56 p-4 sm:p-6 lg:p-8">
          <div className="min-h-[calc(100vh-14rem)]">
            {children}
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}
