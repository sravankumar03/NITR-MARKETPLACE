
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Package, Heart, MapPin, Clock } from 'lucide-react';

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

interface ProductGridProps {
  products: Product[];
  viewMode: 'grid' | 'list';
  watchlist: string[];
  onToggleWatchlist: (productId: string) => void;
  user: any;
}

const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  viewMode,
  watchlist,
  onToggleWatchlist,
  user
}) => {
  const navigate = useNavigate();

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const ProductCard = ({ product }: { product: Product }) => (
    <Card 
      className="group cursor-pointer hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border-0 bg-white/80 backdrop-blur-sm overflow-hidden"
      onClick={() => navigate(`/product/${product.id}`)}
    >
      <div className="relative">
        <div className="aspect-[4/3] bg-gradient-to-br from-slate-100 to-slate-50 flex items-center justify-center overflow-hidden">
          {product.image_url ? (
            <img 
              src={product.image_url} 
              alt={product.title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
          ) : (
            <Package className="h-16 w-16 text-slate-300 group-hover:scale-110 transition-transform duration-300" />
          )}
        </div>
        
        {user && (
          <Button
            variant="ghost"
            size="sm"
            className="absolute top-3 right-3 h-9 w-9 p-0 bg-white/90 hover:bg-white shadow-lg border border-white/50 opacity-0 group-hover:opacity-100 transition-all duration-200"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWatchlist(product.id);
            }}
          >
            <Heart 
              className={`h-4 w-4 ${
                watchlist.includes(product.id) 
                  ? 'fill-red-500 text-red-500' 
                  : 'text-slate-600'
              }`} 
            />
          </Button>
        )}

        {product.categories?.name && (
          <Badge 
            variant="secondary" 
            className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm border border-white/50 text-slate-700 font-medium"
          >
            {product.categories.name}
          </Badge>
        )}
      </div>

      <CardContent className="p-5">
        <div className="space-y-3">
          <div>
            <h3 className="font-bold text-slate-900 text-lg line-clamp-2 leading-tight group-hover:text-primary transition-colors">
              {product.title}
            </h3>
            <div className="flex items-center justify-between mt-2">
              <p className="text-2xl font-bold text-primary">
                ₹{product.price.toLocaleString()}
              </p>
              <div className="flex items-center text-sm text-slate-500">
                <Clock className="h-3 w-3 mr-1" />
                {formatTimeAgo(product.created_at)}
              </div>
            </div>
          </div>
          
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center text-slate-600">
              <MapPin className="h-3 w-3 mr-1 flex-shrink-0" />
              <span className="truncate">{product.pickup_location || 'Campus'}</span>
            </div>
            <span className="text-slate-500 font-medium">
              by {product.profiles?.full_name?.split(' ')[0] || 'Student'}
            </span>
          </div>

          {product.profiles?.hostel && (
            <Badge variant="outline" className="w-fit text-xs">
              {product.profiles.hostel}
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );

  const ProductListItem = ({ product }: { product: Product }) => (
    <Card 
      className="group cursor-pointer hover:shadow-lg transition-all duration-200 hover:bg-slate-50/50 border-slate-200/50"
      onClick={() => navigate(`/product/${product.id}`)}
    >
      <CardContent className="p-4">
        <div className="flex gap-4">
          <div className="w-24 h-24 bg-gradient-to-br from-slate-100 to-slate-50 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
            {product.image_url ? (
              <img 
                src={product.image_url} 
                alt={product.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <Package className="h-8 w-8 text-slate-300" />
            )}
          </div>
          
          <div className="flex-1 space-y-2">
            <div className="flex items-start justify-between">
              <h3 className="font-semibold text-slate-900 line-clamp-1 group-hover:text-primary transition-colors">
                {product.title}
              </h3>
              {user && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleWatchlist(product.id);
                  }}
                >
                  <Heart 
                    className={`h-4 w-4 ${
                      watchlist.includes(product.id) 
                        ? 'fill-red-500 text-red-500' 
                        : 'text-slate-400'
                    }`} 
                  />
                </Button>
              )}
            </div>
            
            <div className="flex items-center justify-between">
              <p className="text-xl font-bold text-primary">
                ₹{product.price.toLocaleString()}
              </p>
              <div className="flex items-center gap-4 text-sm text-slate-500">
                <span>{product.categories?.name}</span>
                <span>{formatTimeAgo(product.created_at)}</span>
              </div>
            </div>
            
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center text-slate-600">
                <MapPin className="h-3 w-3 mr-1" />
                <span>{product.pickup_location || 'Campus'}</span>
              </div>
              <span className="text-slate-500">
                by {product.profiles?.full_name?.split(' ')[0] || 'Student'}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className={
      viewMode === 'grid' 
        ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6" 
        : "space-y-4"
    }>
      {products.map((product) => 
        viewMode === 'grid' ? (
          <ProductCard key={product.id} product={product} />
        ) : (
          <ProductListItem key={product.id} product={product} />
        )
      )}
    </div>
  );
};

export default ProductGrid;
