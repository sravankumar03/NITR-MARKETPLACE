

import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

interface Product {
  id: string;
  title: string;
  price: number;
  image_url?: string;
  category_id?: string;
  pickup_location?: string;
  created_at: string;
  seller_id: string;
  description?: string;
  profiles?: {
    full_name: string;
    hostel?: string;
  };
  categories?: {
    name: string;
  };
}

interface Category {
  id: string;
  name: string;
}

export const useProductFiltering = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [selectedHostel, setSelectedHostel] = useState('All Hostels');
  const [isLoading, setIsLoading] = useState(true);

  // Standardized category mapping for backwards compatibility
  const categoryMapping: Record<string, string> = {
    'Electronics': 'Electronics',
    'Cycles & Vehicles': 'Cycles & Vehicles',
    'Books & Stationery': 'Books & Stationery',
    'Fashion & Clothing': 'Clothing & Fashion',
    'Food & Beverages': 'Food & Snacks',
    'Sports & Fitness': 'Sports & Fitness',
    'Furniture & Room Items': 'Furniture & Decor',
    'Musical Instruments': 'Others',
    'Health & Beauty': 'Others',
    'Gaming & Entertainment': 'Others',
    'Laboratory & Technical': 'Others',
    'Accommodation & Services': 'Others',
    'Lost & Found': 'Others',
    'Other': 'Others',
    // New categories
    'Clothing & Fashion': 'Clothing & Fashion',
    'Food & Snacks': 'Food & Snacks',
    'Furniture & Decor': 'Furniture & Decor',
    'Train Tickets': 'Train Tickets',
    'Movie Tickets': 'Movie Tickets',
    'Others': 'Others'
  };

  const normalizeCategory = (category: string): string => {
    return categoryMapping[category] || category;
  };

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('id, name')
        .order('name');
      
      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      setIsLoading(true);
      
      // First, get products with categories
      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select(`
          id,
          title,
          price,
          image_url,
          category_id,
          pickup_location,
          created_at,
          seller_id,
          description,
          categories (
            name
          )
        `)
        .eq('status', 'available')
        .order('created_at', { ascending: false });

      if (productsError) throw productsError;

      // Then, get profiles for all sellers
      const sellerIds = productsData?.map(p => p.seller_id) || [];
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('id, full_name, hostel')
        .in('id', sellerIds);

      if (profilesError) throw profilesError;

      // Create a map of seller profiles
      const profilesMap = new Map();
      profilesData?.forEach(profile => {
        profilesMap.set(profile.id, profile);
      });

      // Combine products with their seller profiles
      const productsWithProfiles = productsData?.map(product => ({
        ...product,
        profiles: profilesMap.get(product.seller_id)
      })) || [];

      console.log('Fetched products with profiles:', productsWithProfiles);
      setProducts(productsWithProfiles);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle URL category parameter
  useEffect(() => {
    const categoryFromUrl = searchParams.get('category');
    if (categoryFromUrl) {
      console.log('Category from URL:', categoryFromUrl);
      setSelectedCategory(categoryFromUrl);
    }
  }, [searchParams]);

  // Initial data fetch
  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, []);

  const handleCategoryChange = (category: string) => {
    console.log('Category changed to:', category);
    setSelectedCategory(category);
    
    if (category !== 'All Categories') {
      const newSearchParams = new URLSearchParams(searchParams);
      newSearchParams.set('category', category);
      setSearchParams(newSearchParams);
    } else {
      const newSearchParams = new URLSearchParams(searchParams);
      newSearchParams.delete('category');
      setSearchParams(newSearchParams);
    }
  };

  const clearCategoryFilter = () => {
    setSelectedCategory('All Categories');
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.delete('category');
    setSearchParams(newSearchParams);
  };

  const handleSearch = () => {
    // Search functionality is handled in real-time through filteredProducts
    console.log('Search triggered for:', searchTerm);
  };

  const filteredProducts = products.filter(product => {
    console.log('Filtering product:', product.title, {
      searchTerm,
      selectedCategory,
      selectedHostel,
      productCategory: product.categories?.name,
      productHostel: product.profiles?.hostel
    });

    // Search filter
    const matchesSearch = !searchTerm || 
      product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.description && product.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (product.categories?.name && product.categories.name.toLowerCase().includes(searchTerm.toLowerCase()));
    
    // Category filter - map database category to standardized category
    let matchesCategory = selectedCategory === 'All Categories';
    if (!matchesCategory && product.categories?.name) {
      const normalizedDbCategory = normalizeCategory(product.categories.name);
      matchesCategory = normalizedDbCategory === selectedCategory;
    }
    
    // Hostel filter - ensure proper comparison and handle null/undefined values
    let matchesHostel = selectedHostel === 'All Hostels';
    if (!matchesHostel && product.profiles?.hostel) {
      matchesHostel = product.profiles.hostel === selectedHostel;
    }
    
    const shouldInclude = matchesSearch && matchesCategory && matchesHostel;
    console.log('Product matches filters:', shouldInclude, {
      matchesSearch,
      matchesCategory,
      matchesHostel,
      selectedHostelValue: selectedHostel,
      productHostelValue: product.profiles?.hostel
    });
    
    return shouldInclude;
  });

  console.log('Filtered products count:', filteredProducts.length);
  console.log('Selected hostel:', selectedHostel);
  console.log('All products with hostels:', products.map(p => ({ title: p.title, hostel: p.profiles?.hostel })));

  const isFiltered = selectedCategory !== 'All Categories' || selectedHostel !== 'All Hostels' || searchTerm.length > 0;

  return {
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
  };
};

