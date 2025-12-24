// components/forms/UserProfileForm.tsx

'use client';

import React, { useState, useEffect } from 'react';
import { ReadUserDto, UpdateUserDto, GenderEnum } from '@/types/user';
import { updateProfile } from '@/services/user.service';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

interface UserProfileFormProps {
  user: ReadUserDto;
}

const UserProfileForm: React.FC<UserProfileFormProps> = ({ user }) => {
  const [formData, setFormData] = useState<UpdateUserDto>({
    fullName: user.fullName,
    gender: user.gender,
    dateOfBirth: user.dateOfBirth.split('T')[0], // Clean up ISO string for HTML input
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    // Sync external user changes (e.g., if Admin updates the role)
    setFormData({
      fullName: user.fullName,
      gender: user.gender,
      dateOfBirth: user.dateOfBirth.split('T')[0],
    });
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    try {
      // API call to PUT /api/User/{id}/profile
      await updateProfile(user.userId, formData); 
      
      setMessage({ text: 'Profile updated successfully!', type: 'success' });
      // NOTE: You should ideally update the local user state in the AuthContext here

    } catch (err) {
      setMessage({ text: 'Failed to update profile. Please check the data.', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="space-y-4 bg-gray-50 p-6 rounded-lg shadow" onSubmit={handleSubmit}>
      {message && (
        <div className={`p-3 text-sm rounded-lg ${message.type === 'success' ? 'text-green-700 bg-green-100' : 'text-red-700 bg-red-100'}`}>
          {message.text}
        </div>
      )}

      <div>
        <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">Full Name</label>
        <Input name="fullName" type="text" value={formData.fullName} onChange={handleChange} required />
      </div>

      <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="gender" className="block text-sm font-medium text-gray-700">Gender</label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label htmlFor="dateOfBirth" className="block text-sm font-medium text-gray-700">Date of Birth</label>
            <Input name="dateOfBirth" type="date" value={formData.dateOfBirth} onChange={handleChange} required />
          </div>
      </div>
      
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving...' : 'Update Profile'}
      </Button>
    </form>
  );
};

export default UserProfileForm;