
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useProductFiltering } from '@/hooks/useProductFiltering';
import ExploreHeader from '@/components/explore/ExploreHeader';
import ExploreSearch from '@/components/explore/ExploreSearch';
import FilterControls from '@/components/explore/FilterControls';
import ExploreContent from '@/components/explore/ExploreContent';

const Explore = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);

  const {
    products: filteredProducts,
    categories,
    searchTerm,
    setSearchTerm,
    selectedCategory,
    selectedHostel,
    setSelectedHostel,
    isLoading,
    isFiltered,
    handleCategoryChange,
    clearCategoryFilter,
    handleSearch
  } = useProductFiltering();

  useEffect(() => {
    if (user) {
      fetchWatchlist();
    }
  }, [user]);

  const fetchWatchlist = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('watchlist')
        .select('product_id')
        .eq('user_id', user.id);

      if (error) throw error;
      setWatchlist(data?.map(item => item.product_id) || []);
    } catch (error) {
      console.error('Error fetching watchlist:', error);
    }
  };

  const toggleWatchlist = async (productId: string) => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please login to add items to your watchlist.",
        variant: "destructive",
      });
      return;
    }

    try {
      const isInWatchlist = watchlist.includes(productId);

      if (isInWatchlist) {
        const { error } = await supabase
          .from('watchlist')
          .delete()
          .eq('user_id', user.id)
          .eq('product_id', productId);

        if (error) throw error;
        setWatchlist(prev => prev.filter(id => id !== productId));
        
        toast({
          title: "Removed from Watchlist",
          description: "Item removed from your watchlist.",
        });
      } else {
        const { error } = await supabase
          .from('watchlist')
          .insert({
            user_id: user.id,
            product_id: productId
          });

        if (error) throw error;
        setWatchlist(prev => [...prev, productId]);
        
        toast({
          title: "Added to Watchlist",
          description: "Item added to your watchlist.",
        });
      }
    } catch (error) {
      console.error('Error updating watchlist:', error);
      toast({
        title: "Error",
        description: "Failed to update watchlist. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleClearAllFilters = () => {
    setSearchTerm('');
    handleCategoryChange('All Categories');
    setSelectedHostel('All Hostels');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50/50 via-white to-indigo-50/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <ExploreHeader productCount={filteredProducts.length} />

        <ExploreSearch 
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onSearch={handleSearch}
        />

        <FilterControls
          categories={categories}
          selectedCategory={selectedCategory}
          selectedHostel={selectedHostel}
          onCategoryChange={handleCategoryChange}
          onHostelChange={setSelectedHostel}
          onClearCategoryFilter={clearCategoryFilter}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          showFilters={showFilters}
          onToggleFilters={() => setShowFilters(!showFilters)}
          isFiltered={isFiltered}
        />

        <ExploreContent
          isLoading={isLoading}
          products={filteredProducts}
          viewMode={viewMode}
          watchlist={watchlist}
          onToggleWatchlist={toggleWatchlist}
          user={user}
          onClearAllFilters={handleClearAllFilters}
        />
      </div>
    </div>
  );
};

export default Explore;
