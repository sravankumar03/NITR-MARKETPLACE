
-- Add is_online column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN is_online BOOLEAN DEFAULT false;

-- Create the update_online_status RPC function
CREATE OR REPLACE FUNCTION public.update_online_status(user_id uuid, online_status boolean)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.profiles 
  SET is_online = online_status
  WHERE id = user_id;
END;
$$;
