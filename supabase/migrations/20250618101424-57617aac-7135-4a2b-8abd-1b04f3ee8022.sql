
-- Update the existing products table to match your requirements
-- Add missing columns and modify existing ones
ALTER TABLE public.products 
ADD COLUMN IF NOT EXISTS image_url TEXT,
ALTER COLUMN images DROP DEFAULT,
ALTER COLUMN images SET DEFAULT NULL;

-- Update the existing profiles table to match your users requirements
-- Add missing columns
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS roll_number TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS hostel TEXT,
ADD COLUMN IF NOT EXISTS phone TEXT;

-- Add constraint to ensure NITR email format
ALTER TABLE public.profiles 
ADD CONSTRAINT email_domain_check 
CHECK (email LIKE '%@nitrkl.ac.in' OR email LIKE '%@gmail.com' OR email LIKE '%@yahoo.com');

-- Add constraint for 10-digit phone number
ALTER TABLE public.profiles 
ADD CONSTRAINT phone_format_check 
CHECK (phone ~ '^[0-9]{10}$' OR phone IS NULL);

-- Create storage bucket for product images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage policies for product images
CREATE POLICY "Anyone can view product images" ON storage.objects
FOR SELECT USING (bucket_id = 'product-images');

CREATE POLICY "Authenticated users can upload product images" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'product-images' AND auth.role() = 'authenticated');

CREATE POLICY "Users can update their own product images" ON storage.objects
FOR UPDATE USING (bucket_id = 'product-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own product images" ON storage.objects
FOR DELETE USING (bucket_id = 'product-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Update RLS policies for products to ensure proper access control
DROP POLICY IF EXISTS "Anyone can view available products" ON public.products;
DROP POLICY IF EXISTS "Users can insert own products" ON public.products;
DROP POLICY IF EXISTS "Users can update own products" ON public.products;
DROP POLICY IF EXISTS "Users can delete own products" ON public.products;

-- Create comprehensive RLS policies for products
CREATE POLICY "Anyone can view available products" 
ON public.products FOR SELECT 
TO authenticated 
USING (status = 'available' OR seller_id = auth.uid());

CREATE POLICY "Users can insert own products" 
ON public.products FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Users can update own products" 
ON public.products FOR UPDATE 
TO authenticated 
USING (auth.uid() = seller_id);

CREATE POLICY "Users can delete own products" 
ON public.products FOR DELETE 
TO authenticated 
USING (auth.uid() = seller_id);

-- Update RLS policies for profiles
DROP POLICY IF EXISTS "Users can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

CREATE POLICY "Users can view all profiles" 
ON public.profiles FOR SELECT 
TO authenticated 
USING (true);

CREATE POLICY "Users can update own profile" 
ON public.profiles FOR UPDATE 
TO authenticated 
USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" 
ON public.profiles FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = id);

-- Update the handle_new_user function to handle the new fields
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY definer SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', 'Unknown'),
    new.email
  );
  RETURN new;
END;
$$;
