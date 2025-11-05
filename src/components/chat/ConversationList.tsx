
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Package, MessageCircle, Check, CheckCheck } from 'lucide-react';
import UserStatus from './UserStatus';
import { formatDistanceToNow } from 'date-fns';

interface Conversation {
  id: string;
  product_id: string;
  buyer_id: string;
  seller_id: string;
  created_at: string;
  updated_at: string;
  products: {
    id: string;
    title: string;
    image_url?: string;
    price: number;
  } | null;
  other_user: {
    id: string;
    full_name: string;
    avatar_url?: string;
    is_online?: boolean;
    last_seen?: string;
    last_seen_visible?: boolean;
  };
  last_message?: {
    content: string;
    created_at: string;
    sender_id: string;
    is_read: boolean;
    read_at?: string;
  };
  unread_count: number;
  is_online?: boolean;
}

interface ConversationListProps {
  conversations: Conversation[];
  selectedConversationId?: string;
  onSelectConversation: (conversation: Conversation) => void;
  isLoading: boolean;
  unreadCounts?: Record<string, number>;
}

const ConversationList = ({
  conversations,
  selectedConversationId,
  onSelectConversation,
  isLoading,
  unreadCounts = {}
}: ConversationListProps) => {
  if (isLoading) {
    return (
      <div className="p-4">
        <div className="space-y-3">
          {[...Array(5)].map((_, index) => (
            <Card key={index} className="animate-pulse">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-slate-200 rounded-lg"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                    <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="text-center py-12 px-4">
        <MessageCircle className="mx-auto h-12 w-12 text-slate-400 mb-4" />
        <h3 className="text-lg font-medium text-slate-900 mb-2">No chats yet</h3>
        <p className="text-slate-600">
          Start by messaging a seller on their listings!
        </p>
      </div>
    );
  }

  const formatMessageTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 48) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  // Sort conversations by last message timestamp (most recent first)
  const sortedConversations = [...conversations].sort((a, b) => {
    const aTime = a.last_message?.created_at || a.updated_at;
    const bTime = b.last_message?.created_at || b.updated_at;
    return new Date(bTime).getTime() - new Date(aTime).getTime();
  });

  return (
    <div className="p-4">
      <div className="space-y-2">
        {sortedConversations.map(conversation => {
          const conversationUnreadCount = unreadCounts[conversation.id] || 0;
          
          return (
            <Card 
              key={conversation.id} 
              className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                selectedConversationId === conversation.id 
                  ? 'ring-2 ring-primary bg-primary/5' 
                  : 'hover:bg-slate-50'
              }`} 
              onClick={() => onSelectConversation(conversation)}
            >
              <CardContent className="p-4">
                <div className="flex items-start space-x-3">
                  {/* Product thumbnail */}
                  <div className="relative shrink-0">
                    <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center overflow-hidden">
                      {conversation.products?.image_url ? (
                        <img 
                          src={conversation.products.image_url} 
                          alt={conversation.products.title || 'Product'} 
                          className="w-full h-full object-cover" 
                        />
                      ) : (
                        <Package className="h-6 w-6 text-slate-400" />
                      )}
                    </div>
                    
                    {/* Online status indicator */}
                    {conversation.other_user.is_online && (
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    {/* User name and status */}
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className={`font-medium truncate ${
                        conversationUnreadCount > 0 ? 'text-slate-900 font-semibold' : 'text-slate-900'
                      }`}>
                        {conversation.other_user.full_name}
                      </h4>
                      <UserStatus 
                        isOnline={conversation.other_user.is_online}
                        lastSeen={conversation.other_user.last_seen}
                        lastSeenVisible={conversation.other_user.last_seen_visible}
                        className="text-xs"
                      />
                    </div>
                    
                    {/* Product title */}
                    <p className="text-sm text-slate-600 truncate mb-1">
                      {conversation.products?.title || 'Product no longer available'}
                    </p>

                    {/* Last message preview */}
                    {conversation.last_message && (
                      <div className="flex items-center gap-1">
                        <p className={`text-sm truncate flex-1 ${
                          conversationUnreadCount > 0 ? 'font-medium text-slate-900' : 'text-slate-500'
                        }`}>
                          {conversation.last_message.content}
                        </p>
                        
                        {/* Read receipts */}
                        {conversation.last_message.sender_id !== conversation.other_user.id && (
                          <div className="shrink-0">
                            {conversation.last_message.read_at ? (
                              <CheckCheck className="h-3 w-3 text-blue-500" />
                            ) : conversation.last_message.is_read ? (
                              <CheckCheck className="h-3 w-3 text-slate-400" />
                            ) : (
                              <Check className="h-3 w-3 text-slate-400" />
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Price */}
                    {conversation.products?.price && (
                      <p className="text-sm font-medium text-primary mt-1">
                        ₹{conversation.products.price.toLocaleString()}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col items-end space-y-1 shrink-0">
                    {/* Unread count badge - prioritize hook data over conversation data */}
                    {conversationUnreadCount > 0 && (
                      <Badge 
                        variant="default" 
                        className="bg-primary text-primary-foreground px-2 py-1 text-xs min-w-[1.25rem] h-5 flex items-center justify-center animate-pulse"
                      >
                        {conversationUnreadCount > 99 ? '99+' : conversationUnreadCount}
                      </Badge>
                    )}

                    {/* Last message time */}
                    {conversation.last_message && (
                      <span className="text-xs text-slate-400">
                        {formatMessageTime(conversation.last_message.created_at)}
                      </span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default ConversationList;
