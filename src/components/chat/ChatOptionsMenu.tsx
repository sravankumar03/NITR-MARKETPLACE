
import React, { useState } from 'react';
import { MoreVertical, Trash2, UserX, MessageSquareX } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import MessageDeleteDialog from './MessageDeleteDialog';
import { useMessageDeletion } from '@/hooks/useMessageDeletion';

interface ChatOptionsMenuProps {
  conversationId: string;
  otherUserId: string;
  currentUserId: string;
  onClearChat: () => void;
  onBlockUser: () => void;
  onToggleSelectMode: () => void;
  isSelectMode: boolean;
}

const ChatOptionsMenu: React.FC<ChatOptionsMenuProps> = ({
  conversationId,
  otherUserId,
  currentUserId,
  onClearChat,
  onBlockUser,
  onToggleSelectMode,
  isSelectMode
}) => {
  const { toast } = useToast();
  const [showClearDialog, setShowClearDialog] = useState(false);
  const [showBlockDialog, setShowBlockDialog] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const { clearEntireChat, isDeleting } = useMessageDeletion(currentUserId);

  const handleClearChatConfirm = async (deleteType: 'for_me' | 'for_both') => {
    const success = await clearEntireChat(conversationId, deleteType);
    if (success) {
      onClearChat();
    }
  };

  const handleBlockUser = async () => {
    setIsProcessing(true);
    try {
      // Add user to blocked list
      const { error } = await supabase
        .from('blocked_users')
        .insert({
          blocker_id: currentUserId,
          blocked_id: otherUserId
        });

      if (error) throw error;

      toast({
        title: "User Blocked",
        description: "This user has been blocked and cannot contact you.",
      });

      onBlockUser();
    } catch (error) {
      console.error('Error blocking user:', error);
      toast({
        title: "Error",
        description: "Failed to block user. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
      setShowBlockDialog(false);
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={onToggleSelectMode}>
            <MessageSquareX className="h-4 w-4 mr-2" />
            {isSelectMode ? 'Exit Select Mode' : 'Select Messages'}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem 
            onClick={() => setShowClearDialog(true)}
            className="text-orange-600 focus:text-orange-600"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Clear Entire Chat
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => setShowBlockDialog(true)}
            className="text-red-600 focus:text-red-600"
          >
            <UserX className="h-4 w-4 mr-2" />
            Block User
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Clear Chat Dialog */}
      <MessageDeleteDialog
        isOpen={showClearDialog}
        onClose={() => setShowClearDialog(false)}
        onConfirm={handleClearChatConfirm}
        messageCount={0} // Will be handled by the deletion logic
        canDeleteForBoth={true}
      />

      {/* Block User Confirmation Dialog */}
      <AlertDialog open={showBlockDialog} onOpenChange={setShowBlockDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Block This User?</AlertDialogTitle>
            <AlertDialogDescription>
              This user will no longer be able to send you messages or view your listings. 
              You can unblock them later from your account settings.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleBlockUser}
              disabled={isProcessing}
              className="bg-red-600 hover:bg-red-700"
            >
              {isProcessing ? 'Blocking...' : 'Block User'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default ChatOptionsMenu;
