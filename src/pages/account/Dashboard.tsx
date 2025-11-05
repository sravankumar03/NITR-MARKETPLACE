import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Plus, Package, Edit, Trash2, Eye, Heart, HeartOff, TrendingUp, IndianRupee, Clock, Users, Search, Filter, MoreVertical, ExternalLink, Star, MapPin } from 'lucide-react';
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
interface WatchlistItem {
  id: string;
  product_id: string;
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
interface DashboardStats {
  totalListings: number;
  activeListings: number;
  soldItems: number;
  totalViews: number;
  totalEarnings: number;
  savedItems: number;
}
const Dashboard = () => {
  const {
    user
  } = useAuth();
  const navigate = useNavigate();
  const {
    toast
  } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [watchlistItems, setWatchlistItems] = useState<WatchlistItem[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalListings: 0,
    activeListings: 0,
    soldItems: 0,
    totalViews: 0,
    totalEarnings: 0,
    savedItems: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);
  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      await Promise.all([fetchUserProducts(), fetchWatchlist()]);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };
  const fetchUserProducts = async () => {
    try {
      const {
        data,
        error
      } = await supabase.from('products').select(`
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
        `).eq('seller_id', user?.id).order('created_at', {
        ascending: false
      });
      if (error) throw error;
      const products = data || [];
      setProducts(products);

      // Calculate stats
      const totalListings = products.length;
      const activeListings = products.filter(p => p.status === 'available').length;
      const soldItems = products.filter(p => p.status === 'sold').length;
      const totalViews = products.reduce((sum, p) => sum + (p.views_count || 0), 0);
      const totalEarnings = products.filter(p => p.status === 'sold').reduce((sum, p) => sum + p.price, 0);
      setStats(prev => ({
        ...prev,
        totalListings,
        activeListings,
        soldItems,
        totalViews,
        totalEarnings
      }));
    } catch (error) {
      console.error('Error fetching user products:', error);
      toast({
        title: "Error loading listings",
        description: "Failed to load your listings. Please try again.",
        variant: "destructive"
      });
    }
  };
  const fetchWatchlist = async () => {
    if (!user) return;
    try {
      const {
        data,
        error
      } = await supabase.from('watchlist').select(`
          id,
          product_id,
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
        `).eq('user_id', user.id).order('created_at', {
        ascending: false
      });
      if (error) throw error;
      const watchlist = data || [];
      setWatchlistItems(watchlist);
      setStats(prev => ({
        ...prev,
        savedItems: watchlist.length
      }));
    } catch (error) {
      console.error('Error fetching watchlist:', error);
    }
  };
  const handleDeleteProduct = async (productId: string) => {
    if (!confirm('Are you sure you want to delete this listing?')) {
      return;
    }
    try {
      const {
        error
      } = await supabase.from('products').delete().eq('id', productId);
      if (error) throw error;
      setProducts(prev => prev.filter(p => p.id !== productId));
      toast({
        title: "✅ Item deleted",
        description: "Your listing has been removed successfully."
      });
    } catch (error) {
      console.error('Error deleting product:', error);
      toast({
        title: "Error deleting listing",
        description: "Failed to delete the listing. Please try again.",
        variant: "destructive"
      });
    }
  };
  const handleRemoveFromWatchlist = async (watchlistId: string) => {
    try {
      const {
        error
      } = await supabase.from('watchlist').delete().eq('id', watchlistId);
      if (error) throw error;
      setWatchlistItems(prev => prev.filter(item => item.id !== watchlistId));
      toast({
        title: "Removed from watchlist",
        description: "Item has been removed from your saved items."
      });
    } catch (error) {
      console.error('Error removing from watchlist:', error);
      toast({
        title: "Error",
        description: "Failed to remove item from watchlist.",
        variant: "destructive"
      });
    }
  };
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'sold':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'reserved':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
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
  const filteredProducts = products.filter(product => product.title.toLowerCase().includes(searchTerm.toLowerCase()));
  const filteredWatchlist = watchlistItems.filter(item => item.products.title.toLowerCase().includes(searchTerm.toLowerCase()));
  const StatCard = ({
    title,
    value,
    icon: Icon,
    trend,
    color = "text-primary"
  }: {
    title: string;
    value: string | number;
    icon: React.ElementType;
    trend?: string;
    color?: string;
  }) => <Card className="hover:shadow-lg transition-all duration-200">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-600 mb-1">{title}</p>
            <p className={`text-3xl font-bold ${color}`}>{value}</p>
            {trend && <p className="text-sm text-slate-500 mt-1">{trend}</p>}
          </div>
          <div className={`${color} bg-opacity-10 p-3 rounded-lg`}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </CardContent>
    </Card>;

