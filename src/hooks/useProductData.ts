
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { transformProductData, type ProductDetails } from '@/utils/productUtils';

export const useProductData = (id: string | undefined, user: any) => {
  const { toast } = useToast();
  const [product, setProduct] = useState<ProductDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [sellerRevealed, setSellerRevealed] = useState(false);

  useEffect(() => {
    if (id) {
      fetchProduct();
      if (user) {
        checkWatchlistStatus();
        checkSellerRevealedStatus();
      }
    }
  }, [id, user]);

  const fetchProduct = async () => {
    if (!id) return;

    try {
      // First check if product exists
      const { data: productExists, error: existsError } = await supabase
        .from('products')
        .select('id')
        .eq('id', id)
        .maybeSingle();

      if (existsError) {
        console.error('Error checking product existence:', existsError);
        throw existsError;
      }

      if (!productExists) {
        console.error('Product not found:', id);
        toast({
          title: "Product not available",
          description: "This product is no longer available or has been removed.",
          variant: "destructive",
        });
        setProduct(null);
        setIsLoading(false);
        return;
      }

      // Fetch the product with category
      const { data: productData, error: productError } = await supabase
        .from('products')
        .select(`
          *,
          categories (
            name
          )
        `)
        .eq('id', id)
        .single();

      if (productError) {
        console.error('Error fetching product data:', productError);
        if (productError.code === 'PGRST116') {
          toast({
            title: "Product not found",
            description: "This product is no longer available.",
            variant: "destructive",
          });
          setProduct(null);
          setIsLoading(false);
          return;
        }
        throw productError;
      }

      // Then fetch the seller profile separately
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('full_name, hostel, avatar_url')
        .eq('id', productData.seller_id)
        .maybeSingle();

      // Don't throw error if profile not found, just use null
      if (profileError) {
        console.error('Error fetching seller profile:', profileError);
      }
      
      const productWithProfile = {
        ...productData,
        profiles: profileError ? null : profileData
      };
      
      const transformedProduct = transformProductData(productWithProfile);
      setProduct(transformedProduct);

      // Increment view count only if product exists and was successfully fetched
      await supabase
        .from('products')
        .update({ views_count: (productData.views_count || 0) + 1 })
        .eq('id', id);
    } catch (error) {
      console.error('Error fetching product:', error);
      
      // Handle specific error types
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const isNotFoundError = errorMessage.includes('404') || 
                             errorMessage.includes('NOT_FOUND') || 
                             errorMessage.includes('not found');
      
      if (isNotFoundError) {
        toast({
          title: "Product not found",
          description: "This product is no longer available.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to load product details. Please try again.",
          variant: "destructive",
        });
      }
      setProduct(null);
    } finally {
      setIsLoading(false);
    }
  };

  const checkWatchlistStatus = async () => {
    if (!user || !id) return;

    try {
      const { data, error } = await supabase
        .from('watchlist')
        .select('id')
        .eq('user_id', user.id)
        .eq('product_id', id)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        console.error('Error checking watchlist status:', error);
        throw error;
      }
      setIsInWatchlist(!!data);
    } catch (error) {
      console.error('Error checking watchlist status:', error);
    }
  };

  const checkSellerRevealedStatus = async () => {
    if (!user || !id) return;

    try {
      const { data, error } = await supabase
        .from('buyer_interests')
        .select('status')
        .eq('product_id', id)
        .eq('buyer_id', user.id)
        .eq('status', 'accepted')
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        console.error('Error checking seller revealed status:', error);
        throw error;
      }
      setSellerRevealed(!!data);
    } catch (error) {
      console.error('Error checking seller revealed status:', error);
    }
  };

  const toggleWatchlist = async () => {
    if (!user || !product) {
      toast({
        title: "Login Required",
        description: "Please login to add items to your watchlist.",
        variant: "destructive",
      });
      return;
    }

    try {
      if (isInWatchlist) {
        const { error } = await supabase
          .from('watchlist')
          .delete()
          .eq('user_id', user.id)
          .eq('product_id', product.id);

        if (error) {
          console.error('Error removing from watchlist:', error);
          throw error;
        }
        setIsInWatchlist(false);
        
        toast({
          title: "Removed from Watchlist",
          description: "Item removed from your watchlist.",
        });
      } else {
        const { error } = await supabase
          .from('watchlist')
          .insert({
            user_id: user.id,
            product_id: product.id
          });

        if (error) {
          console.error('Error adding to watchlist:', error);
          throw error;
        }
        setIsInWatchlist(true);
        
        toast({
          title: "Added to Watchlist",
          description: "Item added to your watchlist.",
        });
      }
    } catch (error) {
      console.error('Error updating watchlist:', error);
      
      // Handle specific errors
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const isNotFoundError = errorMessage.includes('404') || 
                             errorMessage.includes('NOT_FOUND') || 
                             errorMessage.includes('not found');
      
      if (isNotFoundError) {
        toast({
          title: "Product not available",
          description: "This product is no longer available.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to update watchlist. Please try again.",
          variant: "destructive",
        });
      }
    }
  };

  return {
    product,
    isLoading,
    isInWatchlist,
    sellerRevealed,
    toggleWatchlist
  };
};
