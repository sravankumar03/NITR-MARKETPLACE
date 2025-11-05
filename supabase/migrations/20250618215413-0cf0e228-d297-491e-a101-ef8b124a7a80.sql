
-- Phase 1: Critical RLS Policy Fixes (Fixed version)

-- Clean up existing policies for buyer_interests
DROP POLICY IF EXISTS "Buyers can view their own interests" ON public.buyer_interests;
DROP POLICY IF EXISTS "Sellers can view interests in their products" ON public.buyer_interests;
DROP POLICY IF EXISTS "Buyers can create interests" ON public.buyer_interests;
DROP POLICY IF EXISTS "Sellers can update interest status" ON public.buyer_interests;

-- Clean up existing policies for conversations
DROP POLICY IF EXISTS "Users can view their conversations" ON public.conversations;
DROP POLICY IF EXISTS "Users can create conversations as buyer or seller" ON public.conversations;

-- Clean up existing policies for watchlist
DROP POLICY IF EXISTS "Users can view their own watchlist" ON public.watchlist;
DROP POLICY IF EXISTS "Users can create their own watchlist items" ON public.watchlist;
DROP POLICY IF EXISTS "Users can delete their own watchlist items" ON public.watchlist;

-- Clean up existing policies for favorites
DROP POLICY IF EXISTS "Users can view their own favorites" ON public.favorites;
DROP POLICY IF EXISTS "Users can create their own favorites" ON public.favorites;
DROP POLICY IF EXISTS "Users can delete their own favorites" ON public.favorites;

-- Clean up existing policies for profiles
DROP POLICY IF EXISTS "Users can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

-- Clean up existing policies for products
DROP POLICY IF EXISTS "Anyone can view available products" ON public.products;
DROP POLICY IF EXISTS "Users can insert own products" ON public.products;
DROP POLICY IF EXISTS "Users can update own products" ON public.products;
DROP POLICY IF EXISTS "Users can delete own products" ON public.products;
DROP POLICY IF EXISTS "Users can create their own products" ON public.products;
DROP POLICY IF EXISTS "Users can update their own products" ON public.products;
DROP POLICY IF EXISTS "Users can delete their own products" ON public.products;

-- Now create the new secure policies
-- RLS policies for buyer_interests
CREATE POLICY "Buyers can view their own interests" 
  ON public.buyer_interests 
  FOR SELECT 
  USING (auth.uid() = buyer_id);

CREATE POLICY "Sellers can view interests in their products" 
  ON public.buyer_interests 
  FOR SELECT 
  USING (auth.uid() = seller_id);

CREATE POLICY "Buyers can create interests" 
  ON public.buyer_interests 
  FOR INSERT 
  WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "Sellers can update interest status" 
  ON public.buyer_interests 
  FOR UPDATE 
  USING (auth.uid() = seller_id)
  WITH CHECK (auth.uid() = seller_id);

-- RLS policies for conversations
CREATE POLICY "Users can view their conversations" 
  ON public.conversations 
  FOR SELECT 
  USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

CREATE POLICY "Users can create conversations as buyer or seller" 
  ON public.conversations 
  FOR INSERT 
  WITH CHECK (auth.uid() = buyer_id OR auth.uid() = seller_id);

-- RLS policies for watchlist
CREATE POLICY "Users can view their own watchlist" 
  ON public.watchlist 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own watchlist items" 
  ON public.watchlist 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own watchlist items" 
  ON public.watchlist 
  FOR DELETE 
  USING (auth.uid() = user_id);

-- RLS policies for favorites
CREATE POLICY "Users can view their own favorites" 
  ON public.favorites 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own favorites" 
  ON public.favorites 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own favorites" 
  ON public.favorites 
  FOR DELETE 
  USING (auth.uid() = user_id);

-- RLS policies for profiles
CREATE POLICY "Users can view all profiles" 
  ON public.profiles 
  FOR SELECT 
  USING (true);

CREATE POLICY "Users can update their own profile" 
  ON public.profiles 
  FOR UPDATE 
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile" 
  ON public.profiles 
  FOR INSERT 
  WITH CHECK (auth.uid() = id);

-- RLS policies for products
CREATE POLICY "Anyone can view available products" 
  ON public.products 
  FOR SELECT 
  USING (true);

CREATE POLICY "Users can create their own products" 
  ON public.products 
  FOR INSERT 
  WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Users can update their own products" 
  ON public.products 
  FOR UPDATE 
  USING (auth.uid() = seller_id)
  WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Users can delete their own products" 
  ON public.products 
  FOR DELETE 
  USING (auth.uid() = seller_id);

-- Create function to validate strong passwords (if not exists)
CREATE OR REPLACE FUNCTION public.validate_password(password text)
RETURNS boolean AS $$
BEGIN
  IF length(password) < 8 THEN
    RETURN false;
  END IF;
  
  IF password !~ '[A-Z]' THEN
    RETURN false;
  END IF;
  
  IF password !~ '[a-z]' THEN
    RETURN false;
  END IF;
  
  IF password !~ '[0-9]' THEN
    RETURN false;
  END IF;
  
  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create rate limiting infrastructure (if not exists)
CREATE TABLE IF NOT EXISTS public.rate_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  action_type TEXT NOT NULL,
  action_count INTEGER DEFAULT 1,
  window_start TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own rate limits" ON public.rate_limits;
CREATE POLICY "Users can view their own rate limits" 
  ON public.rate_limits 
  FOR SELECT 
  USING (auth.uid() = user_id);

-- Rate limiting function
CREATE OR REPLACE FUNCTION public.check_rate_limit(
  p_user_id UUID,
  p_action_type TEXT,
  p_limit INTEGER,
  p_window_minutes INTEGER DEFAULT 60
)
RETURNS boolean AS $$
DECLARE
  current_count INTEGER;
  window_start_time TIMESTAMP WITH TIME ZONE;
BEGIN
  window_start_time := now() - (p_window_minutes || ' minutes')::INTERVAL;
  
  SELECT COALESCE(SUM(action_count), 0)
  INTO current_count
  FROM public.rate_limits
  WHERE user_id = p_user_id
    AND action_type = p_action_type
    AND window_start >= window_start_time;
  
  IF current_count >= p_limit THEN
    RETURN false;
  END IF;
  
  INSERT INTO public.rate_limits (user_id, action_type, action_count)
  VALUES (p_user_id, p_action_type, 1)
  ON CONFLICT (user_id, action_type)
  DO UPDATE SET 
    action_count = rate_limits.action_count + 1,
    window_start = CASE 
      WHEN rate_limits.window_start < window_start_time THEN now()
      ELSE rate_limits.window_start
    END;
  
  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add unique constraint for rate limiting (if not exists)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'unique_user_action'
    ) THEN
        ALTER TABLE public.rate_limits 
        ADD CONSTRAINT unique_user_action 
        UNIQUE (user_id, action_type);
    END IF;
END $$;