  // Modern Product Card Component
  const ModernProductCard = ({
    product
  }: {
    product: Product;
  }) => <Card className="group overflow-hidden bg-white shadow-sm hover:shadow-xl transition-all duration-300 border-0 rounded-2xl">
      <div className="relative">
        <div className="aspect-[4/3] bg-gradient-to-br from-slate-50 to-slate-100 overflow-hidden">
          {product.image_url ? <img src={product.image_url} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" /> : <div className="w-full h-full flex items-center justify-center">
              <Package className="h-12 w-12 text-slate-300" />
            </div>}
        </div>
        
        {/* Status Badge */}
        <div className="absolute top-3 left-3">
          <Badge className={`${getStatusColor(product.status)} font-medium shadow-sm`}>
            {product.status}
          </Badge>
        </div>

        {/* Views Counter */}
        <div className="absolute top-3 right-3">
          <div className="bg-black/60 text-white px-2 py-1 rounded-full text-xs flex items-center gap-1 backdrop-blur-sm">
            <Eye className="h-3 w-3" />
            {product.views_count || 0}
          </div>
        </div>
      </div>

      <CardContent className="p-5">
        <div className="space-y-4">
          {/* Title and Price */}
          <div>
            <h3 className="font-semibold text-slate-900 text-lg line-clamp-2 group-hover:text-blue-600 transition-colors">
              {product.title}
            </h3>
            <p className="text-2xl font-bold text-blue-600 mt-1">
              ₹{product.price.toLocaleString()}
            </p>
          </div>

          {/* Meta Information */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="bg-blue-50 text-blue-700 px-2 py-1 rounded-lg text-xs font-medium">
                {product.categories?.name || 'Other'}
              </div>
              <div className="bg-slate-100 text-slate-700 px-2 py-1 rounded-lg text-xs font-medium">
                {getConditionLabel(product.condition)}
              </div>
            </div>
            <div className="text-xs text-slate-500">
              {new Date(product.created_at).toLocaleDateString()}
            </div>
          </div>

          {/* Location */}
          {product.pickup_location && <div className="flex items-center gap-1 text-sm text-slate-600">
              <MapPin className="h-3 w-3" />
              <span className="truncate">{product.pickup_location}</span>
            </div>}

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => navigate(`/product/${product.id}`)} className="flex-1 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200">
              <Eye className="h-4 w-4 mr-2" />
              View
            </Button>
            
            <Button variant="outline" size="sm" onClick={() => navigate(`/sell?edit=${product.id}`)} className="hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200">
              <Edit className="h-4 w-4" />
            </Button>
            
            <Button variant="outline" size="sm" onClick={() => handleDeleteProduct(product.id)} className="hover:bg-red-50 hover:text-red-600 hover:border-red-200">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>;

