
import React, { useState } from 'react';
import { CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAuth } from '@/contexts/AuthContext';
import { useUserPresence } from '@/hooks/useUserPresence';
import { Link } from 'react-router-dom';
import MessagesList from '@/components/chat/MessagesList';
import MessageInput from '@/components/chat/MessageInput';
import ChatOptionsMenu from '@/components/chat/ChatOptionsMenu';
import MessageSelectActions from '@/components/chat/MessageSelectActions';
import { MoreVertical, User, Circle, ArrowLeft } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { formatDistanceToNow } from 'date-fns';
import { useChatMessages } from '@/hooks/useChatMessages';
import { useIsMobile } from '@/hooks/use-mobile';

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
  };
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

interface ChatAreaProps {
  conversation: Conversation | undefined;
  onBackToConversations?: () => void;
}

const ChatHeader = ({ conversation, onBackToConversations, onClearChat, onBlockUser, onToggleSelectMode, isSelectMode }: { 
  conversation: Conversation;
  onBackToConversations?: () => void;
  onClearChat: () => void;
  onBlockUser: () => void;
  onToggleSelectMode: () => void;
  isSelectMode: boolean;
}) => {
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const otherUser = conversation.other_user;
  const isOnline = otherUser?.is_online;
  const lastSeen = otherUser?.last_seen;
  const lastSeenVisible = otherUser?.last_seen_visible;

  return (
    <div className={`flex flex-row items-center justify-between space-y-0 border-b bg-white z-50 shadow-sm ${
      isMobile ? 'px-4 py-3 fixed top-0 left-0 right-0' : 'px-6 py-4 sticky top-0'
    }`}
    style={{
      paddingTop: isMobile ? 'max(12px, env(safe-area-inset-top))' : '16px'
    }}>
      <div className="flex items-center space-x-3 flex-1 min-w-0">
        {isMobile && onBackToConversations && (
          <button
            onClick={onBackToConversations}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors touch-manipulation mr-1"
          >
            <ArrowLeft className="h-5 w-5 text-slate-600" />
          </button>
        )}
        <Link to={`/account/profile/${otherUser.id}`} className="flex-shrink-0">
          <Avatar className={isMobile ? 'h-10 w-10' : 'h-12 w-12'}>
            <AvatarImage src={otherUser?.avatar_url || undefined} alt={otherUser?.full_name} />
            <AvatarFallback className="text-sm font-medium">
              {otherUser?.full_name?.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className={`font-semibold text-slate-900 truncate ${isMobile ? 'text-base' : 'text-lg'}`}>
              {otherUser?.full_name}
            </h3>
            {isOnline && (
              <div className="flex items-center gap-1">
                <Circle className="h-2 w-2 text-green-500 fill-current" />
                {!isMobile && <span className="text-xs text-green-600">Online</span>}
              </div>
            )}
          </div>
          {!isOnline && lastSeenVisible && lastSeen && (
            <p className="text-xs text-slate-500 truncate">
              Last seen {formatDistanceToNow(new Date(lastSeen), { addSuffix: true })}
            </p>
          )}
          <p className={`text-slate-600 truncate ${isMobile ? 'text-xs mt-1' : 'text-sm'}`}>
            About: {conversation.products?.title}
          </p>
        </div>
      </div>
      
      <div className="flex items-center gap-2">
        <ChatOptionsMenu
          conversationId={conversation.id}
          otherUserId={otherUser.id}
          currentUserId={user?.id || ''}
          onClearChat={onClearChat}
          onBlockUser={onBlockUser}
          onToggleSelectMode={onToggleSelectMode}
          isSelectMode={isSelectMode}
        />
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className={`rounded-full hover:bg-slate-100 transition-colors touch-manipulation ${
              isMobile ? 'p-2' : 'p-2'
            }`}>
              <MoreVertical className="h-4 w-4 text-slate-500" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" forceMount>
            <DropdownMenuItem asChild>
              <Link to={`/account/profile/${otherUser.id}`} className="flex items-center">
                <User className="h-4 w-4 mr-2" />
                View Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              Report User
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};

const EmptyChatState = () => {
  const isMobile = useIsMobile();
  
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 bg-slate-50 h-full">
      <div className="text-center max-w-sm">
        <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </div>
        <h3 className={`font-medium text-slate-900 mb-2 ${isMobile ? 'text-lg' : 'text-xl'}`}>
          No conversation selected
        </h3>
        <p className={`text-slate-500 ${isMobile ? 'text-base' : 'text-lg'}`}>
          Choose a conversation to start messaging
        </p>
      </div>
    </div>
  );
};

const ChatArea = ({ conversation, onBackToConversations }: ChatAreaProps) => {
  const { user } = useAuth();
  const [newMessage, setNewMessage] = useState('');
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedMessages, setSelectedMessages] = useState<string[]>([]);
  const isMobile = useIsMobile();
  
  const { 
    messages, 
    isLoading, 
    isSending, 
    sendMessage, 
    retryMessage,
    fetchMessages 
  } = useChatMessages(conversation, user?.id);

  const handleSendMessage = async (imageFile?: File) => {
    if (!newMessage.trim() && !imageFile) return;
    
    const success = await sendMessage(newMessage, 'text', imageFile);
    if (success) {
      setNewMessage('');
    }
  };

  const handleClearChat = () => {
    // Refresh messages after clearing
    if (fetchMessages) {
      fetchMessages();
    }
  };

  const handleBlockUser = () => {
    // Navigate back or handle blocked user state
    if (onBackToConversations) {
      onBackToConversations();
    }
  };

  const handleToggleSelectMode = () => {
    setIsSelectMode(!isSelectMode);
    setSelectedMessages([]);
  };

  const handleMessageSelect = (messageId: string, isSelected: boolean) => {
    if (isSelected) {
      setSelectedMessages(prev => [...prev, messageId]);
    } else {
      setSelectedMessages(prev => prev.filter(id => id !== messageId));
    }
  };

  const handleDeleteComplete = () => {
    setSelectedMessages([]);
    setIsSelectMode(false);
    // Refresh messages after deletion
    if (fetchMessages) {
      fetchMessages();
    }
  };

  return (
    <div className="flex flex-col bg-white h-full">
      {conversation ? (
        <>
          <ChatHeader 
            conversation={conversation} 
            onBackToConversations={onBackToConversations}
            onClearChat={handleClearChat}
            onBlockUser={handleBlockUser}
            onToggleSelectMode={handleToggleSelectMode}
            isSelectMode={isSelectMode}
          />
          
          {/* Chat Container with Fixed Height and Scrollable Messages */}
          <div className="flex-1 flex flex-col min-h-0">
            {/* Scrollable Messages Area */}
            <ScrollArea className="flex-1">
              <MessagesList 
                messages={messages}
                isLoading={isLoading}
                currentUserId={user?.id}
                onRetryMessage={retryMessage}
                isSelectMode={isSelectMode}
                selectedMessages={selectedMessages}
                onMessageSelect={handleMessageSelect}
              />
            </ScrollArea>
            
            {/* Fixed Input Area at Bottom */}
            {!isSelectMode && (
              <div className="flex-shrink-0 border-t">
                <MessageInput
                  newMessage={newMessage}
                  setNewMessage={setNewMessage}
                  onSendMessage={handleSendMessage}
                  isSending={isSending}
                />
              </div>
            )}
          </div>

          {/* Message Select Actions */}
          {isSelectMode && (
            <MessageSelectActions
              selectedMessages={selectedMessages}
              onClearSelection={() => {
                setSelectedMessages([]);
                setIsSelectMode(false);
              }}
              onDeleteComplete={handleDeleteComplete}
              currentUserId={user?.id || ''}
            />
          )}
        </>
      ) : (
        <EmptyChatState />
      )}
    </div>
  );
};

export default ChatArea;
