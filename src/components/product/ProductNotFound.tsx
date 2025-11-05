
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Package } from 'lucide-react';

const ProductNotFound = () => {
  return (
    <div className="animate-slide-up max-w-6xl mx-auto p-4">
      <div className="text-center py-12">
        <Package className="mx-auto h-12 w-12 text-slate-400 mb-4" />
        <h3 className="text-lg font-medium text-slate-900 mb-2">Product not found</h3>
        <p className="text-slate-600 mb-4">
          The product you're looking for doesn't exist or has been removed.
        </p>
        <Button asChild>
          <Link to="/explore">Browse Products</Link>
        </Button>
      </div>
    </div>
  );
};

export default ProductNotFound;
