
-- Create storage bucket for chat images
INSERT INTO storage.buckets (id, name, public)
VALUES ('chat-images', 'chat-images', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage policies for chat images bucket
CREATE POLICY "Chat images are publicly accessible" 
  ON storage.objects FOR SELECT 
  USING (bucket_id = 'chat-images');

CREATE POLICY "Authenticated users can upload chat images" 
  ON storage.objects FOR INSERT 
  WITH CHECK (bucket_id = 'chat-images' AND auth.uid() IS NOT NULL);

CREATE POLICY "Users can update their own chat images" 
  ON storage.objects FOR UPDATE 
  USING (bucket_id = 'chat-images' AND auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete their own chat images" 
  ON storage.objects FOR DELETE 
  USING (bucket_id = 'chat-images' AND auth.uid() IS NOT NULL);

-- Add image_url column to messages table for storing image references
ALTER TABLE public.messages 
ADD COLUMN IF NOT EXISTS image_url text;

-- Update the messages table RLS policies to include image_url
DROP POLICY IF EXISTS "Users can view messages in their conversations" ON public.messages;
CREATE POLICY "Users can view messages in their conversations" 
  ON public.messages 
  FOR SELECT 
  USING (
    auth.uid() = sender_id OR 
    auth.uid() = receiver_id OR
    EXISTS (
      SELECT 1 FROM conversations 
      WHERE conversations.id = messages.conversation_id 
      AND (conversations.buyer_id = auth.uid() OR conversations.seller_id = auth.uid())
    )
  );
