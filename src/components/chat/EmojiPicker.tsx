
import React from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Smile } from 'lucide-react';

interface EmojiPickerProps {
  onEmojiSelect: (emoji: string) => void;
  disabled?: boolean;
  isMobile?: boolean;
}

const commonEmojis = [
  '😀', '😂', '😍', '🥰', '😊', '😎', '🤔', '😅',
  '👍', '👎', '👌', '🙏', '💯', '🔥', '❤️', '💚',
  '😢', '😭', '😤', '😴', '🤗', '🎉', '✨', '⭐',
  '💪', '🎯', '🚀', '💡', '🎊', '🌟', '💝', '🎁'
];

const EmojiPicker = ({ onEmojiSelect, disabled, isMobile }: EmojiPickerProps) => {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={`text-slate-500 hover:text-primary hover:bg-primary/10 rounded-full flex-shrink-0 touch-manipulation transition-colors ${
            isMobile ? 'h-9 w-9 p-0' : 'h-10 w-10 p-0'
          }`}
          type="button"
          disabled={disabled}
        >
          <Smile className="h-5 w-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className={`p-3 ${isMobile ? 'w-80' : 'w-96'}`} side="top">
        <div className={`grid gap-2 max-h-48 overflow-y-auto ${
          isMobile ? 'grid-cols-6' : 'grid-cols-8'
        }`}>
          {commonEmojis.map((emoji, index) => (
            <Button
              key={index}
              variant="ghost"
              size="sm"
              className={`p-0 text-xl hover:bg-slate-100 rounded-lg touch-manipulation ${
                isMobile ? 'h-12 w-12' : 'h-10 w-10'
              }`}
              onClick={() => onEmojiSelect(emoji)}
            >
              {emoji}
            </Button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default EmojiPicker;
