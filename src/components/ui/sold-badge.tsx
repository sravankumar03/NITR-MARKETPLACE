import React from 'react';
import { Badge } from '@/components/ui/badge';
interface SoldBadgeProps {
  className?: string;
}
const SoldBadge = ({
  className = ""
}: SoldBadgeProps) => {
  return <div className={`absolute top-2 right-2 z-10 ${className}`}>
      
    </div>;
};
export default SoldBadge;