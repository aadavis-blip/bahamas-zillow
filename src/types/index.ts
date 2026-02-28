export type Island = 'NASSAU' | 'PARADISE_ISLAND' | 'ELEUTHERA' | 'GRAND_BAHAMA' | 'EXUMA' | 'ABACO' | 'HARBOUR_ISLAND' | 'OTHER';

export type PropertyType = 'SINGLE_FAMILY' | 'CONDO' | 'TOWNHOUSE' | 'LAND' | 'COMMERCIAL' | 'MULTI_FAMILY' | 'VILLA' | 'COTTAGE' | 'ESTATE';

export type ListingStatus = 'ACTIVE' | 'PENDING' | 'SOLD' | 'OFF_MARKET' | 'RENTAL';

export interface Property {
  id: string;
  mlsNumber: string;
  title: string;
  description: string;
  propertyType: PropertyType;
  status: ListingStatus;
  price: number;
  pricePerSqFt?: number;
  bedrooms: number;
  bathrooms: number;
  halfBathrooms: number;
  sqft: number;
  lotSize?: number;
  yearBuilt?: number;
  island: Island;
  area: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  images: string[];
  features: string[];
  oceanFront: boolean;
  oceanView: boolean;
  beachAccess: boolean;
  hasPool: boolean;
  hasDock: boolean;
  gatedCommunity: boolean;
  furnished: boolean;
  hoaFees?: number;
  annualTaxes?: number;
  daysOnMarket: number;
  views: number;
  agent: Agent;
  agentId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Agent {
  id: string;
  name: string;
  email: string;
  phone: string;
  photo?: string;
  bio?: string;
  licenseNumber?: string;
  brokerage?: string;
  island: Island[];
  specialties: string[];
  yearsExperience: number;
  totalListings: number;
  totalSold: number;
  rating: number;
  reviewCount: number;
  verified: boolean;
  breaMember: boolean;
}

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  url: string;
  imageUrl?: string;
  source: NewsSource;
  publishedAt: string;
  category?: string;
}

export type NewsSource = 'Tribune 242' | 'Eyewitness News' | 'OurNews';

export interface SearchFilters {
  island?: Island;
  propertyType?: PropertyType;
  minPrice?: number;
  maxPrice?: number;
  minBeds?: number;
  minBaths?: number;
  minSqft?: number;
  maxSqft?: number;
  oceanFront?: boolean;
  oceanView?: boolean;
  hasPool?: boolean;
  hasDock?: boolean;
  status?: ListingStatus;
  query?: string;
}

export interface MarketStats {
  medianPrice: number;
  avgPricePerSqFt: number;
  totalListings: number;
  totalSold: number;
  avgDaysOnMarket: number;
  island: Island;
}
