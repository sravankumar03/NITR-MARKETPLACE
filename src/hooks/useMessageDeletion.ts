
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useMessageDeletion = (currentUserId: string) => {
  const { toast } = useToast();
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteMessages = async (
    messageIds: string[], 
    deleteType: 'for_me' | 'for_both'
  ) => {
    setIsDeleting(true);
    try {
      // First, check if messages still exist
      const { data: existingMessages, error: checkError } = await supabase
        .from('messages')
        .select('id, sender_id')
        .in('id', messageIds);

      if (checkError) {
        console.error('Error checking messages:', checkError);
        throw checkError;
      }

      const existingMessageIds = existingMessages?.map(msg => msg.id) || [];
      const missingMessages = messageIds.filter(id => !existingMessageIds.includes(id));

      if (missingMessages.length > 0) {
        toast({
          title: "Some messages no longer available",
          description: `${missingMessages.length} message(s) have already been deleted or are no longer available.`,
          variant: "destructive",
        });
        
        // Continue with existing messages if any
        if (existingMessageIds.length === 0) {
          return false;
        }
      }

      const messagesToProcess = existingMessageIds;

      if (deleteType === 'for_both') {
        // Check if current user is sender of all existing messages
        const canDeleteAll = existingMessages?.every(msg => msg.sender_id === currentUserId);
        
        if (!canDeleteAll) {
          throw new Error('You can only delete your own messages for both users');
        }

        // Actually delete the messages from the database
        const { error: deleteError } = await supabase
          .from('messages')
          .delete()
          .in('id', messagesToProcess);

        if (deleteError) {
          console.error('Error deleting messages:', deleteError);
          throw deleteError;
        }

      } else {
        // For "delete for me", create deletion records
        const deletionRecords = messagesToProcess.map(messageId => ({
          message_id: messageId,
          user_id: currentUserId,
          deleted_at: new Date().toISOString()
        }));

        // Use direct table insert with upsert
        const { error: insertError } = await supabase
          .from('message_deletions')
          .upsert(deletionRecords, { onConflict: 'message_id,user_id' });

        if (insertError) {
          console.error('Error creating deletion records:', insertError);
          throw insertError;
        }
      }

      const processedCount = messagesToProcess.length;
      toast({
        title: "Messages Deleted",
        description: `${processedCount} message(s) have been deleted.`,
      });

      return true;
    } catch (error) {
      console.error('Error deleting messages:', error);
      
      // Handle specific error types
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const isNotFoundError = errorMessage.includes('404') || 
                             errorMessage.includes('NOT_FOUND') || 
                             errorMessage.includes('not found');
      
      if (isNotFoundError) {
        toast({
          title: "Messages not found",
          description: "The selected messages are no longer available.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        });
      }
      return false;
    } finally {
      setIsDeleting(false);
    }
  };

  const clearEntireChat = async (
    conversationId: string,
    deleteType: 'for_me' | 'for_both'
  ) => {
    setIsDeleting(true);
    try {
      // First check if conversation exists
      const { data: conversationExists, error: convError } = await supabase
        .from('conversations')
        .select('id')
        .eq('id', conversationId)
        .maybeSingle();

      if (convError) {
        console.error('Error checking conversation:', convError);
        throw convError;
      }

      if (!conversationExists) {
        toast({
          title: "Conversation not found",
          description: "This conversation is no longer available.",
          variant: "destructive",
        });
        return false;
      }

      if (deleteType === 'for_both') {
        // For "delete for both", check if user is sender of all messages
        const { data: messages, error: fetchError } = await supabase
          .from('messages')
          .select('id, sender_id')
          .eq('conversation_id', conversationId);

        if (fetchError) {
          console.error('Error fetching messages:', fetchError);
          throw fetchError;
        }

        const userMessages = messages?.filter(msg => msg.sender_id === currentUserId) || [];

        if (userMessages.length === 0) {
          toast({
            title: "No messages to delete",
            description: "You don't have any messages to delete in this conversation.",
            variant: "destructive",
          });
          return false;
        }

        // Delete only the messages sent by the current user
        const { error: deleteError } = await supabase
          .from('messages')
          .delete()
          .eq('conversation_id', conversationId)
          .eq('sender_id', currentUserId);

        if (deleteError) {
          console.error('Error deleting user messages:', deleteError);
          throw deleteError;
        }

        toast({
          title: "Your Messages Deleted",
          description: "All your messages in this conversation have been deleted for both users.",
        });

      } else {
        // For "delete for me", get all messages in conversation and create deletion records
        const { data: messages, error: fetchError } = await supabase
          .from('messages')
          .select('id')
          .eq('conversation_id', conversationId);

        if (fetchError) {
          console.error('Error fetching messages for deletion:', fetchError);
          throw fetchError;
        }

        if (messages && messages.length > 0) {
          const deletionRecords = messages.map(msg => ({
            message_id: msg.id,
            user_id: currentUserId,
            deleted_at: new Date().toISOString()
          }));

          // Use direct table insert with upsert
          const { error: insertError } = await supabase
            .from('message_deletions')
            .upsert(deletionRecords, { onConflict: 'message_id,user_id' });

          if (insertError) {
            console.error('Error creating deletion records for chat clear:', insertError);
            throw insertError;
          }
        }

        toast({
          title: "Chat Cleared",
          description: "All messages have been cleared from your view.",
        });
      }

      return true;
    } catch (error) {
      console.error('Error clearing chat:', error);
      
      // Handle specific error types
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const isNotFoundError = errorMessage.includes('404') || 
                             errorMessage.includes('NOT_FOUND') || 
                             errorMessage.includes('not found');
      
      if (isNotFoundError) {
        toast({
          title: "Conversation not found",
          description: "This conversation is no longer available.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        });
      }
      return false;
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    deleteMessages,
    clearEntireChat,
    isDeleting
  };
};
