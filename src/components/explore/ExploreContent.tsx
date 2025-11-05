
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Package } from 'lucide-react';
import ProductGrid from './ProductGrid';

interface Product {
  id: string;
  title: string;
  price: number;
  image_url?: string;
  pickup_location?: string;
  created_at: string;
  profiles?: {
    full_name: string;
    hostel?: string;
  };
  categories?: {
    name: string;
  };
}

interface ExploreContentProps {
  isLoading: boolean;
  products: Product[];
  viewMode: 'grid' | 'list';
  watchlist: string[];
  onToggleWatchlist: (productId: string) => void;
  user: any;
  onClearAllFilters: () => void;
}

const ExploreContent: React.FC<ExploreContentProps> = ({
  isLoading,
  products,
  viewMode,
  watchlist,
  onToggleWatchlist,
  user,
  onClearAllFilters
}) => {
  if (isLoading) {
    return (
      <div className={viewMode === 'grid' 
        ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6" 
        : "space-y-4"
      }>
        {[...Array(viewMode === 'grid' ? 10 : 8)].map((_, index) => (
          <Card key={index} className="animate-pulse">
            <CardContent className="p-4">
              {viewMode === 'grid' ? (
                <>
                  <div className="bg-slate-200 aspect-[4/3] rounded-lg mb-4"></div>
                  <div className="space-y-2">
                    <div className="bg-slate-200 h-4 rounded"></div>
                    <div className="bg-slate-200 h-4 rounded w-3/4"></div>
                    <div className="bg-slate-200 h-4 rounded w-1/2"></div>
                  </div>
                </>
              ) : (
                <div className="flex gap-4">
                  <div className="w-24 h-24 bg-slate-200 rounded-lg"></div>
                  <div className="flex-1 space-y-2">
                    <div className="bg-slate-200 h-4 rounded"></div>
                    <div className="bg-slate-200 h-4 rounded w-3/4"></div>
                    <div className="bg-slate-200 h-4 rounded w-1/2"></div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="bg-slate-100 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
          <Package className="h-12 w-12 text-slate-400" />
        </div>
        <h3 className="text-xl font-semibold text-slate-900 mb-2">No products found</h3>
        <p className="text-slate-600 mb-6 max-w-md mx-auto">
          Try adjusting your search terms or filters to find what you're looking for.
        </p>
        <Button onClick={onClearAllFilters}>
          Clear All Filters
        </Button>
      </div>
    );
  }

  return (
    <ProductGrid
      products={products}
      viewMode={viewMode}
      watchlist={watchlist}
      onToggleWatchlist={onToggleWatchlist}
      user={user}
    />
  );
};

export default ExploreContent;
