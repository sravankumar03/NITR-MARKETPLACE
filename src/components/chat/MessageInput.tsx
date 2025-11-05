
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { useMessageInput } from '@/hooks/useMessageInput';
import EmojiPicker from './EmojiPicker';
import ImageUpload from './ImageUpload';

interface MessageInputProps {
  newMessage: string;
  setNewMessage: (message: string) => void;
  onSendMessage: (imageFile?: File) => void;
  isSending: boolean;
  onTyping?: () => void;
  onStopTyping?: () => void;
}

const MessageInput = ({ 
  newMessage, 
  setNewMessage, 
  onSendMessage, 
  isSending,
  onTyping,
  onStopTyping
}: MessageInputProps) => {
  const isMobile = useIsMobile();
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const MAX_MESSAGE_LENGTH = 1000;

  const {
    message,
    charCount,
    textareaRef,
    handleInputChange,
    insertEmoji,
    resetInput,
    focusInput
  } = useMessageInput({
    onTyping,
    onStopTyping,
    maxLength: MAX_MESSAGE_LENGTH,
    isMobile
  });

  // Sync with parent component
  React.useEffect(() => {
    setNewMessage(message);
  }, [message, setNewMessage]);

  React.useEffect(() => {
    if (newMessage !== message) {
      // Handle external updates to newMessage
    }
  }, [newMessage, message]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if ((newMessage.trim() || selectedImage) && newMessage.length <= MAX_MESSAGE_LENGTH) {
        handleSendMessage();
      }
    }
  };

  const handleImageSelect = (file: File) => {
    setSelectedImage(file);
    
    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
  };

  const handleSendMessage = async () => {
    if ((!newMessage.trim() && !selectedImage) || newMessage.length > MAX_MESSAGE_LENGTH) return;
    
    // Send the message with the image file
    onSendMessage(selectedImage || undefined);
    
    // Reset form
    resetInput();
    setSelectedImage(null);
    setImagePreview(null);
    
    // Automatically focus the textarea after sending message
    focusInput();
  };

  const isOverLimit = charCount > MAX_MESSAGE_LENGTH;
  const isNearLimit = charCount > MAX_MESSAGE_LENGTH * 0.8;
  const canSend = (newMessage.trim() || selectedImage) && !isOverLimit && !isSending;

  return (
    <div 
      className={`border-t bg-white z-30 ${isMobile ? 'p-3' : 'p-4'}`}
      style={{
        paddingBottom: isMobile ? 'max(12px, env(safe-area-inset-bottom))' : '16px'
      }}
    >
      <ImageUpload
        selectedImage={selectedImage}
        imagePreview={imagePreview}
        onImageSelect={handleImageSelect}
        onImageRemove={removeImage}
        disabled={isSending}
        isMobile={isMobile}
      />

      {/* Input Container */}
      <div 
        className={`flex items-end gap-2 bg-white border-2 border-slate-200 rounded-3xl shadow-sm focus-within:border-primary transition-colors ${
          isMobile ? 'p-2' : 'p-3'
        }`}
      >
        {/* Text Input */}
        <div className="flex-1 relative">
          <Textarea
            ref={textareaRef}
            placeholder="Type your message..."
            value={newMessage}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            disabled={isSending}
            className={`resize-none border-0 bg-transparent p-2 pr-8 focus:ring-0 focus:outline-none placeholder:text-slate-400 ${
              isMobile ? 'min-h-[36px] max-h-[100px] text-base' : 'min-h-[40px] max-h-[120px]'
            } ${isOverLimit ? 'text-red-500' : ''}`}
            rows={1}
            style={{
              fontSize: isMobile ? '16px' : '14px', // Prevent zoom on iOS
            }}
          />
          
          {/* Character Counter */}
          {(isNearLimit || isOverLimit) && (
            <div className={`absolute bottom-1 right-2 text-xs ${
              isOverLimit ? 'text-red-500' : 'text-yellow-500'
            }`}>
              {charCount}/{MAX_MESSAGE_LENGTH}
            </div>
          )}
        </div>

        <EmojiPicker 
          onEmojiSelect={insertEmoji}
          disabled={isSending}
          isMobile={isMobile}
        />
        
        {/* Send Button */}
        <Button 
          onClick={handleSendMessage} 
          disabled={!canSend}
          size="sm"
          className={`bg-primary hover:bg-primary/90 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-full flex-shrink-0 transition-all duration-200 touch-manipulation ${
            isMobile ? 'h-9 w-9 p-0' : 'h-10 w-10 p-0'
          } ${canSend ? 'scale-100' : 'scale-95'}`}
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default MessageInput;
