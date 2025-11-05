
import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { User, Shield, MessageCircle } from 'lucide-react';
import { ProductDetails } from '@/utils/productUtils';
import ChatButton from '@/components/ChatButton';
import InterestButton from '@/components/product/InterestButton';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface SellerInfoProps {
  product: ProductDetails;
  user: any;
  sellerRevealed?: boolean;
}

interface BuyerInterest {
  id: string;
  status: string;
}

const SellerInfo = ({ product, user, sellerRevealed = false }: SellerInfoProps) => {
  const [buyerInterest, setBuyerInterest] = useState<BuyerInterest | null>(null);

  useEffect(() => {
    if (user && user.id !== product.seller_id) {
      checkBuyerInterest();
    }
  }, [user, product.id]);

  const checkBuyerInterest = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('buyer_interests')
        .select('id, status')
        .eq('product_id', product.id)
        .eq('buyer_id', user.id)
        .maybeSingle();

      if (error) throw error;
      
      if (data) {
        setBuyerInterest(data);
      }
    } catch (error) {
      console.error('Error checking buyer interest:', error);
    }
  };

  const displaySellerName = () => {
    if (sellerRevealed && product.profiles?.full_name) {
      return product.profiles.full_name;
    }
    return 'Authorized User';
  };

  const canChat = () => {
    return user && 
           user.id !== product.seller_id && 
           product.status === 'available' && 
           buyerInterest?.status === 'accepted';
  };

  const showChatButton = () => {
    return user && user.id !== product.seller_id && product.status === 'available';
  };

  if (!user) {
    return (
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-6 text-center">
          <Shield className="h-12 w-12 text-primary mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Login Required</h3>
          <p className="text-slate-600 mb-4">
            Please login to express interest and chat with the seller.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Contact Seller</h3>
        
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
            {product.profiles?.avatar_url ? (
              <img 
                src={product.profiles.avatar_url} 
                alt={displaySellerName()}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <User className="h-6 w-6 text-primary" />
            )}
          </div>
          
          <div>
            <p className="font-medium text-slate-900 flex items-center gap-2">
              {displaySellerName()}
              {!sellerRevealed && (
                <Shield className="h-4 w-4 text-slate-400" />
              )}
            </p>
            {product.profiles?.hostel && (
              <p className="text-sm text-slate-600">{product.profiles.hostel}</p>
            )}
          </div>
        </div>

        {product.contact_preference && (
          <p className="text-sm text-slate-600 mb-4">
            Preferred contact: {product.contact_preference}
          </p>
        )}

        <div className="space-y-3">
          {/* Primary Chat Button - Always visible for non-sellers */}
          {showChatButton() && (
            <ChatButton
              productId={product.id}
              sellerId={product.seller_id}
              productTitle={product.title}
              className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3 rounded-lg transition-all duration-200 hover:shadow-md flex items-center justify-center gap-2"
            />
          )}

          {/* Show interest button if not the seller and haven't expressed interest yet */}
          {user.id !== product.seller_id && !buyerInterest && (
            <InterestButton
              productId={product.id}
              sellerId={product.seller_id}
              productTitle={product.title}
              className="w-full"
            />
          )}

          {/* Show interest status if interest has been expressed */}
          {buyerInterest && (
            <div className="text-center p-3 bg-slate-50 rounded-lg">
              <p className="text-sm text-slate-600">
                Interest status: <span className="font-medium capitalize">{buyerInterest.status}</span>
              </p>
              {buyerInterest.status === 'pending' && (
                <p className="text-xs text-slate-500 mt-1">
                  Waiting for seller's response...
                </p>
              )}
              {buyerInterest.status === 'accepted' && (
                <p className="text-xs text-green-600 mt-1">
                  You can now chat with the seller!
                </p>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default SellerInfo;
