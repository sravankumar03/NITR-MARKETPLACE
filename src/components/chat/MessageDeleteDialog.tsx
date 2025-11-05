
import React, { useState } from 'react';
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

interface MessageDeleteDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (deleteType: 'for_me' | 'for_both') => void;
  messageCount: number;
  canDeleteForBoth: boolean;
}

const MessageDeleteDialog: React.FC<MessageDeleteDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  messageCount,
  canDeleteForBoth
}) => {
  const [deleteType, setDeleteType] = useState<'for_me' | 'for_both'>('for_me');

  const handleConfirm = () => {
    onConfirm(deleteType);
    onClose();
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Messages</AlertDialogTitle>
          <AlertDialogDescription>
            How would you like to delete {messageCount} message(s)?
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        <div className="py-4 space-y-3">
          <div className="flex items-center space-x-2">
            <input
              type="radio"
              id="delete-for-me"
              name="delete-type"
              value="for_me"
              checked={deleteType === 'for_me'}
              onChange={(e) => setDeleteType(e.target.value as 'for_me')}
              className="h-4 w-4"
            />
            <label htmlFor="delete-for-me" className="text-sm">
              <strong>Delete for Me</strong> - Remove from your chat view only
            </label>
          </div>
          
          {canDeleteForBoth && (
            <div className="flex items-center space-x-2">
              <input
                type="radio"
                id="delete-for-both"
                name="delete-type"
                value="for_both"
                checked={deleteType === 'for_both'}
                onChange={(e) => setDeleteType(e.target.value as 'for_both')}
                className="h-4 w-4"
              />
              <label htmlFor="delete-for-both" className="text-sm">
                <strong>Delete for Both</strong> - Remove from both users' chat history
              </label>
            </div>
          )}
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction 
            onClick={handleConfirm}
            className="bg-red-600 hover:bg-red-700"
          >
            Delete Messages
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default MessageDeleteDialog;
