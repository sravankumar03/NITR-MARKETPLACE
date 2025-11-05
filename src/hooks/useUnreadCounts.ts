
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface UnreadCount {
  conversation_id: string;
  unread_count: number;
}

export const useUnreadCounts = () => {
  const { user } = useAuth();
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});
  const [totalUnreadSenders, setTotalUnreadSenders] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUnreadCounts = async () => {
    if (!user?.id) return;

    try {
      // Get unread counts per conversation
      const { data: conversationCounts, error: countsError } = await supabase
        .rpc('get_unread_counts_by_conversation', { user_uuid: user.id });

      if (countsError) throw countsError;

      // Convert to record format
      const countsRecord = (conversationCounts || []).reduce((acc, item) => {
        acc[item.conversation_id] = item.unread_count;
        return acc;
      }, {} as Record<string, number>);

      setUnreadCounts(countsRecord);

      // Get total unread senders count
      const { data: totalSenders, error: sendersError } = await supabase
        .rpc('get_total_unread_senders', { user_uuid: user.id });

      if (sendersError) throw sendersError;

      setTotalUnreadSenders(totalSenders || 0);
    } catch (error) {
      console.error('Error fetching unread counts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const markConversationAsRead = async (conversationId: string) => {
    if (!user?.id) return;

    try {
      await supabase
        .from('messages')
        .update({ 
          is_read: true,
          read_at: new Date().toISOString()
        })
        .eq('conversation_id', conversationId)
        .eq('receiver_id', user.id)
        .is('read_at', null);

      // Update local state immediately
      setUnreadCounts(prev => {
        const updated = { ...prev };
        delete updated[conversationId];
        return updated;
      });

      // Recalculate total senders
      fetchUnreadCounts();
    } catch (error) {
      console.error('Error marking conversation as read:', error);
    }
  };

  useEffect(() => {
    fetchUnreadCounts();
  }, [user?.id]);

  return {
    unreadCounts,
    totalUnreadSenders,
    isLoading,
    fetchUnreadCounts,
    markConversationAsRead
  };
};
