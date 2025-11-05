import React from 'react';
import { Bell, CheckCheck, User, Package, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { useNotifications } from '@/hooks/useNotifications';
import { useUnreadCounts } from '@/hooks/useUnreadCounts';
import { formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const NotificationDropdown = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const {
    notifications,
    unreadCount,
    markAsSeen,
    markAllAsSeen
  } = useNotifications();
  const { totalUnreadSenders } = useUnreadCounts();

  const handleNotificationClick = async (notification: any) => {
    await markAsSeen(notification.id);

    // Handle interest notifications - create/find chat and navigate
    if (notification.type === 'interest' && notification.metadata) {
      const { product_id, buyer_id } = notification.metadata;
      if (product_id && buyer_id) {
        await handleChatNow(notification);
      }
    }
  };

  const handleChatNow = async (notification: any) => {
    if (!user || !notification.metadata) return;
    
    const { product_id, buyer_id, product_title } = notification.metadata;
    
    try {
      console.log('Starting chat navigation for:', {
        product_id,
        buyer_id,
        seller_id: user.id
      });

      // Check if conversation already exists
      const { data: existingConversation, error: checkError } = await supabase
        .from('conversations')
        .select('id')
        .eq('product_id', product_id)
        .eq('buyer_id', buyer_id)
        .eq('seller_id', user.id)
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
            product_id: product_id,
            buyer_id: buyer_id,
            seller_id: user.id
          })
          .select('id')
          .single();

        if (createError) {
          console.error('Error creating conversation:', createError);
          throw createError;
        }

        conversationId = newConversation.id;
        console.log('Created new conversation:', conversationId);
      } else {
        console.log('Using existing conversation:', conversationId);
      }

      // Update buyer interest status to 'seen' when seller opens chat
      try {
        const { error: interestError } = await supabase
          .from('buyer_interests')
          .update({ status: 'seen' })
          .eq('product_id', product_id)
          .eq('buyer_id', buyer_id);

        if (interestError) {
          console.error('Error updating buyer interest status:', interestError);
        }
      } catch (error) {
        console.error('Error updating interest status:', error);
      }

      // Navigate to the specific conversation
      navigate(`/messages?conversation=${conversationId}`);
      
      toast({
        title: "Chat opened",
        description: `You can now chat with the interested buyer about "${product_title}".`
      });
    } catch (error) {
      console.error('Error opening chat:', error);
      toast({
        title: "Error",
        description: "Failed to open chat. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleMarkAsRead = async (notification: any) => {
    try {
      console.log('Marking notification as read:', notification.id);

      // Mark notification as read
      const { error: notificationError } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notification.id);

      if (notificationError) {
        console.error('Error updating notification:', notificationError);
        throw notificationError;
      }

      // If it's an interest notification, also update buyer interest status
      if (notification.type === 'interest' && notification.metadata) {
        const { product_id, buyer_id } = notification.metadata;
        if (product_id && buyer_id) {
          const { error: interestError } = await supabase
            .from('buyer_interests')
            .update({ status: 'seen' })
            .eq('product_id', product_id)
            .eq('buyer_id', buyer_id);

          if (interestError) {
            console.error('Error updating buyer interest status:', interestError);
            // Don't throw here as the notification was already marked as read
          }
        }
      }

      toast({
        title: "Marked as read",
        description: "Notification has been marked as read."
      });
    } catch (error) {
      console.error('Error marking notification as read:', error);
      toast({
        title: "Error",
        description: "Failed to mark notification as read.",
        variant: "destructive"
      });
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'interest':
        return <Package className="h-4 w-4 text-blue-500" />;
      case 'message':
        return <MessageCircle className="h-4 w-4 text-green-500" />;
      default:
        return <Bell className="h-4 w-4 text-gray-500" />;
    }
  };

  const renderNotificationContent = (notification: any) => {
    if (notification.type === 'interest' && notification.metadata) {
      const { product_title, product_image, buyer_name } = notification.metadata;
      return <div className="flex items-start gap-3 p-4 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-b-0">
          <div className="flex-shrink-0 mt-1">
            {getNotificationIcon(notification.type)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className={`text-sm font-medium ${!notification.is_read ? 'text-slate-900' : 'text-slate-700'}`}>
                    {notification.title}
                  </h4>
                  {!notification.is_read && <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />}
                </div>
                <p className={`text-sm mb-2 ${!notification.is_read ? 'text-slate-700' : 'text-slate-500'}`}>
                  <span className="font-medium">{buyer_name}</span> is interested in <span className="font-medium">"{product_title}"</span>
                </p>
                <div className="flex gap-2 mb-2">
                  <Button size="sm" className="bg-primary hover:bg-primary/90 text-white" onClick={e => {
                  e.stopPropagation();
                  handleChatNow(notification);
                }}>
                    <MessageCircle className="h-3 w-3 mr-1" />
                    Chat Now
                  </Button>
                  {!notification.is_read}
                </div>
                <p className="text-xs text-slate-400">
                  {formatDistanceToNow(new Date(notification.created_at), {
                  addSuffix: true
                })}
                </p>
              </div>
              {product_image && <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
                  <img src={product_image} alt={product_title} className="w-full h-full object-cover" />
                </div>}
            </div>
          </div>
        </div>;
    }

    // Default notification rendering
    return <div className="flex items-start gap-3 p-4 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-b-0">
        <div className="flex-shrink-0 mt-1">
          {getNotificationIcon(notification.type)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className={`text-sm font-medium truncate ${!notification.is_read ? 'text-slate-900' : 'text-slate-700'}`}>
              {notification.title}
            </h4>
            {!notification.is_read && <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />}
          </div>
          <p className={`text-sm mb-2 line-clamp-2 ${!notification.is_read ? 'text-slate-700' : 'text-slate-500'}`}>
            {notification.message}
          </p>
          <div className="flex gap-2 mb-2">
            {!notification.is_read && <Button size="sm" variant="outline" onClick={e => {
            e.stopPropagation();
            handleMarkAsRead(notification);
          }}>
                Mark as Read
              </Button>}
          </div>
          <p className="text-xs text-slate-400">
            {formatDistanceToNow(new Date(notification.created_at), {
            addSuffix: true
          })}
          </p>
        </div>
      </div>;
  };

  // Show the higher of the two counts (notifications or unread message senders)
  const totalBadgeCount = Math.max(unreadCount, totalUnreadSenders);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="relative p-2.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all duration-200">
          <Bell className="h-5 w-5" />
          {totalBadgeCount > 0 && (
            <Badge variant="destructive" className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs animate-pulse">
              {totalBadgeCount > 99 ? '99+' : totalBadgeCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-96">
        <div className="flex items-center justify-between px-4 py-2">
          <DropdownMenuLabel className="text-base font-semibold">
            Notifications
            {totalUnreadSenders > 0 && (
              <span className="ml-2 text-sm font-normal text-slate-600">
                ({totalUnreadSenders} unread chats)
              </span>
            )}
          </DropdownMenuLabel>
          {(unreadCount > 0 || totalUnreadSenders > 0) && (
            <Button variant="ghost" size="sm" onClick={markAllAsSeen} className="h-8 px-2 text-xs">
              <CheckCheck className="h-3 w-3 mr-1" />
              Mark all read
            </Button>
          )}
        </div>
        <DropdownMenuSeparator />
        
        {totalUnreadSenders > 0 && (
          <div>
            <div className="px-4 py-2 bg-blue-50 border-l-4 border-blue-400">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-blue-600" />
                <p className="text-sm font-medium text-blue-800">
                  You have {totalUnreadSenders} unread chat{totalUnreadSenders > 1 ? 's' : ''}
                </p>
              </div>
              <p className="text-xs text-blue-600 mt-1">
                Check your messages to see new conversations
              </p>
            </div>
            <DropdownMenuSeparator />
          </div>
        )}
        
        {notifications.length === 0 ? (
          <div className="py-8 text-center">
            <Bell className="h-8 w-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm text-slate-600">No notifications yet</p>
          </div>
        ) : (
          <div className="max-h-96 overflow-y-auto">
            {notifications.slice(0, 10).map(notification => (
              <DropdownMenuItem key={notification.id} asChild className="p-0">
                <div onClick={() => handleNotificationClick(notification)}>
                  {renderNotificationContent(notification)}
                </div>
              </DropdownMenuItem>
            ))}
          </div>
        )}
        
        {notifications.length > 10 && (
          <div>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <div className="text-center text-sm text-primary hover:text-primary/80 cursor-pointer p-2">
                View all notifications
              </div>
            </DropdownMenuItem>
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default NotificationDropdown;
