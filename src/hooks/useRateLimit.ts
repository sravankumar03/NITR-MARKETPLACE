
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export const useRateLimit = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLimited, setIsLimited] = useState(false);

  const checkRateLimit = async (
    actionType: string, 
    limit: number = 5, 
    windowMinutes: number = 60
  ): Promise<boolean> => {
    if (!user?.id) {
      toast({
        title: "Authentication Required",
        description: "Please log in to continue.",
        variant: "destructive",
      });
      return false;
    }

    try {
      const { data, error } = await supabase.rpc('check_rate_limit', {
        p_user_id: user.id,
        p_action_type: actionType,
        p_limit: limit,
        p_window_minutes: windowMinutes
      });

      if (error) {
        console.error('Rate limit check error:', error);
        return true; // Allow action if check fails
      }

      if (!data) {
        setIsLimited(true);
        toast({
          title: "Rate Limit Exceeded",
          description: `You can only perform this action ${limit} times per ${windowMinutes} minutes. Please wait before trying again.`,
          variant: "destructive",
        });
        return false;
      }

      setIsLimited(false);
      return true;
    } catch (error) {
      console.error('Rate limit error:', error);
      return true; // Allow action if check fails
    }
  };

  return {
    checkRateLimit,
    isLimited
  };
};
