
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Heart, HeartOff, Package, Eye, ExternalLink, Search, SortAsc } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface WatchlistItem {
  id: string;
  product_id: string;
  created_at: string;
  products: {
    id: string;
    title: string;
    price: number;
    image_url?: string;
    status: string;
    condition: string;
    views_count: number;
    created_at: string;
    categories?: {
      name: string;
    };
  };
}

type SortType = 'newest' | 'oldest' | 'price_low' | 'price_high' | 'title';

const Watchlist = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [watchlistItems, setWatchlistItems] = useState<WatchlistItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<WatchlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortType>('newest');

  useEffect(() => {
    if (user) {
      fetchWatchlist();
    }
  }, [user]);

  useEffect(() => {
    filterAndSortItems();
  }, [watchlistItems, searchQuery, sortBy]);

  const fetchWatchlist = async () => {
    if (!user) return;
    
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('watchlist')
        .select(`
          id,
          product_id,
          created_at,
          products (
            id,
            title,
            price,
            image_url,
            status,
            condition,
            views_count,
            created_at,
            categories (
              name
            )
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setWatchlistItems(data || []);
    } catch (error) {
      console.error('Error fetching watchlist:', error);
      toast({
        title: "Error loading watchlist",
        description: "Failed to load your saved items. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filterAndSortItems = () => {
    let filtered = watchlistItems;

    // Apply search filter
    if (searchQuery.trim()) {
      filtered = filtered.filter(item =>
        item.products.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.products.categories?.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case 'oldest':
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'price_low':
          return a.products.price - b.products.price;
        case 'price_high':
          return b.products.price - a.products.price;
        case 'title':
          return a.products.title.localeCompare(b.products.title);
        default:
          return 0;
      }
    });

    setFilteredItems(filtered);
  };

  const handleRemoveFromWatchlist = async (watchlistId: string, productTitle: string) => {
    try {
      const { error } = await supabase
        .from('watchlist')
        .delete()
        .eq('id', watchlistId);

      if (error) throw error;

      setWatchlistItems(prev => prev.filter(item => item.id !== watchlistId));
      toast({
        title: "💔 Removed from watchlist",
        description: `"${productTitle}" has been removed from your saved items.`,
      });
    } catch (error) {
      console.error('Error removing from watchlist:', error);
      toast({
        title: "Error",
        description: "Failed to remove item from watchlist.",
        variant: "destructive",
      });
    }
  };

  if (!user) {
    return (
      <div className="animate-slide-up text-center py-20">
        <h1 className="text-3xl font-bold text-slate-900 mb-4">Please Login</h1>
        <p className="text-lg text-slate-600 mb-8">You need to be logged in to view your watchlist.</p>
        <Button onClick={() => navigate('/login')} size="lg">
          Login to Continue
        </Button>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800 border-green-200';
      case 'sold': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'reserved': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getConditionLabel = (condition: string) => {
    const labels = {
      'new': 'New',
      'like_new': 'Like New',
      'good': 'Good',
      'fair': 'Fair',
      'poor': 'Poor'
    };
    return labels[condition as keyof typeof labels] || condition;
  };

  const stats = {
    total: watchlistItems.length,
    available: watchlistItems.filter(item => item.products.status === 'available').length,
    totalValue: watchlistItems
      .filter(item => item.products.status === 'available')
      .reduce((sum, item) => sum + item.products.price, 0)
  };

  return (
    <div className="animate-slide-up min-h-screen bg-gradient-to-br from-pink-50 to-rose-100">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div>
              <h1 className="text-4xl font-bold text-slate-900 mb-2">
                ❤️ My Watchlist
              </h1>
              <p className="text-lg text-slate-600">
                Keep track of items you're interested in
              </p>
              {/* Quick Stats */}
              <div className="flex flex-wrap gap-4 mt-4">
                <div className="bg-pink-50 px-4 py-2 rounded-lg">
                  <span className="text-sm text-pink-600 font-medium">
                    {stats.total} Saved Items
                  </span>
                </div>
                <div className="bg-green-50 px-4 py-2 rounded-lg">
                  <span className="text-sm text-green-600 font-medium">
                    {stats.available} Available
                  </span>
                </div>
                <div className="bg-blue-50 px-4 py-2 rounded-lg">
                  <span className="text-sm text-blue-600 font-medium">
                    ₹{stats.totalValue.toLocaleString()} Total Value
                  </span>
                </div>
              </div>
            </div>
            <Button onClick={() => navigate('/explore')} size="lg" className="shadow-lg">
              <Search className="h-5 w-5 mr-2" />
              Browse More Items
            </Button>
          </div>
        </div>

        {/* Controls Section */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
            {/* Search Bar */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search your saved items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              />
            </div>

            {/* Sort Controls */}
            <div className="flex items-center gap-3">
              <SortAsc className="h-4 w-4 text-slate-500" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortType)}
                className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              >
                <option value="newest">Recently Added</option>
                <option value="oldest">Oldest First</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
                <option value="title">Title A-Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Watchlist Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, index) => (
              <Card key={index} className="animate-pulse">
                <CardContent className="p-4">
                  <div className="bg-slate-200 aspect-square rounded-xl mb-4"></div>
                  <div className="space-y-3">
                    <div className="bg-slate-200 h-4 rounded"></div>
                    <div className="bg-slate-200 h-4 rounded w-3/4"></div>
                    <div className="bg-slate-200 h-4 rounded w-1/2"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg text-center py-16">
            <Heart className="mx-auto h-16 w-16 text-slate-400 mb-4" />
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
              {searchQuery ? 'No items match your search' : 'Your watchlist is empty'}
            </h3>
            <p className="text-slate-600 mb-6 max-w-md mx-auto">
              {searchQuery 
                ? 'Try adjusting your search terms or browse more items.'
                : 'Start exploring the marketplace and save items you\'re interested in!'
              }
            </p>
            <Button onClick={() => navigate('/explore')} size="lg">
              {searchQuery ? 'Clear Search & Browse' : 'Start Exploring'}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredItems.map((item) => (
              <Card 
                key={item.id} 
                className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-2 bg-white border-0 shadow-md cursor-pointer"
                onClick={() => navigate(`/product/${item.product_id}`)}
              >
                <CardContent className="p-0">
                  {/* Image Section */}
                  <div className="aspect-square bg-gradient-to-br from-slate-100 to-slate-200 rounded-t-xl flex items-center justify-center overflow-hidden relative">
                    {item.products.image_url ? (
                      <img 
                        src={item.products.image_url} 
                        alt={item.products.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    ) : (
                      <Package className="h-12 w-12 text-slate-400" />
                    )}
                    <div className="absolute top-3 right-3">
                      <Badge className={`${getStatusColor(item.products.status)} font-medium`}>
                        {item.products.status}
                      </Badge>
                    </div>
                    <div className="absolute top-3 left-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 bg-white/90 hover:bg-white"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveFromWatchlist(item.id, item.products.title);
                        }}
                      >
                        <HeartOff className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                    <div className="absolute bottom-3 left-3">
                      <div className="bg-black/70 text-white px-2 py-1 rounded-md text-xs flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        {item.products.views_count || 0}
                      </div>
                    </div>
                  </div>
                  
                  {/* Content Section */}
                  <div className="p-4 space-y-3">
                    <div>
                      <h3 className="font-semibold text-slate-900 line-clamp-2 mb-1 group-hover:text-pink-600 transition-colors">
                        {item.products.title}
                      </h3>
                      <p className="text-2xl font-bold text-pink-600">
                        ₹{item.products.price.toLocaleString()}
                      </p>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm text-slate-600">
                      <span className="bg-slate-100 px-2 py-1 rounded-md">
                        {item.products.categories?.name || 'Other'}
                      </span>
                      <span className="bg-slate-100 px-2 py-1 rounded-md">
                        {getConditionLabel(item.products.condition)}
                      </span>
                    </div>
                    
                    <div className="text-xs text-slate-500">
                      Saved {new Date(item.created_at).toLocaleDateString()}
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="flex gap-2 pt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/product/${item.product_id}`);
                        }}
                        className="flex-1 hover:bg-pink-50 hover:text-pink-600 hover:border-pink-300"
                      >
                        <ExternalLink className="h-4 w-4 mr-1" />
                        View Item
                      </Button>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveFromWatchlist(item.id, item.products.title);
                        }}
                        className="text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-300"
                      >
                        <HeartOff className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Watchlist;
