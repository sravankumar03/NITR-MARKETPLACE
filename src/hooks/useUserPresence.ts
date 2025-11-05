
import { useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

export const useUserPresence = () => {
  const { user } = useAuth();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!user?.id) return;

    const setOnlineStatus = async (isOnline: boolean) => {
      try {
        await supabase.rpc('update_online_status', {
          user_id: user.id,
          online_status: isOnline
        });
      } catch (error) {
        console.error('Error updating online status:', error);
      }
    };

    const updateLastSeen = async () => {
      try {
        await supabase.rpc('update_last_seen', {
          user_id: user.id
        });
      } catch (error) {
        console.error('Error updating last seen:', error);
      }
    };

    // Set user as online when component mounts
    setOnlineStatus(true);

    // Update last seen every 30 seconds while user is active
    intervalRef.current = setInterval(() => {
      updateLastSeen();
    }, 30000);

    // Handle visibility change (when user switches tabs or minimizes browser)
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setOnlineStatus(false);
      } else {
        setOnlineStatus(true);
      }
    };

    // Handle beforeunload (when user closes browser/tab)
    const handleBeforeUnload = () => {
      setOnlineStatus(false);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleBeforeUnload);

    // Cleanup function
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      setOnlineStatus(false);
    };
  }, [user?.id]);
};