  // Modern Watchlist Card Component
  const ModernWatchlistCard = ({
    item
  }: {
    item: WatchlistItem;
  }) => <Card className="group overflow-hidden bg-white shadow-sm hover:shadow-xl transition-all duration-300 border-0 rounded-2xl cursor-pointer" onClick={() => navigate(`/product/${item.products.id}`)}>
      <div className="relative">
        <div className="aspect-[4/3] bg-gradient-to-br from-slate-50 to-slate-100 overflow-hidden">
          {item.products.image_url ? <img src={item.products.image_url} alt={item.products.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" /> : <div className="w-full h-full flex items-center justify-center">
              <Package className="h-12 w-12 text-slate-300" />
            </div>}
        </div>
        
        {/* Remove Button */}
        <div className="absolute top-3 right-3">
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 bg-white/90 hover:bg-white shadow-sm rounded-full" onClick={e => {
          e.stopPropagation();
          handleRemoveFromWatchlist(item.id);
        }}>
            <HeartOff className="h-4 w-4 text-red-500" />
          </Button>
        </div>

        {/* Status Badge */}
        <div className="absolute bottom-3 left-3">
          <Badge className={`${getStatusColor(item.products.status)} shadow-sm`}>
            {item.products.status}
          </Badge>
        </div>
      </div>

      <CardContent className="p-5">
        <div className="space-y-3">
          {/* Title and Price */}
          <div>
            <h3 className="font-semibold text-slate-900 text-lg line-clamp-2 group-hover:text-blue-600 transition-colors">
              {item.products.title}
            </h3>
            <p className="text-2xl font-bold text-blue-600 mt-1">
              ₹{item.products.price.toLocaleString()}
            </p>
          </div>

          {/* Meta Information */}
          <div className="flex items-center justify-between">
            <div className="bg-blue-50 text-blue-700 px-2 py-1 rounded-lg text-xs font-medium">
              {item.products.categories?.name || 'Other'}
            </div>
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <ExternalLink className="h-3 w-3" />
              <span>Click to view</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>;
  if (!user) {
    return <div className="animate-slide-up text-center py-20">
        <h1 className="text-3xl font-bold text-slate-900 mb-4">Please Login</h1>
        <p className="text-lg text-slate-600 mb-8">You need to be logged in to view your dashboard.</p>
        <Button onClick={() => navigate('/login')} size="lg">
          Login to Continue
        </Button>
      </div>;
  }
  return <div className="animate-slide-up space-y-8">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 mb-2">
            Welcome back! 👋
          </h1>
          <p className="text-lg text-slate-600">
            Here's what's happening with your marketplace activity
          </p>
        </div>
        
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">📊 Overview</TabsTrigger>
          <TabsTrigger value="listings">📦 My Listings ({stats.totalListings})</TabsTrigger>
          <TabsTrigger value="saved">❤️ Saved Items ({stats.savedItems})</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <StatCard title="Total Listings" value={stats.totalListings} icon={Package} trend="All time" color="text-blue-600" />
            <StatCard title="Active Listings" value={stats.activeListings} icon={TrendingUp} trend="Currently available" color="text-green-600" />
            <StatCard title="Items Sold" value={stats.soldItems} icon={Users} trend="Completed sales" color="text-purple-600" />
            <StatCard title="Total Views" value={stats.totalViews} icon={Eye} trend="Across all listings" color="text-orange-600" />
            <StatCard title="Total Earnings" value={`₹${stats.totalEarnings.toLocaleString()}`} icon={IndianRupee} trend="From sold items" color="text-emerald-600" />
            <StatCard title="Saved Items" value={stats.savedItems} icon={Heart} trend="Your watchlist" color="text-pink-600" />
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Button variant="outline" className="h-20 flex-col gap-2" onClick={() => navigate('/sell')}>
                  <Plus className="h-5 w-5" />
                  List New Item
                </Button>
                <Button variant="outline" className="h-20 flex-col gap-2" onClick={() => navigate('/explore')}>
                  <Package className="h-5 w-5" />
                  Browse Items
                </Button>
                <Button variant="outline" className="h-20 flex-col gap-2" onClick={() => navigate('/messages')}>
                  <Users className="h-5 w-5" />
                  View Messages
                </Button>
                <Button variant="outline" className="h-20 flex-col gap-2" onClick={() => navigate('/account/profile')}>
                  <Edit className="h-5 w-5" />
                  Edit Profile
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="listings" className="mt-8">
          {/* Modern Header */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 mb-8 border border-blue-100">
            <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-slate-900 mb-2 flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center">
                    <Package className="h-5 w-5 text-white" />
                  </div>
                  My Listings
                </h2>
                <p className="text-slate-600 text-lg">Manage and track your posted items</p>
                <div className="flex gap-4 mt-3">
                  <div className="text-sm">
                    <span className="font-semibold text-blue-600">{stats.activeListings}</span> Active
                  </div>
                  <div className="text-sm">
                    <span className="font-semibold text-green-600">{stats.soldItems}</span> Sold
                  </div>
                  <div className="text-sm">
                    <span className="font-semibold text-orange-600">{stats.totalViews}</span> Total Views
                  </div>
                </div>
              </div>
              
              <div className="flex gap-3 w-full lg:w-auto">
                <div className="relative flex-1 lg:w-80">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
                  <input type="text" placeholder="Search your listings..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm" />
                </div>
                <Button onClick={() => navigate('/sell')} className="px-6 py-3 rounded-xl shadow-sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add New
                </Button>
              </div>
            </div>
          </div>

          {isLoading ? <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, index) => <Card key={index} className="animate-pulse rounded-2xl">
                  <div className="aspect-[4/3] bg-slate-200 rounded-t-2xl"></div>
                  <CardContent className="p-5">
                    <div className="space-y-3">
                      <div className="bg-slate-200 h-5 rounded"></div>
                      <div className="bg-slate-200 h-4 rounded w-3/4"></div>
                      <div className="bg-slate-200 h-4 rounded w-1/2"></div>
                    </div>
                  </CardContent>
                </Card>)}
            </div> : filteredProducts.length === 0 ? <div className="text-center py-20 bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl border-2 border-dashed border-slate-200">
              <div className="w-16 h-16 bg-slate-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Package className="h-8 w-8 text-slate-400" />
              </div>
              <h3 className="text-2xl font-semibold text-slate-900 mb-2">
                {searchTerm ? 'No matching listings' : 'No listings yet'}
              </h3>
              <p className="text-slate-600 mb-8 max-w-md mx-auto text-lg">
                {searchTerm ? `No listings found matching "${searchTerm}". Try adjusting your search.` : 'Start your selling journey by creating your first listing!'}
              </p>
              {!searchTerm && <Button onClick={() => navigate('/sell')} size="lg" className="px-8 py-3 rounded-xl">
                  <Plus className="h-5 w-5 mr-2" />
                  Create Your First Listing
                </Button>}
            </div> : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.slice(0, 8).map(product => <ModernProductCard key={product.id} product={product} />)}
            </div>}

          {filteredProducts.length > 8 && <div className="text-center mt-12">
              <Button onClick={() => navigate('/listings')} variant="outline" size="lg" className="px-8 py-3 rounded-xl border-2 hover:bg-slate-50">
                View All {filteredProducts.length} Listings
                <ExternalLink className="h-4 w-4 ml-2" />
              </Button>
            </div>}
        </TabsContent>

        <TabsContent value="saved" className="mt-8">
          {/* Modern Header */}
          <div className="bg-gradient-to-r from-pink-50 to-rose-50 rounded-2xl p-8 mb-8 border border-pink-100">
            <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-slate-900 mb-2 flex items-center gap-3">
                  <div className="w-10 h-10 bg-pink-500 rounded-xl flex items-center justify-center">
                    <Heart className="h-5 w-5 text-white" />
                  </div>
                  Saved Items
                </h2>
                <p className="text-slate-600 text-lg">Items you've bookmarked for later</p>
                <div className="text-sm mt-3">
                  <span className="font-semibold text-pink-600">{stats.savedItems}</span> items in your watchlist
                </div>
              </div>
              
              <div className="flex gap-3 w-full lg:w-auto">
                <div className="relative flex-1 lg:w-80">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
                  <input type="text" placeholder="Search saved items..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-white shadow-sm" />
                </div>
                
              </div>
            </div>
          </div>

          {filteredWatchlist.length === 0 ? <div className="text-center py-20 bg-gradient-to-br from-pink-50 to-rose-50 rounded-2xl border-2 border-dashed border-pink-200">
              <div className="w-16 h-16 bg-pink-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Heart className="h-8 w-8 text-pink-400" />
              </div>
              <h3 className="text-2xl font-semibold text-slate-900 mb-2">
                {searchTerm ? 'No matching saved items' : "You haven't saved anything yet"}
              </h3>
              <p className="text-slate-600 mb-8 max-w-md mx-auto text-lg">
                {searchTerm ? `No saved items found matching "${searchTerm}". Try adjusting your search.` : 'Start exploring and save items you\'re interested in!'}
              </p>
              {!searchTerm && <Button onClick={() => navigate('/explore')} size="lg" className="px-8 py-3 rounded-xl">
                  <Star className="h-5 w-5 mr-2" />
                  Start Exploring
                </Button>}
            </div> : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredWatchlist.slice(0, 8).map(item => <ModernWatchlistCard key={item.id} item={item} />)}
            </div>}

          {filteredWatchlist.length > 8 && <div className="text-center mt-12">
              <Button onClick={() => navigate('/watchlist')} variant="outline" size="lg" className="px-8 py-3 rounded-xl border-2 hover:bg-slate-50">
                View All {filteredWatchlist.length} Saved Items
                <ExternalLink className="h-4 w-4 ml-2" />
              </Button>
            </div>}
        </TabsContent>
      </Tabs>
    </div>;
};
export default Dashboard;