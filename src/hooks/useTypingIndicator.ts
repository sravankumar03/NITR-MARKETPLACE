
import { useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface UseTypingIndicatorProps {
  conversationId?: string;
  userId?: string;
  onTypingChange?: (isTyping: boolean, userId: string) => void;
}

export const useTypingIndicator = ({ 
  conversationId, 
  userId,
  onTypingChange 
}: UseTypingIndicatorProps) => {
  const channelRef = useRef<any>(null);

  useEffect(() => {
    if (!conversationId || !userId) return;

    // Cleanup any existing channel
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }

    // Create new channel for typing indicators
    const channelName = `typing_${conversationId}`;
    channelRef.current = supabase.channel(channelName);

    // Listen for typing events
    channelRef.current.on('broadcast', { event: 'typing' }, (payload: any) => {
      if (payload.payload.userId !== userId) {
        onTypingChange?.(true, payload.payload.userId);
      }
    });

    channelRef.current.on('broadcast', { event: 'stop_typing' }, (payload: any) => {
      if (payload.payload.userId !== userId) {
        onTypingChange?.(false, payload.payload.userId);
      }
    });

    channelRef.current.subscribe();

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [conversationId, userId, onTypingChange]);

  const sendTyping = () => {
    if (channelRef.current && userId) {
      channelRef.current.send({
        type: 'broadcast',
        event: 'typing',
        payload: { userId }
      });
    }
  };

  const sendStopTyping = () => {
    if (channelRef.current && userId) {
      channelRef.current.send({
        type: 'broadcast',
        event: 'stop_typing',
        payload: { userId }
      });
    }
  };

  return { sendTyping, sendStopTyping };
};
