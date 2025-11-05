
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import AvatarUpload from '@/components/profile/AvatarUpload';
import ProfileForm from '@/components/profile/ProfileForm';
import ChangePasswordCard from '@/components/profile/ChangePasswordCard';
import { useProfileData } from '@/hooks/useProfileData';

const Profile = () => {
  const { user } = useAuth();
  const {
    profileData,
    isLoading,
    handleInputChange,
    handleSaveChanges,
    handleAvatarUpdate
  } = useProfileData();

  return (
    <div className="animate-slide-up max-w-2xl mx-auto p-4 md:p-6 space-y-6">
      <div className="mb-8 text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
          👤 My Profile
        </h1>
        <p className="text-lg text-slate-600">
          Manage your profile information and settings
        </p>
      </div>

      <Card className="shadow-soft-lg border-0 bg-white/80 backdrop-blur-sm">
        <CardHeader className="text-center pb-4">
          <AvatarUpload
            currentAvatarUrl={profileData.avatar_url || ''}
            fullName={profileData.full_name}
            userId={user?.id || ''}
            onAvatarUpdate={handleAvatarUpdate}
          />
          
          <CardTitle className="text-2xl text-slate-800">Profile Information</CardTitle>
          <p className="text-sm text-slate-500">Max 2MB • JPG, JPEG, PNG only</p>
        </CardHeader>

        <CardContent>
          <ProfileForm
            profileData={profileData}
            isLoading={isLoading}
            onInputChange={handleInputChange}
            onSave={handleSaveChanges}
          />
        </CardContent>
      </Card>

      <ChangePasswordCard />
    </div>
  );
};

export default Profile;
