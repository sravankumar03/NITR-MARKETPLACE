
-- Add metadata column to notifications table to store additional information
ALTER TABLE public.notifications 
ADD COLUMN IF NOT EXISTS metadata JSONB;

-- Update the notifications table structure to support the new notification system
-- This will allow us to store product_id, buyer_id, product_title, etc. in the metadata field
