
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Heart, Clock, Check, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface InterestButtonProps {
  productId: string;
  sellerId: string;
  productTitle: string;
  className?: string;
}

interface BuyerInterest {
  id: string;
  status: string;
  created_at: string;
}

const InterestButton = ({ productId, sellerId, productTitle, className }: InterestButtonProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [interest, setInterest] = useState<BuyerInterest | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user && user.id !== sellerId) {
      checkExistingInterest();
    }
  }, [user, productId, sellerId]);

  const checkExistingInterest = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('buyer_interests')
        .select('id, status, created_at')
        .eq('product_id', productId)
        .eq('buyer_id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Error checking interest:', error);
        return;
      }
      
      if (data) {
        setInterest(data);
      }
    } catch (error) {
      console.error('Error checking interest:', error);
    }
  };

  const handleInterestClick = async () => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please login to express interest in products.",
        variant: "destructive",
      });
      return;
    }

    if (user.id === sellerId) {
      toast({
        title: "Cannot express interest",
        description: "You cannot express interest in your own product.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      // Create buyer interest
      const { data: interestData, error: interestError } = await supabase
        .from('buyer_interests')
        .insert({
          product_id: productId,
          buyer_id: user.id,
          seller_id: sellerId,
          message: `Interested in: ${productTitle}`
        })
        .select('id, status, created_at')
        .single();

      if (interestError) {
        console.error('Interest creation error:', interestError);
        throw interestError;
      }

      if (interestData) {
        setInterest(interestData);
        
        // Get product details for the notification
        const { data: productData } = await supabase
          .from('products')
          .select('title, image_url')
          .eq('id', productId)
          .single();

        // Get buyer profile for the notification
        const { data: buyerProfile } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', user.id)
          .single();

        // Create enhanced notification for seller
        const { error: notificationError } = await supabase
          .from('notifications')
          .insert({
            user_id: sellerId,
            type: 'interest',
            title: '🔔 Someone is interested in your product!',
            message: `${buyerProfile?.full_name || 'A buyer'} expressed interest in "${productData?.title || productTitle}". Click to chat with them now.`,
            is_read: false,
            metadata: {
              product_id: productId,
              buyer_id: user.id,
              product_title: productData?.title || productTitle,
              product_image: productData?.image_url,
              buyer_name: buyerProfile?.full_name || 'Anonymous Buyer'
            }
          });

        if (notificationError) {
          console.error('Error creating notification:', notificationError);
          // Don't throw here - the interest was created successfully
        }

        toast({
          title: "Interest Expressed!",
          description: "The seller has been notified of your interest. They'll respond soon.",
        });
      }
    } catch (error) {
      console.error('Error expressing interest:', error);
      toast({
        title: "Error",
        description: "Failed to express interest. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Don't show button if user is the seller
  if (user && user.id === sellerId) {
    return null;
  }

  // Don't show if user is not logged in
  if (!user) {
    return null;
  }

  const getButtonContent = () => {
    if (!interest) {
      return (
        <>
          <Heart className="h-4 w-4 mr-2" />
          Express Interest
        </>
      );
    }

    switch (interest.status) {
      case 'pending':
        return (
          <>
            <Clock className="h-4 w-4 mr-2" />
            Interest Sent
          </>
        );
      case 'accepted':
        return (
          <>
            <Check className="h-4 w-4 mr-2" />
            Interest Accepted
          </>
        );
      case 'declined':
        return (
          <>
            <X className="h-4 w-4 mr-2" />
            Interest Declined
          </>
        );
      default:
        return (
          <>
            <Heart className="h-4 w-4 mr-2" />
            Express Interest
          </>
        );
    }
  };

  const getButtonVariant = () => {
    if (!interest) return 'default';
    
    switch (interest.status) {
      case 'pending':
        return 'secondary';
      case 'accepted':
        return 'default';
      case 'declined':
        return 'outline';
      default:
        return 'default';
    }
  };

  return (
    <Button
      onClick={handleInterestClick}
      disabled={isLoading || !!interest}
      variant={getButtonVariant() as any}
      className={className}
    >
      {getButtonContent()}
    </Button>
  );
};

export default InterestButton;
