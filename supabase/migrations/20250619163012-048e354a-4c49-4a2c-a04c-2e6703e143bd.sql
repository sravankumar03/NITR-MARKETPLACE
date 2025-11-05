
-- Add index for better performance on message queries
CREATE INDEX IF NOT EXISTS idx_messages_conversation_created_at 
ON messages(conversation_id, created_at DESC);

-- Add index for unread message queries
CREATE INDEX IF NOT EXISTS idx_messages_unread 
ON messages(receiver_id, is_read, read_at) 
WHERE is_read = false OR read_at IS NULL;

-- Add index for conversation sorting by latest message
CREATE INDEX IF NOT EXISTS idx_messages_latest_per_conversation 
ON messages(conversation_id, created_at DESC);

-- Create a function to get unread message counts per conversation
CREATE OR REPLACE FUNCTION get_unread_counts_by_conversation(user_uuid uuid)
RETURNS TABLE(conversation_id uuid, unread_count bigint) 
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT 
    m.conversation_id,
    COUNT(*) as unread_count
  FROM messages m
  WHERE m.receiver_id = user_uuid 
    AND (m.is_read = false OR m.read_at IS NULL)
  GROUP BY m.conversation_id;
$$;

-- Create a function to get total unread message senders count
CREATE OR REPLACE FUNCTION get_total_unread_senders(user_uuid uuid)
RETURNS bigint
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT COUNT(DISTINCT m.sender_id)
  FROM messages m
  WHERE m.receiver_id = user_uuid 
    AND (m.is_read = false OR m.read_at IS NULL);
$$;

-- Update the conversation timestamp trigger to be more efficient
DROP TRIGGER IF EXISTS update_conversation_timestamp_trigger ON messages;

CREATE OR REPLACE FUNCTION update_conversation_timestamp()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE conversations 
  SET updated_at = NEW.created_at 
  WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_conversation_timestamp_trigger
  AFTER INSERT ON messages
  FOR EACH ROW
  EXECUTE FUNCTION update_conversation_timestamp();
