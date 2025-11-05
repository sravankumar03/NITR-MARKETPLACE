
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface ProfileData {
  full_name: string;
  email: string;
  bio?: string;
  university?: string;
  avatar_url?: string;
}

export const useProfileData = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [profileData, setProfileData] = useState<ProfileData>({
    full_name: '',
    email: '',
    bio: '',
    university: 'NIT Rourkela',
    avatar_url: ''
  });

  useEffect(() => {
    if (user) {
      const userData = {
        full_name: user.user_metadata?.full_name || '',
        email: user.email || '',
        bio: user.user_metadata?.bio || '',
        university: user.user_metadata?.university || 'NIT Rourkela',
        avatar_url: user.user_metadata?.avatar_url || ''
      };
      setProfileData(userData);
    }
  }, [user]);

  const handleInputChange = (field: keyof ProfileData, value: string) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = () => {
    if (!profileData.full_name.trim()) {
      toast({
        title: "Validation Error",
        description: "Full name is required.",
        variant: "destructive",
      });
      return false;
    }

    if (!profileData.email.trim()) {
      toast({
        title: "Validation Error",
        description: "Email address is required.",
        variant: "destructive",
      });
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(profileData.email)) {
      toast({
        title: "Validation Error",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const handleSaveChanges = async () => {
    if (!validateForm()) return;

    try {
      setIsLoading(true);

      const { error } = await supabase.auth.updateUser({
        email: profileData.email,
        data: {
          full_name: profileData.full_name,
          bio: profileData.bio,
          university: profileData.university,
          avatar_url: profileData.avatar_url
        }
      });

      if (error) throw error;

      toast({
        title: "✅ Profile Updated",
        description: "Your profile has been saved successfully.",
      });
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast({
        title: "Error updating profile",
        description: error.message || "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAvatarUpdate = (url: string) => {
    setProfileData(prev => ({
      ...prev,
      avatar_url: url
    }));
  };

  return {
    profileData,
    isLoading,
    handleInputChange,
    handleSaveChanges,
    handleAvatarUpdate
  };
};
