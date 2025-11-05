import { useState, useRef, useEffect } from 'react';

interface UseMessageInputProps {
  onTyping?: () => void;
  onStopTyping?: () => void;
  maxLength?: number;
  isMobile?: boolean;
}

export const useMessageInput = ({
  onTyping,
  onStopTyping,
  maxLength = 1000,
  isMobile = false
}: UseMessageInputProps) => {
  const [message, setMessage] = useState('');
  const [charCount, setCharCount] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleTyping = () => {
    if (!isTyping) {
      setIsTyping(true);
      onTyping?.();
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      onStopTyping?.();
    }, 1000);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    
    // Prevent input if it exceeds max length
    if (value.length > maxLength) {
      return;
    }
    
    setMessage(value);
    setCharCount(value.length);
    handleTyping();
    
    // Auto-resize textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const maxHeight = isMobile ? 100 : 120;
      const newHeight = Math.min(textareaRef.current.scrollHeight, maxHeight);
      textareaRef.current.style.height = newHeight + 'px';
    }
  };

  const insertEmoji = (emoji: string) => {
    const textarea = textareaRef.current;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newValue = message.substring(0, start) + emoji + message.substring(end);
      
      // Check if adding emoji would exceed limit
      if (newValue.length > maxLength) {
        return;
      }
      
      setMessage(newValue);
      setCharCount(newValue.length);
      
      // Set cursor position after emoji
      setTimeout(() => {
        textarea.setSelectionRange(start + emoji.length, start + emoji.length);
        textarea.focus();
      }, 0);
    }
  };

  const resetInput = () => {
    setMessage('');
    setCharCount(0);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    onStopTyping?.();
  };

  const focusInput = () => {
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
      }
    }, 50);
  };

  useEffect(() => {
    setCharCount(message.length);
  }, [message]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  return {
    message,
    setMessage,
    charCount,
    textareaRef,
    handleInputChange,
    insertEmoji,
    resetInput,
    focusInput
  };
};
