
import React, { useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MessageDeleteDialog from './MessageDeleteDialog';
import { useMessageDeletion } from '@/hooks/useMessageDeletion';

interface MessageSelectActionsProps {
  selectedMessages: string[];
  onClearSelection: () => void;
  onDeleteComplete: () => void;
  currentUserId: string;
}

const MessageSelectActions: React.FC<MessageSelectActionsProps> = ({
  selectedMessages,
  onClearSelection,
  onDeleteComplete,
  currentUserId
}) => {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const { deleteMessages, isDeleting } = useMessageDeletion(currentUserId);

  const handleDeleteConfirm = async (deleteType: 'for_me' | 'for_both') => {
    const success = await deleteMessages(selectedMessages, deleteType);
    if (success) {
      onDeleteComplete();
    }
  };

  // For now, we'll assume user can delete for both if they're the sender
  // This will be refined based on actual message data
  const canDeleteForBoth = true;

  if (selectedMessages.length === 0) return null;

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-4 z-50">
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearSelection}
              className="h-8 w-8 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium">
              {selectedMessages.length} message(s) selected
            </span>
          </div>
          
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setShowDeleteDialog(true)}
            className="gap-2"
            disabled={isDeleting}
          >
            <Trash2 className="h-4 w-4" />
            {isDeleting ? 'Deleting...' : 'Delete Selected'}
          </Button>
        </div>
      </div>

      <MessageDeleteDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDeleteConfirm}
        messageCount={selectedMessages.length}
        canDeleteForBoth={canDeleteForBoth}
      />
    </>
  );
};

export default MessageSelectActions;
