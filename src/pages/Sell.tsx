import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Upload, X, Image, Tag, DollarSign, MapPin, FileText, Camera, CheckCircle, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

// Standardized category list - matches FilterControls
const categories = [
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

const conditions = ['new', 'like_new', 'good', 'fair', 'poor'];
const conditionLabels = {
  'new': 'Brand New',
  'like_new': 'Like New', 
  'good': 'Good',
  'fair': 'Fair',
  'poor': 'Poor'
};

const conditionDescriptions = {
  'new': 'Unopened, unused with original packaging',
  'like_new': 'Barely used, excellent condition',
  'good': 'Used but well maintained',
  'fair': 'Shows signs of wear but functional',
  'poor': 'Heavy wear but still working'
};

const hostelOptions = [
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
  'BFF',
  'Off Campus',
  'Other'
];

const Sell = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    title: '',
    category: '',
    price: '',
    condition: '',
    description: '',
    location: '',
    hostel: ''
  });

  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
        <div className="animate-fade-in max-w-md mx-auto text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-primary to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
            <DollarSign className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Welcome to NITR Marketplace</h1>
          <p className="text-lg text-gray-600 mb-8">Sign in to start selling your items to fellow NITRians</p>
          <Button onClick={() => navigate('/login')} size="lg" className="w-full h-12 text-lg">
            Sign In to Continue
          </Button>
        </div>
      </div>
    );
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const files = Array.from(e.dataTransfer.files);
    handleImageFiles(files);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    handleImageFiles(files);
  };

  const handleImageFiles = (files: File[]) => {
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (images.length + imageFiles.length > 4) {
      toast({
        title: "Too many images",
        description: "You can upload maximum 4 images.",
        variant: "destructive",
      });
      return;
    }

    const newImages = [...images, ...imageFiles];
    setImages(newImages);

    imageFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreviews(prev => [...prev, e.target?.result as string]);
      };
      reader.readAsDataURL(file);
    });

    if (errors.images) {
      setErrors(prev => ({ ...prev, images: '' }));
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const uploadImages = async (productId: string): Promise<string[]> => {
    const uploadedUrls: string[] = [];
    
    for (let i = 0; i < images.length; i++) {
      const file = images[i];
      const fileExt = file.name.split('.').pop();
      const fileName = `${productId}/${Date.now()}-${i}.${fileExt}`;
      
      const { data, error } = await supabase.storage
        .from('product-images')
        .upload(fileName, file);
      
      if (error) {
        console.error('Error uploading image:', error);
        throw error;
      }
      
      const { data: { publicUrl } } = supabase.storage
        .from('product-images')
        .getPublicUrl(fileName);
      
      uploadedUrls.push(publicUrl);
    }
    
    return uploadedUrls;
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.length > 80) {
      newErrors.title = 'Title must be 80 characters or less';
    }

    if (!formData.category) {
      newErrors.category = 'Category is required';
    }

    if (!formData.price) {
      newErrors.price = 'Price is required';
    } else if (isNaN(Number(formData.price)) || Number(formData.price) <= 0) {
      newErrors.price = 'Price must be a positive number';
    }

    if (!formData.condition) {
      newErrors.condition = 'Condition is required';
    }

    if (formData.description.length > 500) {
      newErrors.description = 'Description must be 500 characters or less';
    }

    if (images.length === 0) {
      newErrors.images = 'At least one image is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Find the category ID from our categories table
      const { data: categoryData } = await supabase
        .from('categories')
        .select('id')
        .eq('name', formData.category)
        .single();

      // Create the product first
      const { data: product, error } = await supabase
        .from('products')
        .insert([
          {
            title: formData.title,
            description: formData.description || '',
            price: parseFloat(formData.price),
            condition: formData.condition as any,
            category_id: categoryData?.id || null,
            pickup_location: formData.location || formData.hostel || null,
            seller_id: user.id,
            status: 'available',
            is_negotiable: true
          }
        ])
        .select()
        .single();

      if (error) {
        console.error('Error creating product:', error);
        throw error;
      }

      // Upload images and update product with image URLs
      try {
        const imageUrls = await uploadImages(product.id);
        
        // Update product with image URLs
        const { error: updateError } = await supabase
          .from('products')
          .update({ 
            images: imageUrls,
            image_url: imageUrls[0] // Set first image as main image
          })
          .eq('id', product.id);

        if (updateError) {
          console.error('Error updating product with images:', updateError);
          throw updateError;
        }
      } catch (imageError) {
        console.error('Error uploading images:', imageError);
        // Still show success but inform about image issue
        toast({
          title: "Listing posted with issues",
          description: "Your listing was created but some images failed to upload.",
          variant: "destructive",
        });
      }

      toast({
        title: "🎉 Listing posted successfully!",
        description: "Your item is now live on NITR Marketplace.",
      });

      navigate('/explore');
    } catch (error: any) {
      console.error('Error submitting form:', error);
      toast({
        title: "Couldn't post listing",
        description: error.message || "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = formData.title && formData.category && formData.price && formData.condition && images.length > 0;
  const completionPercentage = Math.round(
    ((formData.title ? 1 : 0) + 
     (formData.category ? 1 : 0) + 
     (formData.price ? 1 : 0) + 
     (formData.condition ? 1 : 0) + 
     (images.length > 0 ? 1 : 0)) / 5 * 100
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="animate-fade-in">
          {/* Progress Header */}
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-primary to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                <Tag className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Sell Your Item</h1>
                <p className="text-gray-600">List your item and reach thousands of NITRians</p>
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="bg-gray-200 rounded-full h-2 mb-2">
              <div 
                className="bg-gradient-to-r from-primary to-blue-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
            <p className="text-sm text-gray-600">{completionPercentage}% complete</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Image Upload Section */}
            <Card className="border-0 shadow-lg bg-white/70 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-3">
                  <Camera className="h-5 w-5 text-primary" />
                  Product Photos
                  {images.length > 0 && <CheckCircle className="h-4 w-4 text-green-500" />}
                </CardTitle>
                <p className="text-sm text-gray-600">Add up to 4 high-quality photos. Great photos get more views!</p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className="relative group">
                      <div className="aspect-square rounded-xl overflow-hidden border-2 border-gray-200 shadow-sm">
                        <img 
                          src={preview} 
                          alt={`Preview ${index + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 transition-colors shadow-lg opacity-0 group-hover:opacity-100"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  
                  {images.length < 4 && (
                    <div
                      className={`aspect-square border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all duration-200 ${
                        dragActive 
                          ? 'border-primary bg-primary/5 scale-105' 
                          : 'border-gray-300 hover:border-primary hover:bg-gray-50'
                      }`}
                      onDragEnter={handleDrag}
                      onDragLeave={handleDrag}
                      onDragOver={handleDrag}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload className={`h-8 w-8 mb-2 transition-colors ${dragActive ? 'text-primary' : 'text-gray-400'}`} />
                      <span className={`text-sm font-medium ${dragActive ? 'text-primary' : 'text-gray-600'}`}>
                        {dragActive ? 'Drop here' : 'Upload Photo'}
                      </span>
                      <span className="text-xs text-gray-500 mt-1">or drag & drop</span>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </div>
                  )}
                </div>
                
                {errors.images && (
                  <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-3 rounded-lg">
                    <AlertCircle className="h-4 w-4" />
                    {errors.images}
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="grid lg:grid-cols-2 gap-6">
              {/* Basic Details */}
              <Card className="border-0 shadow-lg bg-white/70 backdrop-blur-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-primary" />
                    Basic Details
                    {(formData.title && formData.category && formData.condition) && <CheckCircle className="h-4 w-4 text-green-500" />}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Title */}
                  <div>
                    <Label htmlFor="title" className="text-base font-medium mb-2 block">Product Title *</Label>
                    <Input
                      id="title"
                      placeholder="e.g., iPhone 13 Pro Max 256GB Space Gray"
                      value={formData.title}
                      onChange={(e) => handleInputChange('title', e.target.value)}
                      className={`h-11 transition-colors ${errors.title ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-primary'}`}
                      maxLength={80}
                    />
                    <div className="flex justify-between items-center mt-1">
                      {errors.title && <span className="text-sm text-red-600">{errors.title}</span>}
                      <span className="text-sm text-gray-500 ml-auto">{formData.title.length}/80</span>
                    </div>
                  </div>

                  {/* Category */}
                  <div>
                    <Label className="text-base font-medium mb-2 block">Category *</Label>
                    <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                      <SelectTrigger className={`h-11 ${errors.category ? 'border-red-500' : 'border-gray-200'}`}>
                        <SelectValue placeholder="Choose a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.category && (
                      <p className="text-sm text-red-600 mt-1">{errors.category}</p>
                    )}
                  </div>

                  {/* Condition */}
                  <div>
                    <Label className="text-base font-medium mb-3 block">Condition *</Label>
                    <RadioGroup 
                      value={formData.condition} 
                      onValueChange={(value) => handleInputChange('condition', value)}
                      className="space-y-2"
                    >
                      {conditions.map((condition) => (
                        <div key={condition} className="flex items-start space-x-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                          <RadioGroupItem value={condition} id={condition} className="mt-0.5" />
                          <div className="flex-1">
                            <Label htmlFor={condition} className="cursor-pointer font-medium block">
                              {conditionLabels[condition as keyof typeof conditionLabels]}
                            </Label>
                            <p className="text-sm text-gray-500 mt-0.5">
                              {conditionDescriptions[condition as keyof typeof conditionDescriptions]}
                            </p>
                          </div>
                        </div>
                      ))}
                    </RadioGroup>
                    {errors.condition && (
                      <p className="text-sm text-red-600 mt-2">{errors.condition}</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Pricing & Location */}
              <Card className="border-0 shadow-lg bg-white/70 backdrop-blur-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-3">
                    <DollarSign className="h-5 w-5 text-primary" />
                    Pricing & Location
                    {formData.price && <CheckCircle className="h-4 w-4 text-green-500" />}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Price */}
                  <div>
                    <Label htmlFor="price" className="text-base font-medium mb-2 block">Price (INR) *</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 font-medium">₹</span>
                      <Input
                        id="price"
                        type="number"
                        placeholder="5000"
                        value={formData.price}
                        onChange={(e) => handleInputChange('price', e.target.value)}
                        className={`h-11 pl-8 ${errors.price ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-primary'}`}
                        min="1"
                      />
                    </div>
                    {errors.price && (
                      <p className="text-sm text-red-600 mt-1">{errors.price}</p>
                    )}
                  </div>

                  {/* Hostel Location */}
                  <div>
                    <Label className="text-base font-medium mb-2 block">Hostel</Label>
                    <Select value={formData.hostel} onValueChange={(value) => handleInputChange('hostel', value)}>
                      <SelectTrigger className="h-11 border-gray-200">
                        <SelectValue placeholder="Select your hostel" />
                      </SelectTrigger>
                      <SelectContent>
                        {hostelOptions.map((hostel) => (
                          <SelectItem key={hostel} value={hostel}>
                            {hostel}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Custom Location */}
                  <div>
                    <Label htmlFor="location" className="text-base font-medium mb-2 block">Pickup Location</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        id="location"
                        placeholder="e.g., Main Gate, Library, Canteen"
                        value={formData.location}
                        onChange={(e) => handleInputChange('location', e.target.value)}
                        className="h-11 pl-10 border-gray-200 focus:border-primary"
                      />
                    </div>
                    <p className="text-sm text-gray-500 mt-1">Optional: Override hostel location</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Description */}
            <Card className="border-0 shadow-lg bg-white/70 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-primary" />
                  Description
                  {formData.description && <CheckCircle className="h-4 w-4 text-green-500" />}
                </CardTitle>
                <p className="text-sm text-gray-600">Describe your item's features, condition, and any extras included</p>
              </CardHeader>
              <CardContent>
                <Textarea
                  id="description"
                  placeholder="Tell buyers about your item... Include key features, usage history, any accessories included, reasons for selling, etc."
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  className={`min-h-[120px] resize-none ${errors.description ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-primary'}`}
                  maxLength={500}
                />
                <div className="flex justify-between items-center mt-2">
                  {errors.description && <span className="text-sm text-red-600">{errors.description}</span>}
                  <span className="text-sm text-gray-500 ml-auto">{formData.description.length}/500</span>
                </div>
              </CardContent>
            </Card>

            {/* Submit Button */}
            <Card className="border-0 shadow-lg bg-gradient-to-r from-primary to-blue-600 text-white overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-semibold mb-1">Ready to List?</h3>
                    <p className="text-blue-100">Your item will be visible to all NITR students</p>
                  </div>
                  <Button 
                    type="submit" 
                    size="lg"
                    className="bg-white text-primary hover:bg-blue-50 h-12 px-8 font-semibold shadow-lg"
                    disabled={!isFormValid || isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary border-t-transparent mr-2" />
                        Posting...
                      </>
                    ) : (
                      'Post Listing'
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Sell;
