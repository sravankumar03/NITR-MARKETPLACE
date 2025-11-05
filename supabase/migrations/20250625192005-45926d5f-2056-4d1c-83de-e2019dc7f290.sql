
-- Create the message_deletions table for soft deletion functionality
CREATE TABLE public.message_deletions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  message_id UUID NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  deleted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(message_id, user_id)
);

-- Add Row Level Security (RLS)
ALTER TABLE public.message_deletions ENABLE ROW LEVEL SECURITY;

-- Create policy that allows users to view their own message deletions
CREATE POLICY "Users can view their own message deletions" 
  ON public.message_deletions 
  FOR SELECT 
  USING (auth.uid() = user_id);

-- Create policy that allows users to create their own message deletions
CREATE POLICY "Users can create their own message deletions" 
  ON public.message_deletions 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Create policy that allows users to update their own message deletions
CREATE POLICY "Users can update their own message deletions" 
  ON public.message_deletions 
  FOR UPDATE 
  USING (auth.uid() = user_id);

-- Create policy that allows users to delete their own message deletions
CREATE POLICY "Users can delete their own message deletions" 
  ON public.message_deletions 
  FOR DELETE 
  USING (auth.uid() = user_id);

-- Create an index for better performance on common queries
CREATE INDEX idx_message_deletions_user_id ON public.message_deletions(user_id);
CREATE INDEX idx_message_deletions_message_id ON public.message_deletions(message_id);
