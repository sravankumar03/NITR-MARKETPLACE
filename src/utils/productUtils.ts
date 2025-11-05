
interface ProductData {
  id: string;
  title: string;
  description: string;
  price: number;
  image_url?: string | null;
  images?: string[] | null;
  condition: string;
  status: string;
  is_negotiable: boolean | null;
  pickup_location?: string | null;
  contact_preference?: string | null;
  views_count: number | null;
  created_at: string;
  seller_id: string;
  sold_at?: string | null;
  categories?: {
    name: string;
  } | null;
  profiles?: any;
}

export interface ProductDetails {
  id: string;
  title: string;
  description: string;
  price: number;
  image_url?: string | null;
  images?: string[] | null;
  condition: string;
  status: string;
  is_negotiable: boolean | null;
  pickup_location?: string | null;
  contact_preference?: string | null;
  views_count: number | null;
  created_at: string;
  seller_id: string;
  sold_at?: string | null;
  categories?: {
    name: string;
  } | null;
  profiles?: {
    full_name: string;
    hostel?: string | null;
    avatar_url?: string | null;
  } | null;
}

export const transformProductData = (data: ProductData): ProductDetails => {
  // Handle profiles data with proper null checking
  let profilesData = null;
  if (data.profiles && 
      data.profiles !== null && 
      typeof data.profiles === 'object' && 
      'full_name' in data.profiles) {
    profilesData = data.profiles as { 
      full_name: string; 
      hostel?: string | null; 
      avatar_url?: string | null; 
    };
  }

  return {
    id: data.id,
    title: data.title,
    description: data.description,
    price: data.price,
    image_url: data.image_url,
    images: data.images,
    condition: data.condition,
    status: data.status,
    is_negotiable: data.is_negotiable,
    pickup_location: data.pickup_location,
    contact_preference: data.contact_preference,
    views_count: data.views_count,
    created_at: data.created_at,
    seller_id: data.seller_id,
    sold_at: data.sold_at,
    categories: data.categories,
    profiles: profilesData
  };
};
