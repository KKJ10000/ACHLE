export type Theme = 'daylight' | 'after-hours';

export type Profile = {
  id: string;
  username: string;
  display_name: string;
  bio: string;
  avatar_url: string | null;
};

export type RentalListing = {
  id: string;
  title: string;
  category: string;
  image_url: string;
  size: string;
  daily_price: number;
  available_from: string;
  available_to: string;
  owner_id?: string;
  is_demo?: boolean;
};

export type Closet = 'designer' | 'community' | 'creator' | 'boutique';
export type ListingGender = 'women' | 'men' | 'unisex';
export type ListingStatus = 'draft' | 'pending_review' | 'active' | 'paused' | 'rejected';
export type GarmentType = 'dress' | 'lehenga' | 'saree' | 'sherwani' | 'suit' | 'jacket' | 'kurta' | 'bag' | 'footwear' | 'jewellery' | 'watch' | 'accessory' | 'other';

export type Listing = {
  id: string;
  owner_id: string | null;
  title: string;
  description: string;
  category: string;
  garment_type: GarmentType;
  closet: Closet;
  gender: ListingGender;
  brand: string;
  location_city: string;
  occasion: string;
  size: string;
  condition: string;
  daily_price: number;
  deposit_amount: number;
  image_url: string;
  gallery_urls: string[];
  available_from: string;
  available_to: string;
  status: ListingStatus;
  is_demo: boolean;
  review_note: string;
  created_at: string;
};

export const CLOSET_LABELS: Record<Closet, string> = {
  designer: 'Designer Closet',
  community: 'Community Closet',
  creator: 'Creator Closet',
  boutique: 'Boutique Closet',
};

export const CLOSET_DESCRIPTIONS: Record<Closet, string> = {
  designer: 'Premium Indian designers and exclusive rental collections.',
  community: 'Pieces lent by individual wardrobe owners, at prices they set.',
  creator: 'Wardrobes and curated outfits from fashion creators and stylists.',
  boutique: 'Rental inventory from local boutiques and independent studios.',
};

export const GARMENT_TYPE_LABELS: Record<GarmentType, string> = {
  dress: 'Dress',
  lehenga: 'Lehenga',
  saree: 'Saree',
  sherwani: 'Sherwani',
  suit: 'Suit',
  jacket: 'Jacket',
  kurta: 'Kurta',
  bag: 'Bag',
  footwear: 'Footwear',
  jewellery: 'Jewellery',
  watch: 'Watch',
  accessory: 'Accessory',
  other: 'Other',
};

export const GENDER_LABELS: Record<ListingGender, string> = {
  women: 'Women',
  men: 'Men',
  unisex: 'Unisex',
};

export const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'One size'] as const;

export type CommunityPost = {
  id: string;
  author_id?: string | null;
  creator_name: string;
  creator_handle: string;
  image_url: string;
  caption: string;
  post_type: 'look' | 'gratitude';
  likes: number;
  created_at: string;
};

export type WorkflowStatus =
  | 'booking_confirmed'
  | 'awaiting_owner_handover'
  | 'collected'
  | 'care_centre_intake'
  | 'cleaning'
  | 'quality_approved'
  | 'out_for_delivery'
  | 'delivered'
  | 'rental_active'
  | 'return_scheduled'
  | 'return_collected'
  | 'return_care_centre'
  | 'return_inspection'
  | 'final_cleaning'
  | 'available_again'
  | 'exception';

export type Booking = {
  id: string;
  listing_id: string;
  garment_id: string | null;
  renter_id: string;
  start_date: string;
  end_date: string;
  total_amount: number;
  status: string;
  workflow_status: WorkflowStatus;
  created_at: string;
};

export type WorkflowEvent = {
  id: string;
  booking_id: string;
  garment_id: string;
  event_type: WorkflowStatus;
  actor_id: string;
  location: string;
  note: string;
  created_at: string;
};

export type Garment = {
  id: string;
  listing_id: string;
  owner_id: string;
  qr_token: string;
  care_instructions: string;
  condition: string;
  minimum_rental_days: number;
  fulfilment_model: 'achle_managed' | 'owner_direct' | 'approved_partner';
  inventory_status: string;
  created_at: string;
};

export type CareCycle = {
  id: string;
  booking_id: string;
  garment_id: string;
  stage: string;
  cleaning_method: string;
  status: string;
  notes: string;
  completed_at: string | null;
  created_at: string;
};

export type DeliveryAssignment = {
  id: string;
  booking_id: string;
  assignment_type: string;
  assigned_to: string | null;
  status: string;
  completed_at: string | null;
  created_at: string;
};

export type AccountRole = {
  user_id: string;
  role: 'owner' | 'collection' | 'care' | 'delivery' | 'admin';
};

export const WORKFLOW_LABELS: Record<WorkflowStatus, string> = {
  booking_confirmed: 'Booking confirmed',
  awaiting_owner_handover: 'Awaiting owner handover',
  collected: 'Collected from owner',
  care_centre_intake: 'Received at care centre',
  cleaning: 'Cleaning & inspection',
  quality_approved: 'Quality approved',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  rental_active: 'Rental active',
  return_scheduled: 'Return scheduled',
  return_collected: 'Return collected',
  return_care_centre: 'Back at care centre',
  return_inspection: 'Return inspection',
  final_cleaning: 'Final cleaning',
  available_again: 'Available again',
  exception: 'Exception flagged',
};

export const WORKFLOW_ORDER: WorkflowStatus[] = [
  'booking_confirmed',
  'awaiting_owner_handover',
  'collected',
  'care_centre_intake',
  'cleaning',
  'quality_approved',
  'out_for_delivery',
  'delivered',
  'rental_active',
  'return_scheduled',
  'return_collected',
  'return_care_centre',
  'return_inspection',
  'final_cleaning',
  'available_again',
];
