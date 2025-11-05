
-- Add last_seen column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN last_seen timestamp with time zone;

-- Create the update_last_seen RPC function
CREATE OR REPLACE FUNCTION public.update_last_seen(user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.profiles 
  SET last_seen = now()
  WHERE id = user_id;
END;
$$;
