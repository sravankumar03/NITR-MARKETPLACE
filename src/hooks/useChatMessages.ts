import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { sanitizeInput } from '@/utils/security';
import { uploadChatImage } from '@/utils/imageUpload';

interface Message {
  id: string;
  content: string;
  sender_id: string;
  receiver_id: string;
  conversation_id: string;
  created_at: string;
  is_read: boolean;
  read_at?: string;
  type?: string;
  image_url?: string;
  // Optimistic update fields
  pending?: boolean;
  failed?: boolean;
  tempId?: string;
}

interface Conversation {
  id: string;
  product_id: string;
  buyer_id: string;
  seller_id: string;
}

export const useChatMessages = (conversation: Conversation | undefined, userId: string | undefined) => {
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const channelRef = useRef<any>(null);

  const fetchMessages = async () => {
    if (!conversation || !userId) return;
    
    setIsLoading(true);
    try {
      // First check if conversation still exists
      const { data: conversationExists, error: convError } = await supabase
        .from('conversations')
        .select('id')
        .eq('id', conversation.id)
        .maybeSingle();

      if (convError) {
        console.error('Error checking conversation:', convError);
        throw convError;
      }

      if (!conversationExists) {
        console.error('Conversation not found:', conversation.id);
        toast({
          title: "Conversation not available",
          description: "This conversation is no longer available.",
          variant: "destructive",
        });
        setMessages([]);
        setIsLoading(false);
        return;
      }

      // Fetch messages
      const { data: messagesData, error: messagesError } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversation.id)
        .order('created_at', { ascending: true });

      if (messagesError) {
        console.error('Error fetching messages:', messagesError);
        if (messagesError.code === 'PGRST116') {
          // No messages found - this is normal for new conversations
          setMessages([]);
          setIsLoading(false);
          return;
        }
        throw messagesError;
      }

      // Fetch user's message deletions
      const { data: deletions, error: deletionsError } = await supabase
        .from('message_deletions')
        .select('message_id')
        .eq('user_id', userId);

      // If deletion fetch fails, continue without filtering (show all messages)
      if (deletionsError) {
        console.error('Error fetching deletions:', deletionsError);
      }
      
      const deletedMessageIds = new Set(deletions?.map((d: any) => d.message_id) || []);
      
      // Filter out deleted messages
      const filteredMessages = messagesData?.filter(msg => !deletedMessageIds.has(msg.id)) || [];

      setMessages(filteredMessages);
    } catch (error) {
      console.error('Error fetching messages:', error);
      
      // Handle specific error types
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const isNotFoundError = errorMessage.includes('404') || 
                             errorMessage.includes('NOT_FOUND') || 
                             errorMessage.includes('not found');
      
      if (isNotFoundError) {
        toast({
          title: "Messages not available",
          description: "Unable to load messages for this conversation.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to load messages. Please try again.",
          variant: "destructive",
        });
      }
      setMessages([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (conversation) {
      fetchMessages();
      markMessagesAsRead();
      
      // Cleanup any existing channel before creating a new one
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }

      // Setup realtime subscription with a unique channel name
      const channelName = `conversation_${conversation.id}_${Date.now()}`;
      channelRef.current = supabase
        .channel(channelName)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'messages',
            filter: `conversation_id=eq.${conversation.id}`
          },
          (payload) => {
            const newMessage = payload.new as Message;
            
            setMessages(prev => {
              // Check if this message already exists as a pending message
              const existingTempIndex = prev.findIndex(msg => 
                msg.tempId && msg.content === newMessage.content && msg.sender_id === newMessage.sender_id
              );
              
              if (existingTempIndex >= 0) {
                // Replace the temporary message with the confirmed one
                const updatedMessages = [...prev];
                updatedMessages[existingTempIndex] = {
                  ...newMessage,
                  pending: false,
                  failed: false
                };
                return updatedMessages;
              } else {
                // This is a new message from another user or a message that wasn't sent optimistically
                const messageExists = prev.some(msg => msg.id === newMessage.id);
                if (!messageExists) {
                  return [...prev, newMessage];
                }
                return prev;
              }
            });
            
            // Mark as read if I'm the receiver
            if (newMessage.receiver_id === userId) {
              markMessageAsRead(newMessage.id);
            }
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'messages',
            filter: `conversation_id=eq.${conversation.id}`
          },
          (payload) => {
            const updatedMessage = payload.new as Message;
            setMessages(prev => 
              prev.map(msg => 
                msg.id === updatedMessage.id ? updatedMessage : msg
              )
            );
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'DELETE',
            schema: 'public',
            table: 'messages',
            filter: `conversation_id=eq.${conversation.id}`
          },
          (payload) => {
            const deletedMessage = payload.old as Message;
            setMessages(prev => 
              prev.filter(msg => msg.id !== deletedMessage.id)
            );
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'message_deletions',
            filter: `user_id=eq.${userId}`
          },
          (payload) => {
            const deletion = payload.new as { message_id: string; user_id: string };
            // Remove the deleted message from the current user's view
            setMessages(prev => 
              prev.filter(msg => msg.id !== deletion.message_id)
            );
          }
        )
        .subscribe();

      return () => {
        if (channelRef.current) {
          supabase.removeChannel(channelRef.current);
          channelRef.current = null;
        }
      };
    }
  }, [conversation?.id, userId]);

  const markMessagesAsRead = async () => {
    if (!conversation || !userId) return;

    try {
      await supabase
        .from('messages')
        .update({ 
          is_read: true,
          read_at: new Date().toISOString()
        })
        .eq('conversation_id', conversation.id)
        .eq('receiver_id', userId)
        .is('read_at', null);
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  };

  const markMessageAsRead = async (messageId: string) => {
    if (!userId) return;

    try {
      await supabase
        .from('messages')
        .update({ 
          is_read: true,
          read_at: new Date().toISOString()
        })
        .eq('id', messageId)
        .eq('receiver_id', userId);
    } catch (error) {
      console.error('Error marking message as read:', error);
    }
  };

  const sendMessage = async (messageContent: string = '', messageType: string = 'text', imageFile?: File) => {
    if ((!messageContent.trim() && !imageFile) || !conversation || !userId || isSending) return;

    const otherUserId = conversation.buyer_id === userId 
      ? conversation.seller_id 
      : conversation.buyer_id;

    let imageUrl: string | null = null;
    let finalContent = messageContent;
    let finalType = messageType;

    // Handle image upload
    if (imageFile) {
      finalType = 'image';
      if (!messageContent.trim()) {
        finalContent = 'Image'; // Default content for image messages
      }
    }

    // Validate message content
    const sanitizedContent = sanitizeInput(finalContent.trim());
    if (sanitizedContent.length > 1000) {
      toast({
        title: "Message too long",
        description: "Messages must be less than 1000 characters.",
        variant: "destructive",
      });
      return false;
    }

    // Create optimistic message with current timestamp for immediate display
    const tempId = `temp_${Date.now()}_${Math.random()}`;
    const optimisticMessage: Message = {
      id: tempId,
      tempId: tempId,
      content: sanitizedContent,
      sender_id: userId,
      receiver_id: otherUserId,
      conversation_id: conversation.id,
      created_at: new Date().toISOString(),
      is_read: false,
      type: finalType,
      image_url: imageFile ? URL.createObjectURL(imageFile) : undefined,
      pending: true,
      failed: false
    };

    // Add optimistic message immediately - this will trigger scroll
    setMessages(prev => [...prev, optimisticMessage]);

    setIsSending(true);
    try {
      // Upload image first if present
      if (imageFile) {
        imageUrl = await uploadChatImage(imageFile, conversation.id);
        if (!imageUrl) {
          throw new Error('Failed to upload image');
        }
      }

      const messageData: any = {
        content: sanitizedContent,
        sender_id: userId,
        receiver_id: otherUserId,
        conversation_id: conversation.id,
        product_id: conversation.product_id,
        type: finalType
      };

      if (imageUrl) {
        messageData.image_url = imageUrl;
      }

      const { error, data } = await supabase
        .from('messages')
        .insert(messageData)
        .select()
        .single();

      if (error) {
        console.error('Error sending message:', error);
        
        // Handle specific error types
        const errorMessage = error.message || '';
        const isNotFoundError = errorMessage.includes('404') || 
                               errorMessage.includes('NOT_FOUND') || 
                               errorMessage.includes('not found');
        
        if (isNotFoundError) {
          throw new Error('Conversation no longer exists');
        }
        throw error;
      }

      // The realtime subscription will handle replacing the optimistic message
      return true;
    } catch (error) {
      console.error('Error sending message:', error);
      
      // Mark the optimistic message as failed
      setMessages(prev => 
        prev.map(msg => 
          msg.tempId === tempId 
            ? { ...msg, pending: false, failed: true }
            : msg
        )
      );

      // Handle specific errors
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      if (errorMessage.includes('Conversation no longer exists') || errorMessage.includes('not found')) {
        toast({
          title: "Conversation not available",
          description: "This conversation is no longer available.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to send message. Click the retry button to try again.",
          variant: "destructive",
        });
      }
      return false;
    } finally {
      setIsSending(false);
    }
  };

  const retryMessage = async (message: Message) => {
    if (!message.tempId) return;

    // Reset the message state to pending
    setMessages(prev => 
      prev.map(msg => 
        msg.tempId === message.tempId 
          ? { ...msg, pending: true, failed: false }
          : msg
      )
    );

    // Retry sending
    const success = await sendMessage(message.content, message.type);
    
    if (!success) {
      // If it fails again, mark as failed
      setMessages(prev => 
        prev.map(msg => 
          msg.tempId === message.tempId 
            ? { ...msg, pending: false, failed: true }
            : msg
        )
      );
    }
  };

  return {
    messages,
    isLoading,
    isSending,
    sendMessage,
    retryMessage,
    fetchMessages,
    markAsRead: markMessageAsRead
  };
};
