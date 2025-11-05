
import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Image, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ImageUploadProps {
  selectedImage: File | null;
  imagePreview: string | null;
  onImageSelect: (file: File) => void;
  onImageRemove: () => void;
  disabled?: boolean;
  isMobile?: boolean;
}

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

const ImageUpload = ({
  selectedImage,
  imagePreview,
  onImageSelect,
  onImageRemove,
  disabled,
  isMobile
}: ImageUploadProps) => {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateAndSetImage = (file: File) => {
    // Validate file type
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast({
        title: "Invalid file type",
        description: "Please select a PNG, JPG, or WebP image.",
        variant: "destructive",
      });
      return false;
    }

    // Validate file size
    if (file.size > MAX_IMAGE_SIZE) {
      toast({
        title: "File too large",
        description: "Please select an image smaller than 5MB.",
        variant: "destructive",
      });
      return false;
    }

    onImageSelect(file);
    return true;
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    validateAndSetImage(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const files = Array.from(e.dataTransfer.files);
    const imageFile = files.find(file => file.type.startsWith('image/'));
    
    if (imageFile) {
      validateAndSetImage(imageFile);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <>
      {/* Image Preview */}
      {imagePreview && (
        <div className="mb-3 relative inline-block">
          <div className="relative bg-slate-100 rounded-lg p-2 max-w-xs">
            <img 
              src={imagePreview} 
              alt="Preview" 
              className={`rounded object-cover ${
                isMobile ? 'max-h-20 max-w-full' : 'max-h-24 max-w-full'
              }`}
            />
            <Button
              variant="ghost"
              size="sm"
              className="absolute -top-2 -right-2 h-6 w-6 p-0 bg-slate-800 text-white rounded-full hover:bg-slate-700"
              onClick={onImageRemove}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        </div>
      )}

      {/* Image Upload Button */}
      <div 
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <Button
          variant="ghost"
          size="sm"
          className={`text-slate-500 hover:text-primary hover:bg-primary/10 rounded-full flex-shrink-0 touch-manipulation transition-colors ${
            isMobile ? 'h-9 w-9 p-0' : 'h-10 w-10 p-0'
          }`}
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
          type="button"
        >
          <Image className="h-5 w-5" />
        </Button>
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/webp"
          onChange={handleImageSelect}
          className="hidden"
        />
      </div>
    </>
  );
};

export default ImageUpload;
