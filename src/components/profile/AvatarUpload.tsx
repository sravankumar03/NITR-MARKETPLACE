
import React, { useRef, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Camera, Upload, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface AvatarUploadProps {
  currentAvatarUrl: string;
  fullName: string;
  userId: string;
  onAvatarUpdate: (url: string) => void;
}

const AvatarUpload = ({ currentAvatarUrl, fullName, userId, onAvatarUpdate }: AvatarUploadProps) => {
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>(currentAvatarUrl);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): boolean => {
    const maxSize = 2 * 1024 * 1024; // 2MB
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];

    if (file.size > maxSize) {
      toast({
        title: "File too large",
        description: "Avatar must be less than 2MB.",
        variant: "destructive",
      });
      return false;
    }

    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Invalid file type",
        description: "Avatar must be a JPG, JPEG, or PNG file.",
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !userId) return;

    if (!validateFile(file)) return;

    try {
      setIsUploading(true);

      // Create preview URL immediately
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);

      // Delete old avatar if it exists
      if (currentAvatarUrl) {
        const oldPath = currentAvatarUrl.split('/').pop();
        if (oldPath && oldPath.includes(userId)) {
          await supabase.storage
            .from('avatars')
            .remove([`${userId}/${oldPath}`]);
        }
      }

      const fileExt = file.name.split('.').pop();
      const fileName = `avatar_${Date.now()}.${fileExt}`;
      const filePath = `${userId}/${fileName}`;

      console.log('Uploading file to path:', filePath);

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, {
          upsert: true
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        throw uploadError;
      }

      const { data } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      console.log('Generated public URL:', data.publicUrl);

      // Clean up object URL and set the actual URL
      URL.revokeObjectURL(objectUrl);
      setPreviewUrl(data.publicUrl);
      onAvatarUpdate(data.publicUrl);

      toast({
        title: "📸 Avatar uploaded",
        description: "Your profile picture has been updated.",
      });
    } catch (error: any) {
      console.error('Error uploading avatar:', error);
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload avatar. Please try again.",
        variant: "destructive",
      });
      // Revert preview on error
      setPreviewUrl(currentAvatarUrl);
    } finally {
      setIsUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  const getInitials = () => {
    if (!fullName) return '?';
    return fullName.split(' ').map(name => name.charAt(0)).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="flex justify-center mb-4">
      <div className="relative group">
        <Avatar className="w-32 h-32 border-4 border-white shadow-soft-lg">
          <AvatarImage 
            src={previewUrl} 
            alt="Profile picture" 
            className="object-cover"
          />
          <AvatarFallback className="text-2xl bg-gradient-to-br from-primary to-indigo-600 text-white">
            {getInitials()}
          </AvatarFallback>
        </Avatar>
        
        {/* Upload overlay */}
        <div 
          onClick={triggerFileUpload}
          className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 cursor-pointer flex items-center justify-center"
        >
          {isUploading ? (
            <Loader2 className="h-8 w-8 text-white animate-spin" />
          ) : (
            <Camera className="h-8 w-8 text-white" />
          )}
        </div>
        
        {/* Upload button */}
        <button
          onClick={triggerFileUpload}
          disabled={isUploading}
          className="absolute -bottom-2 -right-2 bg-primary hover:bg-primary/90 text-white p-3 rounded-full shadow-soft-lg transition-all duration-300 hover:scale-110 disabled:opacity-50"
        >
          <Upload className="h-4 w-4" />
        </button>
      </div>
      
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png"
        className="hidden"
        onChange={handleAvatarUpload}
      />
    </div>
  );
};

export default AvatarUpload;
