
import React from 'react';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

interface ExploreSearchProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  onSearch?: () => void;
}

const ExploreSearch: React.FC<ExploreSearchProps> = ({ 
  searchTerm, 
  onSearchChange, 
  onSearch 
}) => {
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && onSearch) {
      onSearch();
    }
  };

  return (
    <div className="relative max-w-2xl mx-auto">
      <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 h-5 w-5" />
      <Input
        placeholder="Search by name, category, or keywords..."
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        onKeyPress={handleKeyPress}
        className="pl-12 h-14 text-lg bg-white/80 backdrop-blur-sm border-slate-200 rounded-2xl shadow-soft focus:shadow-soft-lg transition-all duration-300"
      />
    </div>
  );
};

export default ExploreSearch;
