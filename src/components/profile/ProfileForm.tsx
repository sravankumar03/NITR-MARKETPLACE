
import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';

interface ProfileData {
  full_name: string;
  email: string;
  bio?: string;
  university?: string;
}

interface ProfileFormProps {
  profileData: ProfileData;
  isLoading: boolean;
  onInputChange: (field: keyof ProfileData, value: string) => void;
  onSave: () => void;
}

const ProfileForm = ({ profileData, isLoading, onInputChange, onSave }: ProfileFormProps) => {
  return (
    <div className="space-y-6">
      {/* Full Name */}
      <div className="space-y-2">
        <Label htmlFor="full_name" className="text-sm font-medium text-slate-700">
          Full Name *
        </Label>
        <Input
          id="full_name"
          value={profileData.full_name}
          onChange={(e) => onInputChange('full_name', e.target.value)}
          placeholder="Enter your full name"
          className="form-input"
          disabled={isLoading}
        />
      </div>

      {/* Email */}
      <div className="space-y-2">
        <Label htmlFor="email" className="text-sm font-medium text-slate-700">
          Email Address *
        </Label>
        <Input
          id="email"
          type="email"
          value={profileData.email}
          onChange={(e) => onInputChange('email', e.target.value)}
          placeholder="Enter your email address"
          className="form-input"
          disabled={isLoading}
        />
      </div>

      {/* Bio */}
      <div className="space-y-2">
        <Label htmlFor="bio" className="text-sm font-medium text-slate-700">
          Bio
        </Label>
        <Textarea
          id="bio"
          value={profileData.bio}
          onChange={(e) => onInputChange('bio', e.target.value)}
          placeholder="Tell us a bit about yourself..."
          className="form-input min-h-[100px] resize-none"
          maxLength={500}
          disabled={isLoading}
        />
        <p className="text-xs text-slate-500 text-right">
          {profileData.bio?.length || 0}/500 characters
        </p>
      </div>

      {/* University */}
      <div className="space-y-2">
        <Label htmlFor="university" className="text-sm font-medium text-slate-700">
          University or Affiliation
        </Label>
        <Input
          id="university"
          value={profileData.university}
          onChange={(e) => onInputChange('university', e.target.value)}
          placeholder="e.g., NIT Rourkela"
          className="form-input"
          disabled={isLoading}
        />
      </div>

      {/* Save Button */}
      <Button 
        onClick={onSave} 
        disabled={isLoading}
        className="w-full btn-primary h-12 text-base font-semibold"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Saving Changes...
          </>
        ) : (
          <>
            💾 Save Changes
          </>
        )}
      </Button>
    </div>
  );
};

export default ProfileForm;
