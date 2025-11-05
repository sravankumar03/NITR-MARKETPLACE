
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, Package, ExternalLink } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';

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
    categories?: {
      name: string;
    };
  };
}

const WatchlistPanel = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchWatchlist();
      setupRealtimeSubscription();
    }
  }, [user]);

  const fetchWatchlist = async () => {
    if (!user) return;

    try {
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
            categories (
              name
            )
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) throw error;
      setWatchlist(data || []);
    } catch (error) {
      console.error('Error fetching watchlist:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const setupRealtimeSubscription = () => {
    if (!user) return;

    const channel = supabase
      .channel('user_watchlist')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'watchlist',
          filter: `user_id=eq.${user.id}`
        },
        () => {
          fetchWatchlist();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const removeFromWatchlist = async (watchlistId: string) => {
    try {
      const { error } = await supabase
        .from('watchlist')
        .delete()
        .eq('id', watchlistId);

      if (error) throw error;
      
      setWatchlist(prev => prev.filter(item => item.id !== watchlistId));
      
      toast({
        title: "Removed from Watchlist",
        description: "Item removed from your watchlist.",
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

  if (isLoading) {
    return (
      <Card className="w-80">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5" />
            Your Watchlist
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[...Array(3)].map((_, index) => (
            <div key={index} className="animate-pulse flex items-center space-x-3">
              <div className="w-12 h-12 bg-slate-200 rounded-lg"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                <div className="h-3 bg-slate-200 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-80">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="flex items-center gap-2">
          <Heart className="h-5 w-5" />
          Your Watchlist
          <Badge variant="secondary">{watchlist.length}</Badge>
        </CardTitle>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/explore')}
        >
          View All
        </Button>
      </CardHeader>
      <CardContent className="max-h-96 overflow-y-auto">
        {watchlist.length === 0 ? (
          <div className="text-center py-8">
            <Heart className="mx-auto h-8 w-8 text-slate-400 mb-2" />
            <p className="text-sm text-slate-600 mb-2">No items in watchlist</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/explore')}
            >
              Browse Products
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {watchlist.map((item) => (
              <div
                key={item.id}
                className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center overflow-hidden">
                  {item.products.image_url ? (
                    <img 
                      src={item.products.image_url} 
                      alt={item.products.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Package className="h-6 w-6 text-slate-400" />
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium text-slate-900 truncate">
                    {item.products.title}
                  </h4>
                  <p className="text-sm font-medium text-primary">
                    ₹{item.products.price.toLocaleString()}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge
                      variant={item.products.status === 'available' ? 'default' : 'secondary'}
                      className="text-xs"
                    >
                      {item.products.status}
                    </Badge>
                    {item.products.categories && (
                      <span className="text-xs text-slate-500">
                        {item.products.categories.name}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate(`/product/${item.product_id}`)}
                    className="h-8 w-8 p-0"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFromWatchlist(item.id)}
                    className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
                  >
                    <Heart className="h-4 w-4 fill-current" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default WatchlistPanel;
