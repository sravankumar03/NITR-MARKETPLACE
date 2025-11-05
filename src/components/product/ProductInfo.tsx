
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, Calendar, Package } from 'lucide-react';
import { ProductDetails } from '@/utils/productUtils';

interface ProductInfoProps {
  product: ProductDetails;
}

const ProductInfo = ({ product }: ProductInfoProps) => {
  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <h3 className="text-lg font-semibold text-slate-900">Details</h3>
        
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <MapPin className="h-4 w-4" />
          <span>Pickup: {product.pickup_location || 'Location not specified'}</span>
        </div>
        
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Calendar className="h-4 w-4" />
          <span>Listed: {new Date(product.created_at).toLocaleDateString()}</span>
        </div>
        
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Package className="h-4 w-4" />
          <span>Views: {product.views_count || 0}</span>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProductInfo;
