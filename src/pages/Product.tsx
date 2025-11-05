
import React from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useProductData } from '@/hooks/useProductData';
import ProductLoadingState from '@/components/product/ProductLoadingState';
import ProductNotFound from '@/components/product/ProductNotFound';
import ProductLayout from '@/components/product/ProductLayout';

const Product = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { 
    product, 
    isLoading, 
    isInWatchlist, 
    sellerRevealed, 
    toggleWatchlist 
  } = useProductData(id, user);

  if (isLoading) {
    return <ProductLoadingState />;
  }

  if (!product) {
    return <ProductNotFound />;
  }

  return (
    <ProductLayout
      product={product}
      user={user}
      isInWatchlist={isInWatchlist}
      onToggleWatchlist={toggleWatchlist}
      sellerRevealed={sellerRevealed}
    />
  );
};

export default Product;
