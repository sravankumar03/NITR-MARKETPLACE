import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, Tag } from 'lucide-react';
import { ProductDetails as ProductDetailsType } from '@/utils/productUtils';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
interface ProductDetailsProps {
  product: ProductDetailsType;
  isInWatchlist: boolean;
  onToggleWatchlist: () => void;
  sellerRevealed?: boolean;
}
const ProductDetails = ({
  product,
  isInWatchlist,
  onToggleWatchlist,
  sellerRevealed = false
}: ProductDetailsProps) => {
  const {
    user
  } = useAuth();
  const {
    toast
  } = useToast();
  const [isMarkingAsSold, setIsMarkingAsSold] = useState(false);
  const [isSold, setIsSold] = useState(!!product.sold_at);
  const isOwner = user?.id === product.seller_id;
  const canMarkAsSold = isOwner && !isSold;
  const handleMarkAsSold = async () => {
    if (!user || !canMarkAsSold) return;
    setIsMarkingAsSold(true);
    try {
      const {
        error
      } = await supabase.from('products').update({
        sold_at: new Date().toISOString(),
        status: 'sold'
      }).eq('id', product.id);
      if (error) throw error;
      setIsSold(true);
      toast({
        title: "Product Marked as Sold",
        description: "This product will remain visible for 24 hours with SOLD status, then be hidden from browse."
      });
    } catch (error) {
      console.error('Error marking product as sold:', error);
      toast({
        title: "Error",
        description: "Failed to mark product as sold. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsMarkingAsSold(false);
    }
  };
  return <div>
      <div className="flex items-start justify-between mb-2">
        <h1 className="text-3xl font-bold text-slate-900">{product.title}</h1>
        <div className="flex items-center gap-2 ml-4">
          {canMarkAsSold && <Button variant="outline" size="sm" onClick={handleMarkAsSold} disabled={isMarkingAsSold} className="bg-green-50 hover:bg-green-100 border-green-200 text-green-700">
              <Tag className="h-4 w-4 mr-1" />
              {isMarkingAsSold ? 'Marking...' : 'Mark as Sold'}
            </Button>}
          <Button variant="outline" size="sm" onClick={onToggleWatchlist}>
            <Heart className={`h-4 w-4 ${isInWatchlist ? 'fill-red-500 text-red-500' : ''}`} />
          </Button>
        </div>
      </div>
      
      <div className="flex items-center gap-2 mb-4">
        <Badge variant="secondary">{product.categories?.name}</Badge>
        <Badge variant={product.status === 'available' ? 'default' : product.status === 'sold' ? 'destructive' : 'secondary'}>
          {product.status === 'sold' ? 'SOLD' : product.status}
        </Badge>
        <Badge variant="outline">{product.condition}</Badge>
        {isSold}
      </div>

      <p className="text-4xl font-bold text-primary mb-4">
        ₹{product.price.toLocaleString()}
        {product.is_negotiable && !isSold && <span className="text-sm font-normal text-slate-600 ml-2">
            (Negotiable)
          </span>}
      </p>

      <div className="mb-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-2">Description</h3>
        <div className="max-h-40 overflow-y-auto">
          <p className="text-slate-700 whitespace-pre-wrap">{product.description}</p>
        </div>
      </div>

      {/* Seller Information */}
      <div className="bg-slate-50 rounded-xl p-4 mb-4">
        <h3 className="text-lg font-semibold text-slate-900 mb-2">Seller Information</h3>
        <div className="space-y-2">
          <p className="text-slate-700">
            <span className="font-medium">Seller:</span>{' '}
            {sellerRevealed && product.profiles?.full_name ? product.profiles.full_name : 'Authorized User'}
          </p>
          {product.profiles?.hostel && <p className="text-slate-700">
              <span className="font-medium">Posted from:</span>{' '}
              <Badge variant="outline">{product.profiles.hostel}</Badge>
            </p>}
          {product.pickup_location && <p className="text-slate-700">
              <span className="font-medium">Pickup location:</span> {product.pickup_location}
            </p>}
        </div>
      </div>

      {isSold && <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
          <h3 className="text-lg font-semibold text-red-800 mb-2">Product Status</h3>
          <p className="text-red-700">
            This product has been marked as sold. It will remain visible for 24 hours before being hidden from browse.
          </p>
        </div>}
    </div>;
};
export default ProductDetails;