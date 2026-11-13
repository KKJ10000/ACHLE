import { supabase } from '@/lib/supabase';
import type { Closet, Listing, ListingGender, Profile } from '@/types';

export const LISTING_COLUMNS = 'id, owner_id, title, description, category, garment_type, closet, gender, brand, location_city, occasion, size, condition, daily_price, deposit_amount, image_url, gallery_urls, available_from, available_to, status, is_demo, review_note, created_at';

export type MarketplaceFilters = {
  closet: Closet | 'all';
  gender: ListingGender | 'all';
  garmentType: string;
  size: string;
  maxPrice: number | null;
  occasion: string;
  brand: string;
  location: string;
  startDate: string;
  endDate: string;
  search: string;
};

export const EMPTY_FILTERS: MarketplaceFilters = {
  closet: 'all',
  gender: 'all',
  garmentType: '',
  size: '',
  maxPrice: null,
  occasion: '',
  brand: '',
  location: '',
  startDate: '',
  endDate: '',
  search: '',
};

export type OwnerProfile = Pick<Profile, 'id' | 'username' | 'display_name' | 'bio'>;

const escapeLike = (value: string) => value.replace(/[\\%_]/g, (char) => `\\${char}`);

export async function fetchMarketplaceListings(filters: MarketplaceFilters): Promise<{ listings: Listing[]; error: string | null }> {
  if (filters.startDate && filters.endDate && filters.endDate < filters.startDate) {
    return { listings: [], error: 'The end date must be on or after the start date.' };
  }

  let query = supabase
    .from('listings')
    .select(LISTING_COLUMNS)
    .eq('status', 'active')
    .order('created_at', { ascending: false });

  if (filters.closet !== 'all') query = query.eq('closet', filters.closet);
  if (filters.gender !== 'all') query = query.in('gender', [filters.gender, 'unisex']);
  if (filters.garmentType) query = query.eq('garment_type', filters.garmentType);
  if (filters.size) query = query.eq('size', filters.size);
  if (filters.maxPrice !== null) query = query.lte('daily_price', filters.maxPrice);
  if (filters.occasion.trim()) query = query.ilike('occasion', `%${escapeLike(filters.occasion.trim())}%`);
  if (filters.brand.trim()) query = query.ilike('brand', `%${escapeLike(filters.brand.trim())}%`);
  if (filters.location.trim()) query = query.ilike('location_city', `%${escapeLike(filters.location.trim())}%`);
  if (filters.startDate && filters.endDate) {
    query = query.lte('available_from', filters.startDate).gte('available_to', filters.endDate);
  }

  const { data, error } = await query;
  if (error || !data) {
    return { listings: [], error: 'Pieces could not be loaded. Check your connection and try again.' };
  }

  const term = filters.search.trim().toLowerCase();
  const listings = (data as Listing[]).filter((listing) =>
    !term || [listing.title, listing.brand, listing.description, listing.garment_type].some((value) => value.toLowerCase().includes(term)),
  );
  return { listings, error: null };
}

export async function fetchListingDetail(listingId: string): Promise<{ listing: Listing | null; owner: OwnerProfile | null; error: string | null }> {
  const { data, error } = await supabase.from('listings').select(LISTING_COLUMNS).eq('id', listingId).maybeSingle();
  if (error) return { listing: null, owner: null, error: 'This piece could not be loaded. Please try again.' };
  if (!data) return { listing: null, owner: null, error: 'This piece is no longer available.' };

  const listing = data as Listing;
  if (!listing.owner_id) return { listing, owner: null, error: null };

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id, username, display_name, bio')
    .eq('id', listing.owner_id)
    .maybeSingle();
  return { listing, owner: profileError ? null : (profile as OwnerProfile | null), error: null };
}

export async function fetchOwnerActiveListings(ownerId: string, excludeId: string): Promise<{ listings: Listing[]; error: string | null }> {
  const { data, error } = await supabase
    .from('listings')
    .select(LISTING_COLUMNS)
    .eq('owner_id', ownerId)
    .eq('status', 'active')
    .neq('id', excludeId)
    .order('created_at', { ascending: false })
    .limit(6);
  if (error || !data) return { listings: [], error: 'Other pieces could not be loaded.' };
  return { listings: data as Listing[], error: null };
}

export function formatRupees(amount: number) {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatListingDate(value: string) {
  return new Date(`${value}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}
