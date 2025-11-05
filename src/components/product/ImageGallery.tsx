
import React, { useState } from 'react';
import { Package, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ImageGalleryProps {
  imageUrl?: string | null;
  images?: string[] | null;
  title: string;
}

const ImageGallery = ({ imageUrl, images, title }: ImageGalleryProps) => {
  // Prioritize images array, then fall back to imageUrl
  const allImages = images && images.length > 0 ? images : imageUrl ? [imageUrl] : [];
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextImage = () => {
    setCurrentIndex((prev) => (prev + 1) % allImages.length);
  };

  const prevImage = () => {
    setCurrentIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  if (allImages.length === 0) {
    return (
      <div className="aspect-square bg-slate-100 rounded-2xl flex items-center justify-center">
        <Package className="h-24 w-24 text-slate-400" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Main Image Display */}
      <div className="relative aspect-square bg-slate-100 rounded-2xl overflow-hidden group">
        <img 
          src={allImages[currentIndex]} 
          alt={`${title} ${currentIndex + 1}`}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          onError={(e) => {
            console.error('Image failed to load:', allImages[currentIndex]);
            e.currentTarget.style.display = 'none';
          }}
        />
        
        {/* Navigation Arrows - only show if multiple images */}
        {allImages.length > 1 && (
          <>
            <Button
              variant="outline"
              size="icon"
              onClick={prevImage}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={nextImage}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            
            {/* Image Counter */}
            <div className="absolute bottom-4 right-4 bg-black/60 text-white px-3 py-1 rounded-full text-sm">
              {currentIndex + 1} / {allImages.length}
            </div>
          </>
        )}
      </div>
      
      {/* Thumbnail Strip - only show if multiple images */}
      {allImages.length > 1 && (
        <div className="grid grid-cols-4 gap-2">
          {allImages.slice(0, 4).map((image, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`aspect-square rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                index === currentIndex 
                  ? 'border-primary ring-2 ring-primary/20' 
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <img 
                src={image} 
                alt={`${title} thumbnail ${index + 1}`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  console.error('Thumbnail failed to load:', image);
                  e.currentTarget.style.display = 'none';
                }}
              />
            </button>
          ))}
          {allImages.length > 4 && (
            <div className="aspect-square rounded-lg bg-slate-100 border-2 border-slate-200 flex items-center justify-center text-slate-500 text-sm font-medium">
              +{allImages.length - 4}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ImageGallery;
