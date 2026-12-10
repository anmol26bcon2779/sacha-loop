export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductDTO {
  id: string;
  name: string;
  slug: string;
  description: string;
  storyNote: string | null;
  priceInr: number;
  compareAtInr: number | null;
  categoryId: string;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  images: string[];
  colors: ProductColor[];
  dimensions: string;
  material: string;
  estimatedDelivery: string;
  stock: number;
  isFeatured: boolean;
  isBestseller: boolean;
  isCustomizable: boolean;
  customizationPrompt: string | null;
  salesCount: number;
  averageRating: number;
  reviewCount: number;
}

export interface CartItem {
  key: string; // productId + color + customizationText
  productId: string;
  name: string;
  slug: string;
  image: string;
  priceInr: number;
  quantity: number;
  selectedColor: string;
  customizationText?: string;
  personalizationNotes?: string;
  maxStock: number;
}
