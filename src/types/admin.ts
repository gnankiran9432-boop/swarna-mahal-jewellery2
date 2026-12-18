import { JewelleryCategory, MotifType } from './store';

export type AdminTab = 'overview' | 'products' | 'orders';

export interface AdminUser {
  email: string;
  role: string;
}

export interface AdminAuthStatus {
  needsSetup: boolean;
  adminEmailHint: string;
  dynamoConfigured: boolean;
}

export interface AdminLoginResponse {
  token: string;
  admin: AdminUser;
}

export interface ProductFormInput {
  id?: string;
  name: string;
  category: JewelleryCategory;
  priceInr: number;
  weightGrams: number;
  purity: string;
  origin: string;
  craftStyle: string;
  stoneType: string;
  description: string;
  variants: string[];
  inStock: boolean;
  featured: boolean;
  image: string;
  motifType: MotifType;
  tag?: string;
}
