
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download, ZoomIn } from 'lucide-react';

interface ImageMessageProps {
  imageUrl: string;
  isMyMessage: boolean;
  timestamp: string;
}

const ImageMessage = ({ imageUrl, isMyMessage, timestamp }: ImageMessageProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const handleImageLoad = () => {
    setIsLoading(false);
  };

  const handleImageError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  const handleDownload = async () => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `image-${timestamp}.jpg`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading image:', error);
    }
  };

  if (hasError) {
    return (
      <div className="bg-slate-100 border border-slate-200 rounded-lg p-4 max-w-xs">
        <p className="text-sm text-slate-600">Failed to load image</p>
      </div>
    );
  }

  return (
    <div className="relative group">
      <Dialog>
        <DialogTrigger asChild>
          <div className="relative cursor-pointer">
            {isLoading && (
              <div className="bg-slate-200 animate-pulse rounded-lg w-48 h-32 flex items-center justify-center">
                <div className="text-slate-400 text-sm">Loading...</div>
              </div>
            )}
            <img
              src={imageUrl}
              alt="Chat image"
              className={`rounded-lg max-w-xs max-h-48 object-cover shadow-md hover:shadow-lg transition-shadow ${
                isLoading ? 'hidden' : 'block'
              }`}
              onLoad={handleImageLoad}
              onError={handleImageError}
            />
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 rounded-lg flex items-center justify-center">
              <ZoomIn className="h-6 w-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>
        </DialogTrigger>
        <DialogContent className="max-w-4xl max-h-[80vh] p-0">
          <div className="relative">
            <img
              src={imageUrl}
              alt="Chat image"
              className="w-full h-auto max-h-[80vh] object-contain"
            />
            <div className="absolute top-4 right-4">
              <Button
                variant="secondary"
                size="sm"
                onClick={handleDownload}
                className="bg-black/70 hover:bg-black text-white"
              >
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ImageMessage;
