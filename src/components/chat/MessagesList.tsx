import React, { useRef, useEffect } from 'react';
import { Check, CheckCheck, AlertCircle, RotateCcw } from 'lucide-react';
import { format, isToday, isYesterday, isSameDay } from 'date-fns';
import ImageMessage from './ImageMessage';
import { useIsMobile } from '@/hooks/use-mobile';
import { Checkbox } from '@/components/ui/checkbox';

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

interface MessagesListProps {
  messages: Message[];
  isLoading: boolean;
  currentUserId?: string;
  onMarkAsRead?: (messageId: string) => void;
  onRetryMessage?: (message: Message) => void;
  isSelectMode?: boolean;
  selectedMessages?: string[];
  onMessageSelect?: (messageId: string, isSelected: boolean) => void;
}

const MessagesList = ({ 
  messages, 
  isLoading, 
  currentUserId, 
  onMarkAsRead, 
  onRetryMessage,
  isSelectMode = false,
  selectedMessages = [],
  onMessageSelect
}: MessagesListProps) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();

  // Scroll to bottom function with immediate scroll for better UX
  const scrollToBottom = (behavior: 'smooth' | 'instant' = 'instant') => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ 
        behavior,
        block: 'end',
        inline: 'nearest'
      });
    }
  };

  // Scroll to bottom when messages change (new messages or conversation change)
  useEffect(() => {
    if (messages.length > 0) {
      // Use smooth scroll for new messages, instant for conversation changes
      const isNewMessage = messages[messages.length - 1]?.pending || 
                          messages[messages.length - 1]?.created_at > 
                          new Date(Date.now() - 5000).toISOString();
      
      scrollToBottom(isNewMessage ? 'smooth' : 'instant');
    }
  }, [messages.length, messages[messages.length - 1]?.id]);

  // Initial scroll when conversation is first loaded
  useEffect(() => {
    if (!isLoading && messages.length > 0) {
      // Use a small delay to ensure DOM is fully rendered
      const timer = setTimeout(() => {
        scrollToBottom('instant');
      }, 100);
      
      return () => clearTimeout(timer);
    }
  }, [isLoading, messages.length > 0]);

  useEffect(() => {
    // Mark messages as read when they come into view
    const unreadMessages = messages.filter(
      message => message.receiver_id === currentUserId && !message.read_at && !message.pending
    );
    
    unreadMessages.forEach(message => {
      onMarkAsRead?.(message.id);
    });
  }, [messages, currentUserId, onMarkAsRead]);

  const getDateSeparator = (date: Date) => {
    if (isToday(date)) {
      return 'Today';
    } else if (isYesterday(date)) {
      return 'Yesterday';
    } else {
      return format(date, 'MMM dd, yyyy');
    }
  };

  const shouldShowDateSeparator = (currentMessage: Message, previousMessage?: Message) => {
    if (!previousMessage) return true;
    
    const currentDate = new Date(currentMessage.created_at);
    const previousDate = new Date(previousMessage.created_at);
    
    return !isSameDay(currentDate, previousDate);
  };

  const shouldGroupMessage = (currentMessage: Message, previousMessage?: Message) => {
    if (!previousMessage) return false;
    
    const timeDiff = new Date(currentMessage.created_at).getTime() - new Date(previousMessage.created_at).getTime();
    const fiveMinutes = 5 * 60 * 1000;
    
    return (
      currentMessage.sender_id === previousMessage.sender_id &&
      timeDiff < fiveMinutes &&
      isSameDay(new Date(currentMessage.created_at), new Date(previousMessage.created_at))
    );
  };

  const handleMessageClick = (message: Message) => {
    if (isSelectMode && onMessageSelect && !message.pending && !message.tempId) {
      const isSelected = selectedMessages.includes(message.id);
      onMessageSelect(message.id, !isSelected);
    }
  };

  if (isLoading) {
    return (
      <div className={`space-y-4 bg-slate-50 ${isMobile ? 'p-3' : 'p-4'}`}>
        <div className="space-y-4">
          {[...Array(5)].map((_, index) => (
            <div key={index} className={`flex ${index % 2 === 0 ? 'justify-end' : 'justify-start'}`}>
              <div className={`bg-slate-200 animate-pulse rounded-lg p-3 ${
                isMobile ? 'max-w-[280px]' : 'max-w-xs'
              }`}>
                <div className="h-4 bg-slate-300 rounded w-24 mb-2"></div>
                <div className="h-3 bg-slate-300 rounded w-16"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-slate-50 ${isMobile ? 'px-3 py-2' : 'px-4 py-3'} ${isSelectMode ? 'pb-20' : ''}`}>
      <div className="space-y-1">
        {messages.map((message, index) => {
          const previousMessage = index > 0 ? messages[index - 1] : undefined;
          const isMyMessage = message.sender_id === currentUserId;
          const showDateSeparator = shouldShowDateSeparator(message, previousMessage);
          const isGrouped = shouldGroupMessage(message, previousMessage);
          const messageDate = new Date(message.created_at);
          const isImageMessage = message.type === 'image' || message.image_url;
          const isSelected = selectedMessages.includes(message.id);
          const canSelect = !message.pending && !message.tempId;

          return (
            <div key={message.tempId || message.id}>
              {/* Date separator */}
              {showDateSeparator && (
                <div className="flex justify-center my-6">
                  <div className={`bg-white text-slate-600 px-3 py-1 rounded-full shadow-sm border ${
                    isMobile ? 'text-xs' : 'text-xs'
                  }`}>
                    {getDateSeparator(messageDate)}
                  </div>
                </div>
              )}

              {/* Message */}
              <div className={`flex ${isMyMessage ? 'justify-end' : 'justify-start'} ${
                isGrouped ? 'mt-1' : 'mt-3'
              }`}>
                <div className={`${
                  isMobile 
                    ? `max-w-[85%] ${isMyMessage ? 'ml-12' : 'mr-12'}`
                    : `max-w-md lg:max-w-lg ${isMyMessage ? 'ml-16' : 'mr-16'}`
                } relative`}>
                  
                  {/* Selection checkbox in select mode */}
                  {isSelectMode && canSelect && (
                    <div className={`absolute -top-2 ${isMyMessage ? '-left-8' : '-right-8'} z-10`}>
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={(checked) => onMessageSelect?.(message.id, !!checked)}
                        className="h-5 w-5"
                      />
                    </div>
                  )}

                  <div
                    className={`relative ${
                      message.pending ? 'opacity-70' : ''
                    } ${
                      message.failed ? 'border-2 border-red-300 rounded-xl' : ''
                    } ${
                      isSelectMode && canSelect ? 'cursor-pointer' : ''
                    } ${
                      isSelected ? 'ring-2 ring-blue-500 ring-opacity-50 rounded-xl' : ''
                    }`}
                    onClick={() => handleMessageClick(message)}
                  >
                    {/* Image Message */}
                    {isImageMessage && message.image_url ? (
                      <div className="relative">
                        <ImageMessage
                          imageUrl={message.image_url}
                          isMyMessage={isMyMessage}
                          timestamp={format(messageDate, 'yyyy-MM-dd-HH-mm-ss')}
                        />
                        {message.content && message.content !== 'Image' && (
                          <div
                            className={`mt-2 px-4 py-2 rounded-lg ${
                              isMyMessage
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-white text-slate-900 border border-slate-200'
                            } ${isMobile ? 'text-sm' : 'text-sm'}`}
                          >
                            <p className="whitespace-pre-wrap break-words leading-relaxed">
                              {message.content}
                            </p>
                          </div>
                        )}
                      </div>
                    ) : (
                      /* Text Message */
                      <div
                        className={`px-4 py-3 rounded-2xl shadow-sm ${
                          isMyMessage
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-white text-slate-900 border border-slate-200'
                        } ${isMobile ? 'text-sm' : 'text-sm'}`}
                        style={{
                          borderBottomRightRadius: isMyMessage ? '6px' : '16px',
                          borderBottomLeftRadius: isMyMessage ? '16px' : '6px'
                        }}
                      >
                        <p className="whitespace-pre-wrap break-words leading-relaxed">
                          {message.content}
                        </p>
                      </div>
                    )}
                    
                    {/* Failed message indicator */}
                    {message.failed && (
                      <button
                        onClick={() => onRetryMessage?.(message)}
                        className="absolute -bottom-2 -right-2 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 transition-colors touch-manipulation shadow-lg"
                        title="Retry sending message"
                      >
                        <RotateCcw className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                  
                  {/* Message info (time and read status) */}
                  <div className={`flex items-center gap-1 mt-1 ${
                    isMyMessage ? 'justify-end' : 'justify-start'
                  } ${isMobile ? 'px-1' : 'px-2'}`}>
                    <span className="text-xs text-slate-500">
                      {format(messageDate, 'HH:mm')}
                    </span>
                    
                    {/* Read receipts for sent messages */}
                    {isMyMessage && !message.pending && (
                      <div className="ml-1 flex-shrink-0">
                        {message.failed ? (
                          <AlertCircle className="h-3 w-3 text-red-500" />
                        ) : message.read_at ? (
                          <CheckCheck className="h-3 w-3 text-blue-500" />
                        ) : message.is_read ? (
                          <CheckCheck className="h-3 w-3 text-slate-400" />
                        ) : (
                          <Check className="h-3 w-3 text-slate-400" />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        {/* Scroll anchor - positioned at the very bottom */}
        <div ref={messagesEndRef} className="h-2 flex-shrink-0" />
      </div>
    </div>
  );
};

export default MessagesList;
