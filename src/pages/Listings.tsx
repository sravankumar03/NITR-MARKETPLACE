
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Plus, Package, Edit, Trash2, Eye, CheckCircle, Filter, SortAsc } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface Product {
  id: string;
  title: string;
  price: number;
  image_url?: string;
  status: 'available' | 'sold' | 'reserved';
  condition: string;
  pickup_location?: string;
  created_at: string;
  views_count: number;
  categories?: {
    name: string;
  };
}

type TabType = 'all' | 'available' | 'sold';
type SortType = 'newest' | 'oldest' | 'price_low' | 'price_high' | 'views';

const Listings = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [sortBy, setSortBy] = useState<SortType>('newest');

  useEffect(() => {
    if (user) {
      fetchUserProducts();
    }
  }, [user, sortBy]);

  const fetchUserProducts = async () => {
    try {
      setIsLoading(true);
      let query = supabase
        .from('products')
        .select(`
          id,
          title,
          price,
          image_url,
          status,
          condition,
          pickup_location,
          created_at,
          views_count,
          categories (
            name
          )
        `)
        .eq('seller_id', user?.id);

      // Apply sorting
      switch (sortBy) {
        case 'newest':
          query = query.order('created_at', { ascending: false });
          break;
        case 'oldest':
          query = query.order('created_at', { ascending: true });
          break;
        case 'price_low':
          query = query.order('price', { ascending: true });
          break;
        case 'price_high':
          query = query.order('price', { ascending: false });
          break;
        case 'views':
          query = query.order('views_count', { ascending: false });
          break;
      }

      const { data, error } = await query;
      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error('Error fetching user products:', error);
      toast({
        title: "Error loading listings",
        description: "Failed to load your listings. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm('Are you sure you want to delete this listing?')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId);

      if (error) throw error;

      setProducts(prev => prev.filter(p => p.id !== productId));
      toast({
        title: "✅ Listing deleted",
        description: "Your listing has been removed successfully.",
      });
    } catch (error) {
      console.error('Error deleting product:', error);
      toast({
        title: "Error deleting listing",
        description: "Failed to delete the listing. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleStatusChange = async (productId: string, newStatus: 'available' | 'sold' | 'reserved') => {
    try {
      const { error } = await supabase
        .from('products')
        .update({ status: newStatus })
        .eq('id', productId);

      if (error) throw error;

      setProducts(prev => prev.map(p => 
        p.id === productId ? { ...p, status: newStatus } : p
      ));

      toast({
        title: "✅ Status updated",
        description: `Listing marked as ${newStatus}.`,
      });
    } catch (error) {
      console.error('Error updating status:', error);
      toast({
        title: "Error updating status",
        description: "Failed to update the listing status.",
        variant: "destructive",
      });
    }
  };

  if (!user) {
    return (
      <div className="animate-slide-up text-center py-20">
        <h1 className="text-3xl font-bold text-slate-900 mb-4">Please Login</h1>
        <p className="text-lg text-slate-600 mb-8">You need to be logged in to view your listings.</p>
        <Button onClick={() => navigate('/login')} size="lg">
          Login to Continue
        </Button>
      </div>
    );
  }

  const filteredProducts = products.filter(product => {
    if (activeTab === 'all') return true;
    return product.status === activeTab;
  });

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
    total: products.length,
    available: products.filter(p => p.status === 'available').length,
    sold: products.filter(p => p.status === 'sold').length,
    totalViews: products.reduce((sum, p) => sum + (p.views_count || 0), 0),
    totalValue: products.filter(p => p.status === 'available').reduce((sum, p) => sum + p.price, 0)
  };

  return (
    <div className="animate-slide-up min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div>
              <h1 className="text-4xl font-bold text-slate-900 mb-2">
                📦 My Listings
              </h1>
              <p className="text-lg text-slate-600">
                Manage your marketplace listings and track performance
              </p>
              {/* Quick Stats */}
              <div className="flex flex-wrap gap-4 mt-4">
                <div className="bg-blue-50 px-4 py-2 rounded-lg">
                  <span className="text-sm text-blue-600 font-medium">
                    {stats.total} Total Items
                  </span>
                </div>
                <div className="bg-green-50 px-4 py-2 rounded-lg">
                  <span className="text-sm text-green-600 font-medium">
                    ₹{stats.totalValue.toLocaleString()} Active Value
                  </span>
                </div>
                <div className="bg-purple-50 px-4 py-2 rounded-lg">
                  <span className="text-sm text-purple-600 font-medium">
                    {stats.totalViews} Total Views
                  </span>
                </div>
              </div>
            </div>
            <Button onClick={() => navigate('/sell')} size="lg" className="shadow-lg">
              <Plus className="h-5 w-5 mr-2" />
              List New Item
            </Button>
          </div>
        </div>

        {/* Controls Section */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
            {/* Status Tabs */}
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'all' as TabType, label: 'All Items', count: stats.total, color: 'bg-slate-100 text-slate-700' },
                { key: 'available' as TabType, label: 'Available', count: stats.available, color: 'bg-green-100 text-green-700' },
                { key: 'sold' as TabType, label: 'Sold', count: stats.sold, color: 'bg-gray-100 text-gray-700' }
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    activeTab === tab.key
                      ? 'bg-blue-500 text-white shadow-md scale-105'
                      : `${tab.color} hover:scale-105`
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </div>

            {/* Sort Controls */}
            <div className="flex items-center gap-3">
              <SortAsc className="h-4 w-4 text-slate-500" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortType)}
                className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
                <option value="views">Most Viewed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Products Grid */}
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
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg text-center py-16">
            <Package className="mx-auto h-16 w-16 text-slate-400 mb-4" />
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
              {activeTab === 'all' ? 'No listings yet' : `No ${activeTab} listings`}
            </h3>
            <p className="text-slate-600 mb-6 max-w-md mx-auto">
              {activeTab === 'all' 
                ? 'Start your selling journey by creating your first listing!'
                : `You don't have any ${activeTab} listings at the moment.`
              }
            </p>
            {activeTab === 'all' && (
              <Button onClick={() => navigate('/sell')} size="lg">
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Listing
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <Card key={product.id} className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-2 bg-white border-0 shadow-md">
                <CardContent className="p-0">
                  {/* Image Section */}
                  <div className="aspect-square bg-gradient-to-br from-slate-100 to-slate-200 rounded-t-xl flex items-center justify-center overflow-hidden relative">
                    {product.image_url ? (
                      <img 
                        src={product.image_url} 
                        alt={product.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        onError={(e) => {
                          console.log('Image failed to load:', product.image_url);
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <Package className="h-12 w-12 text-slate-400" />
                    )}
                    <div className="absolute top-3 right-3">
                      <Badge className={`${getStatusColor(product.status)} font-medium`}>
                        {product.status}
                      </Badge>
                    </div>
                    <div className="absolute bottom-3 left-3">
                      <div className="bg-black/70 text-white px-2 py-1 rounded-md text-xs flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        {product.views_count || 0}
                      </div>
                    </div>
                  </div>
                  
                  {/* Content Section */}
                  <div className="p-4 space-y-3">
                    <div>
                      <h3 className="font-semibold text-slate-900 line-clamp-2 mb-1 group-hover:text-blue-600 transition-colors">
                        {product.title}
                      </h3>
                      <p className="text-2xl font-bold text-blue-600">
                        ₹{product.price.toLocaleString()}
                      </p>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm text-slate-600">
                      <span className="bg-slate-100 px-2 py-1 rounded-md">
                        {product.categories?.name || 'Other'}
                      </span>
                      <span className="bg-slate-100 px-2 py-1 rounded-md">
                        {getConditionLabel(product.condition)}
                      </span>
                    </div>
                    
                    <div className="text-xs text-slate-500">
                      Listed {new Date(product.created_at).toLocaleDateString()}
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="flex gap-2 pt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/product/${product.id}`)}
                        className="flex-1 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300"
                      >
                        View
                      </Button>
                      
                      {product.status === 'available' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleStatusChange(product.id, 'sold')}
                          className="flex-1 text-green-600 hover:bg-green-50 hover:text-green-700 hover:border-green-300"
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Mark Sold
                        </Button>
                      )}
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/sell?edit=${product.id}`)}
                        className="text-blue-600 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteProduct(product.id)}
                        className="text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-300"
                      >
                        <Trash2 className="h-4 w-4" />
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

export default Listings;
