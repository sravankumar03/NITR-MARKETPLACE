
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ExternalLink, Package } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ListingCardProps {
  product: {
    id: string;
    title: string;
    image_url?: string;
    price: number;
  };
  productId: string;
}

const ListingCard = ({ product, productId }: ListingCardProps) => {
  const navigate = useNavigate();

  return (
    <Card className="mx-4 my-2 border-primary/20 bg-primary/5">
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center overflow-hidden shrink-0">
            {product.image_url ? (
              <img 
                src={product.image_url} 
                alt={product.title} 
                className="w-full h-full object-cover" 
              />
            ) : (
              <Package className="h-6 w-6 text-slate-400" />
            )}
          </div>
          
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-slate-900 truncate">
              {product.title}
            </h3>
            <p className="text-lg font-semibold text-primary">
              ₹{product.price.toLocaleString()}
            </p>
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/product/${productId}`)}
            className="gap-2 shrink-0"
          >
            <ExternalLink className="h-4 w-4" />
            View
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ListingCard;
