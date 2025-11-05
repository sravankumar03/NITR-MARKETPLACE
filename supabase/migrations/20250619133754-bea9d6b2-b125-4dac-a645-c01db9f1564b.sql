
-- Check if we need to add any missing columns to support the new features

-- Add last_seen_visible column to profiles table for privacy settings
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS last_seen_visible boolean DEFAULT true;

-- Add read_at column to messages table for read receipts
ALTER TABLE public.messages 
ADD COLUMN IF NOT EXISTS read_at timestamp with time zone;

-- Add type column to messages table to support different message types (text, image, etc)
ALTER TABLE public.messages 
ADD COLUMN IF NOT EXISTS type text DEFAULT 'text';

-- Update RLS policies for messages to include new columns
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

-- Allow users to update read_at timestamp
CREATE POLICY "Users can mark messages as read" 
  ON public.messages 
  FOR UPDATE 
  USING (auth.uid() = receiver_id)
  WITH CHECK (auth.uid() = receiver_id);

-- Add function to update conversation timestamp when new message is sent
CREATE OR REPLACE FUNCTION update_conversation_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE conversations 
  SET updated_at = NEW.created_at 
  WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update conversation timestamp
DROP TRIGGER IF EXISTS update_conversation_on_message ON messages;
CREATE TRIGGER update_conversation_on_message
  AFTER INSERT ON messages
  FOR EACH ROW
  EXECUTE FUNCTION update_conversation_timestamp();
