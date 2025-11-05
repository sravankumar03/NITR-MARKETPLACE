
import React from 'react';
import { MessageCircle } from 'lucide-react';

const EmptyChatState = () => {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center">
        <MessageCircle className="mx-auto h-12 w-12 text-slate-400 mb-4" />
        <h3 className="text-lg font-medium text-slate-900 mb-2">Select a conversation</h3>
        <p className="text-slate-600">
          Choose a chat from the sidebar to view messages
        </p>
      </div>
    </div>
  );
};

export default EmptyChatState;
