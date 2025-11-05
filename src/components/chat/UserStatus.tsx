
import React from 'react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

interface UserStatusProps {
  isOnline?: boolean;
  lastSeen?: string | null;
  lastSeenVisible?: boolean;
  className?: string;
}

const UserStatus = ({ 
  isOnline = false, 
  lastSeen, 
  lastSeenVisible = true,
  className 
}: UserStatusProps) => {
  // If privacy is disabled, only show offline
  if (!lastSeenVisible) {
    return (
      <span className={cn('text-slate-500', className)}>
        Offline
      </span>
    );
  }

  // If user is online, show online status
  if (isOnline) {
    return (
      <span className={cn('text-green-500 flex items-center gap-1', className)}>
        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
        Online
      </span>
    );
  }

  // If user has last seen timestamp, show it
  if (lastSeen) {
    const lastSeenDate = new Date(lastSeen);
    const now = new Date();
    const diffInMinutes = (now.getTime() - lastSeenDate.getTime()) / (1000 * 60);
    
    let timeText;
    if (diffInMinutes < 1) {
      timeText = 'Just now';
    } else if (diffInMinutes < 60) {
      timeText = `${Math.floor(diffInMinutes)}m ago`;
    } else if (diffInMinutes < 1440) { // less than 24 hours
      timeText = `${Math.floor(diffInMinutes / 60)}h ago`;
    } else {
      timeText = formatDistanceToNow(lastSeenDate, { addSuffix: true });
    }
    
    return (
      <span className={cn('text-slate-500', className)}>
        {timeText}
      </span>
    );
  }

  // Default to offline
  return (
    <span className={cn('text-slate-500', className)}>
      Offline
    </span>
  );
};

export default UserStatus;
