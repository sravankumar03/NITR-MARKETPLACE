
-- Create buyer_interests table for managing buyer interest in products
CREATE TABLE public.buyer_interests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  buyer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  seller_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  -- Ensure one interest per buyer per product
  UNIQUE(product_id, buyer_id)
);

-- Enable Row Level Security
ALTER TABLE public.buyer_interests ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Buyers can view their own interests
CREATE POLICY "Buyers can view their own interests" 
  ON public.buyer_interests 
  FOR SELECT 
  USING (auth.uid() = buyer_id);

-- Sellers can view interests in their products
CREATE POLICY "Sellers can view interests in their products" 
  ON public.buyer_interests 
  FOR SELECT 
  USING (auth.uid() = seller_id);

-- Buyers can create interests
CREATE POLICY "Buyers can create interests" 
  ON public.buyer_interests 
  FOR INSERT 
  WITH CHECK (auth.uid() = buyer_id);

-- Sellers can update interest status
CREATE POLICY "Sellers can update interest status" 
  ON public.buyer_interests 
  FOR UPDATE 
  USING (auth.uid() = seller_id);

-- Create index for better performance
CREATE INDEX idx_buyer_interests_product_buyer ON public.buyer_interests(product_id, buyer_id);
CREATE INDEX idx_buyer_interests_seller ON public.buyer_interests(seller_id);
