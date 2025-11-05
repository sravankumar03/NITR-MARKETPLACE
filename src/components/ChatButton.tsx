
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { MessageCircle, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { sanitizeInput } from '@/utils/security';

interface ChatButtonProps {
  productId: string;
  sellerId: string;
  productTitle: string;
  className?: string;
}

const ChatButton = ({ productId, sellerId, productTitle, className }: ChatButtonProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleChatClick = async () => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please login to chat with sellers.",
        variant: "destructive",
      });
      navigate('/login');
      return;
    }

    if (user.id === sellerId) {
      toast({
        title: "Cannot chat with yourself",
        description: "You cannot start a conversation with yourself.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      console.log('Starting chat for product:', {
        productId,
        sellerId,
        buyerId: user.id,
        productTitle
      });

      // Check if conversation already exists
      const { data: existingConversation, error: checkError } = await supabase
        .from('conversations')
        .select('id')
        .eq('product_id', productId)
        .eq('buyer_id', user.id)
        .eq('seller_id', sellerId)
        .maybeSingle();

      if (checkError && checkError.code !== 'PGRST116') {
        console.error('Error checking existing conversation:', checkError);
        throw checkError;
      }

      let conversationId = existingConversation?.id;

      // Create conversation if it doesn't exist
      if (!conversationId) {
        console.log('Creating new conversation...');
        const { data: newConversation, error: createError } = await supabase
          .from('conversations')
          .insert({
            product_id: productId,
            buyer_id: user.id,
            seller_id: sellerId
          })
          .select('id')
          .single();

        if (createError) {
          console.error('Error creating conversation:', createError);
          throw createError;
        }

        conversationId = newConversation.id;
        console.log('Created new conversation:', conversationId);

        // Create a notification for the seller with sanitized input
        await supabase
          .from('notifications')
          .insert({
            user_id: sellerId,
            title: 'New Message',
            message: `Someone is interested in your listing: ${sanitizeInput(productTitle)}`,
            type: 'message'
          });
      } else {
        console.log('Using existing conversation:', conversationId);
      }

      // Navigate directly to the specific conversation
      navigate(`/messages?conversation=${conversationId}`);
      
      toast({
        title: "Chat opened",
        description: "You can now chat with the seller.",
      });
    } catch (error) {
      console.error('Error starting chat:', error);
      toast({
        title: "Error",
        description: "Failed to start chat. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button 
      onClick={handleChatClick} 
      className={className}
      disabled={isLoading}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
      ) : (
        <MessageCircle className="h-4 w-4 mr-2" />
      )}
      {isLoading ? 'Opening Chat...' : 'Chat with Seller'}
    </Button>
  );
};

export default ChatButton;
