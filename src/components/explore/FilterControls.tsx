
import React from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Filter, Grid2X2, LayoutList, X } from 'lucide-react';

interface Category {
  id: string;
  name: string;
}

interface FilterControlsProps {
  categories: Category[];
  selectedCategory: string;
  selectedHostel: string;
  onCategoryChange: (category: string) => void;
  onHostelChange: (hostel: string) => void;
  onClearCategoryFilter: () => void;
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
  showFilters: boolean;
  onToggleFilters: () => void;
  isFiltered: boolean;
}

const hostels = [
  'All Hostels',
  'SSB',
  'MV', 
  'GDB',
  'DBA',
  'MSS',
  'HB',
  'SD',
  'VS',
  'CVR',
  'KMS',
  'BFF'
];

// Standardized category list
const standardizedCategories = [
  'All Categories',
  'Books & Stationery',
  'Clothing & Fashion',
  'Cycles & Vehicles',
  'Electronics',
  'Food & Snacks',
  'Furniture & Decor',
  'Sports & Fitness',
  'Train Tickets',
  'Movie Tickets',
  'Others'
];

const FilterControls: React.FC<FilterControlsProps> = ({
  categories,
  selectedCategory,
  selectedHostel,
  onCategoryChange,
  onHostelChange,
  onClearCategoryFilter,
  viewMode,
  onViewModeChange,
  showFilters,
  onToggleFilters,
  isFiltered
}) => {
  const handleHostelChange = (hostel: string) => {
    console.log('Hostel changed to:', hostel);
    onHostelChange(hostel);
  };

  return (
    <>
      {/* Filters and View Toggle */}
      <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant={showFilters ? "default" : "outline"}
            onClick={onToggleFilters}
            className="lg:hidden"
          >
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === 'grid' ? "default" : "outline"}
            size="sm"
            onClick={() => onViewModeChange('grid')}
          >
            <Grid2X2 className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? "default" : "outline"}
            size="sm"
            onClick={() => onViewModeChange('list')}
          >
            <LayoutList className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Filter Dropdowns */}
      <div className={`grid lg:grid-cols-2 gap-4 transition-all duration-300 ${showFilters || (typeof window !== 'undefined' && window.innerWidth >= 1024) ? 'block' : 'hidden lg:block'}`}>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Category</label>
          <Select value={selectedCategory} onValueChange={onCategoryChange}>
            <SelectTrigger className="bg-white/80 backdrop-blur-sm border-slate-200 rounded-xl h-12">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-white z-50">
              {standardizedCategories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Hostel</label>
          <Select value={selectedHostel} onValueChange={handleHostelChange}>
            <SelectTrigger className="bg-white/80 backdrop-blur-sm border-slate-200 rounded-xl h-12">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-white z-50">
              {hostels.map((hostel) => (
                <SelectItem key={hostel} value={hostel}>
                  {hostel}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Filter Chips - Moved below filter dropdowns */}
      {isFiltered && (
        <div className="flex flex-wrap gap-2 justify-start">
          {selectedCategory !== 'All Categories' && (
            <Badge 
              variant="secondary" 
              className="px-3 py-1.5 text-sm bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 transition-colors cursor-pointer animate-scale-in rounded-full"
              onClick={onClearCategoryFilter}
            >
              Filtered by: {selectedCategory}
              <X className="h-3 w-3 ml-2 hover:bg-primary/30 rounded-full p-0.5" />
            </Badge>
          )}
          {selectedHostel !== 'All Hostels' && (
            <Badge 
              variant="secondary" 
              className="px-3 py-1.5 text-sm bg-indigo-100 text-indigo-700 border border-indigo-200 hover:bg-indigo-200 transition-colors cursor-pointer animate-scale-in rounded-full"
              onClick={() => handleHostelChange('All Hostels')}
            >
              Hostel: {selectedHostel}
              <X className="h-3 w-3 ml-2 hover:bg-indigo-300 rounded-full p-0.5" />
            </Badge>
          )}
        </div>
      )}
    </>
  );
};

export default FilterControls;
