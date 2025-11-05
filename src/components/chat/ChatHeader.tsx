
import React from 'react';
import { Button } from '@/components/ui/button';
import { CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import UserStatus from './UserStatus';

interface ChatHeaderProps {
  conversation: {
    id: string;
    product_id: string;
    products: {
      id: string;
      title: string;
      image_url?: string;
      price: number;
    } | null;
    other_user: {
      id: string;
      full_name: string;
      avatar_url?: string;
      is_online?: boolean;
      last_seen?: string;
    };
  };
}

const ChatHeader = ({ conversation }: ChatHeaderProps) => {
  const navigate = useNavigate();

  return (
    <CardHeader className="border-b flex-row items-center justify-between py-4">
      <div className="flex items-center space-x-3">
        <Avatar>
          <AvatarImage src={conversation.other_user.avatar_url} />
          <AvatarFallback>
            {conversation.other_user.full_name.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div>
          <h3 className="font-semibold text-slate-900">
            {conversation.other_user.full_name}
          </h3>
          <div className="flex items-center gap-2">
            <p className="text-sm text-slate-600">
              About: {conversation.products?.title || 'Product no longer available'}
            </p>
            <UserStatus 
              isOnline={conversation.other_user.is_online}
              lastSeen={conversation.other_user.last_seen}
              className="text-xs"
            />
          </div>
        </div>
      </div>
      
      <Button
        variant="outline"
        size="sm"
        onClick={() => navigate(`/product/${conversation.product_id}`)}
        className="gap-2"
      >
        <ExternalLink className="h-4 w-4" />
        View Listing
      </Button>
    </CardHeader>
  );
};

export default ChatHeader;
