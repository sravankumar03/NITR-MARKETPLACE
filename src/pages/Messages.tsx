import React, { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Drawer, DrawerContent, DrawerTrigger } from '@/components/ui/drawer';
import { Input } from '@/components/ui/input';
import { Menu, Search, Settings, ArrowLeft, MessageCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useUserPresence } from '@/hooks/useUserPresence';
import { useUnreadCounts } from '@/hooks/useUnreadCounts';
import ConversationList from '@/components/chat/ConversationList';
import ChatArea from '@/components/chat/ChatArea';
import { Link, useSearchParams } from 'react-router-dom';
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

const Messages = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const [searchParams] = useSearchParams();
  useUserPresence();
  
  const { unreadCounts, markConversationAsRead, fetchUnreadCounts } = useUnreadCounts();
  
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | undefined>();
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredConversations, setFilteredConversations] = useState<Conversation[]>([]);
  const [showConversationList, setShowConversationList] = useState(!isMobile);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const channelRef = useRef<any>(null);

  useEffect(() => {
    if (user?.id) {
      fetchConversations();
      setupRealtimeSubscription();
      
      return () => {
        if (channelRef.current) {
          supabase.removeChannel(channelRef.current);
          channelRef.current = null;
        }
      };
    }
  }, [user?.id]);

  useEffect(() => {
    // Handle conversation selection from URL params
    const conversationId = searchParams.get('conversation');
    if (conversationId && conversations.length > 0) {
      const conversation = conversations.find(c => c.id === conversationId);
      if (conversation) {
        handleSelectConversation(conversation);
      }
    }
  }, [searchParams, conversations]);

  useEffect(() => {
    const filtered = conversations.filter(conv => 
      conv.other_user.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conv.products?.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conv.last_message?.content.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredConversations(filtered);
  }, [conversations, searchQuery]);

  const setupRealtimeSubscription = () => {
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }

    const channelName = `user_conversations_${user?.id}_${Date.now()}`;
    channelRef.current = supabase
      .channel(channelName)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'conversations'
      }, () => {
        fetchConversations();
        fetchUnreadCounts();
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'messages'
      }, () => {
        fetchConversations(); 
        fetchUnreadCounts();
      })
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'profiles'
      }, () => {
        fetchConversations();
      })
      .subscribe();
  };

  const fetchConversations = async () => {
    if (!user) return;
    
    try {
      setIsLoading(true);
      const { data: conversationsData, error: conversationsError } = await supabase
        .from('conversations')
        .select(`
          id,
          product_id,
          buyer_id,
          seller_id,
          created_at,
          updated_at,
          products (
            id,
            title,
            image_url,
            price
          )
        `)
        .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
        .order('updated_at', { ascending: false });

      if (conversationsError) throw conversationsError;

      const enrichedConversations = await Promise.all(
        (conversationsData || []).map(async conversation => {
          const otherUserId = conversation.buyer_id === user.id 
            ? conversation.seller_id 
            : conversation.buyer_id;

          // Get other user's profile with privacy settings
          const { data: profileData } = await supabase
            .from('profiles')
            .select('id, full_name, avatar_url, is_online, last_seen, last_seen_visible')
            .eq('id', otherUserId)
            .single();

          // Get last message with read status
          const { data: lastMessageData } = await supabase
            .from('messages')
            .select('content, created_at, sender_id, is_read, read_at')
            .eq('conversation_id', conversation.id)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle();

          // Legacy unread count (kept for fallback)
          const { count: unreadCount } = await supabase
            .from('messages')
            .select('*', { count: 'exact', head: true })
            .eq('conversation_id', conversation.id)
            .eq('receiver_id', user.id)
            .is('read_at', null);

          return {
            ...conversation,
            other_user: profileData || {
              id: otherUserId,
              full_name: 'Unknown User',
              avatar_url: null,
              is_online: false,
              last_seen: null,
              last_seen_visible: true
            },
            last_message: lastMessageData || undefined,
            unread_count: unreadCount || 0,
            is_online: profileData?.is_online || false
          };
        })
      );

      setConversations(enrichedConversations);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      toast({
        title: "Error",
        description: "Failed to load conversations. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectConversation = async (conversation: Conversation) => {
    setSelectedConversation(conversation);
    setDrawerOpen(false);
    
    // On mobile, hide conversation list when a chat is selected
    if (isMobile) {
      setShowConversationList(false);
    }
    
    // Mark conversation as read when opened
    await markConversationAsRead(conversation.id);
  };

  const handleBackToConversations = () => {
    if (isMobile) {
      setShowConversationList(true);
      setSelectedConversation(undefined);
    }
  };

  const ConversationDrawer = () => (
    <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
      <DrawerTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="p-2 h-auto touch-manipulation"
        >
          <MessageCircle className="h-5 w-5" />
        </Button>
      </DrawerTrigger>
      <DrawerContent className="h-[80vh]">
        <div className="flex flex-col h-full">
          <div className="p-4 border-b bg-white sticky top-0 z-10">
            <h3 className="font-semibold text-lg mb-3">Recent Chats</h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input 
                placeholder="Search conversations..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-10" 
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            <ConversationList 
              conversations={filteredConversations}
              selectedConversationId={selectedConversation?.id}
              onSelectConversation={handleSelectConversation}
              isLoading={isLoading}
              unreadCounts={unreadCounts}
            />
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );

  return (
    <div className="flex flex-col bg-slate-50 h-screen overflow-hidden">
      {/* Mobile View */}
      {isMobile ? (
        <>
          {/* Mobile Header - Only show when on conversation list */}
          {showConversationList && (
            <div className="bg-white border-b px-4 py-3 flex items-center justify-between shrink-0 sticky top-0 z-20 shadow-sm"
            style={{
              paddingTop: 'max(12px, env(safe-area-inset-top))'
            }}>
              <div className="flex items-center justify-between w-full">
                <div className="flex-1">
                  <h1 className="text-xl font-bold text-slate-900">Messages</h1>
                  <p className="text-sm text-slate-600">Chat with buyers and sellers</p>
                </div>
              </div>
            </div>
          )}

          {/* Conversation List (Mobile) */}
          {showConversationList && (
            <div className="flex-1 bg-white flex flex-col overflow-hidden">
              <div className="p-4 border-b bg-white sticky top-0 z-10">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input 
                    placeholder="Search conversations..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 h-10" 
                  />
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto">
                <ConversationList 
                  conversations={filteredConversations}
                  selectedConversationId={selectedConversation?.id}
                  onSelectConversation={handleSelectConversation}
                  isLoading={isLoading}
                  unreadCounts={unreadCounts}
                />
              </div>
            </div>
          )}

          {/* Chat Area (Mobile) */}
          {!showConversationList && selectedConversation && (
            <div className="flex-1 flex flex-col">
              <ChatArea 
                conversation={selectedConversation} 
                onBackToConversations={handleBackToConversations}
              />
            </div>
          )}

          {/* Empty State (Mobile) */}
          {!showConversationList && !selectedConversation && (
            <div className="flex-1 flex items-center justify-center p-8">
              <div className="text-center">
                <p className="text-slate-500 mb-4">No conversation selected</p>
                <Button 
                  variant="outline" 
                  onClick={() => setShowConversationList(true)}
                  className="gap-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Conversations
                </Button>
              </div>
            </div>
          )}
        </>
      ) : (
        /* Desktop View - Fixed Layout with Independent Scrolling */
        <div className="flex flex-col h-screen overflow-hidden">
          {/* Desktop Header - Fixed at top */}
          <div className="bg-white border-b px-4 py-4 flex items-center justify-between shrink-0 z-10">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Messages</h1>
              <p className="text-slate-600">Chat with buyers and sellers</p>
            </div>
            
            <div className="flex items-center gap-2">
              <Link to="/account/settings">
                <Button variant="ghost" size="sm">
                  <Settings className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Desktop Main Content - Two Independent Panels */}
          <div className="flex flex-1 overflow-hidden">
            {/* Left Panel - Fixed Width, Independent Scrolling */}
            <div className="w-80 bg-white border-r flex flex-col shrink-0 overflow-hidden">
              {/* Search Header - Fixed */}
              <div className="p-4 border-b shrink-0">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input 
                    placeholder="Search conversations..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10" 
                  />
                </div>
              </div>
              
              {/* Conversation List - Scrollable */}
              <div className="flex-1 overflow-y-auto">
                <ConversationList 
                  conversations={filteredConversations}
                  selectedConversationId={selectedConversation?.id}
                  onSelectConversation={handleSelectConversation}
                  isLoading={isLoading}
                  unreadCounts={unreadCounts}
                />
              </div>
            </div>

            {/* Right Panel - Chat Area with Independent Scrolling */}
            <div className="flex-1 overflow-hidden">
              <ChatArea conversation={selectedConversation} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Messages;
