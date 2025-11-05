
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import ImageGallery from '@/components/product/ImageGallery';
import ProductDetails from '@/components/product/ProductDetails';
import ProductInfo from '@/components/product/ProductInfo';
import SellerInfo from '@/components/product/SellerInfo';
import SoldBadge from '@/components/ui/sold-badge';
import { ProductDetails as ProductDetailsType } from '@/utils/productUtils';

interface ProductLayoutProps {
  product: ProductDetailsType;
  user: any;
  isInWatchlist: boolean;
  onToggleWatchlist: () => void;
  sellerRevealed: boolean;
}

const ProductLayout = ({ 
  product, 
  user, 
  isInWatchlist, 
  onToggleWatchlist, 
  sellerRevealed 
}: ProductLayoutProps) => {
  const isSold = !!product.sold_at;

  return (
    <div className="animate-slide-up max-w-6xl mx-auto p-4 relative">
      {isSold && <SoldBadge className="fixed top-20 right-4 z-50" />}
      
      <div className="mb-6">
        <Button variant="ghost" asChild className="mb-4">
          <Link to="/explore">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Browse
          </Link>
        </Button>
      </div>

      <div className="grid lg:grid-cols-2 gap-8 mb-8">
        <div className="relative">
          {isSold && <SoldBadge />}
          <ImageGallery 
            imageUrl={product.image_url} 
            images={product.images} 
            title={product.title} 
          />
        </div>

        <div className="space-y-6">
          <ProductDetails 
            product={product}
            isInWatchlist={isInWatchlist}
            onToggleWatchlist={onToggleWatchlist}
            sellerRevealed={sellerRevealed}
          />
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <ProductInfo product={product} />
        </div>
        <div>
          <SellerInfo 
            product={product} 
            user={user}
            sellerRevealed={sellerRevealed}
          />
        </div>
      </div>
    </div>
  );
};

export default ProductLayout;
