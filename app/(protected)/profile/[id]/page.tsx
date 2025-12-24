// app/(protected)/profile/[id]/page.tsx

'use client';

import React, { useState, useEffect } from 'react';
import { notFound } from 'next/navigation';
import { useParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { ReadUserDto } from '@/types/user';
import { getUserById } from '@/services/user.service';
import UserProfileForm from '@/components/forms/UserProfileForm';
import ChangePasswordForm from '@/components/forms/ChangePasswordForm';

export default function UserProfilePage() {
  const { user: currentUser } = useAuth();
  const params = useParams();
  const targetUserId = parseInt(params.id as string);

  const [targetUser, setTargetUser] = useState<ReadUserDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 1. Authorization Check: Ensure the logged-in user can access this profile
  const isAuthorized = currentUser?.userId === targetUserId || currentUser?.role === 'Admin';
  
  // 2. Data Fetching
  useEffect(() => {
    if (!isAuthorized) {
        // Handle unauthorized access (will be caught by the rendering logic below)
        setIsLoading(false);
        return;
    }

    const fetchUser = async () => {
      try {
        const response = await getUserById(targetUserId);
        setTargetUser(response.data);
      } catch (err) {
        setError('Failed to load user profile.');
      } finally {
        setIsLoading(false);
      }
    };
    
    // NOTE: If your useAuth hook already contains the currentUser details, 
    // you might skip this external fetch for their own profile (id === currentUser.userId)
    // to reduce API calls, but fetching ensures the data is fresh.
    fetchUser();
  }, [targetUserId, isAuthorized]);

  if (isLoading) {
    return <div className="p-6 text-center">Loading profile...</div>;
  }

  if (!isAuthorized) {
    // If the user is logged in but trying to access someone else's profile without Admin rights
    return <div className="p-6 text-red-600 font-semibold">Access Denied. You cannot view this user's profile.</div>;
  }

  if (error || !targetUser) {
    return <div className="p-6 text-red-600 font-semibold">{error || 'User not found.'}</div>;
  }

  return (
    <div className="space-y-8 p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900">
        Profile Management for {targetUser.fullName}
      </h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* --- Profile Details Form --- */}
        <section>
          <h2 className="text-2xl font-semibold border-b pb-2 mb-4">Personal Details</h2>
          <UserProfileForm user={targetUser} />
        </section>

        {/* --- Password Change Form --- */}
        <section>
          <h2 className="text-2xl font-semibold border-b pb-2 mb-4">Change Password</h2>
          <ChangePasswordForm userId={targetUser.userId} isSelfService={currentUser?.userId === targetUserId} />
        </section>
      </div>
    </div>
  );
}