import type { Closet } from '@/types';

export type PublicNavItem = { label: string; to: string };

export const PUBLIC_ROUTES = {
  home: '/',
  discover: '/discover',
  designer: '/designer-closet',
  creator: '/creator-closet',
  community: '/community-closet',
  boutique: '/boutique-closet',
  howItWorks: '/how-it-works',
  listWardrobe: '/list-your-wardrobe',
} as const;

export const OCCASIONS = ['Wedding', 'Wedding guest', 'Engagement', 'Festive', 'Party', 'Birthday', 'Date night', 'Corporate', 'Photoshoot', 'College festival'] as const;

export type ClosetPageContent = {
  closet: Closet;
  path: string;
  eyebrow: string;
  title: string;
  intro: string;
  image: string;
  imageAlt: string;
  highlights: { title: string; detail: string }[];
};

export const CLOSET_PAGES: Record<'designer' | 'creator' | 'community' | 'boutique', ClosetPageContent> = {
  designer: {
    closet: 'designer',
    path: PUBLIC_ROUTES.designer,
    eyebrow: 'The designer edit',
    title: 'Designer Closet',
    intro: 'Exceptional pieces from Indian designers and fashion houses, made available to rent for the occasions that deserve them.',
    image: 'https://images.pexels.com/photos/12959396/pexels-photo-12959396.jpeg?auto=compress&cs=tinysrgb&w=1600',
    imageAlt: 'Bride in a red embroidered lehenga with ornate jewellery',
    highlights: [
      { title: 'Designer collections', detail: 'Rent directly from the ateliers behind the pieces.' },
      { title: 'Occasion-ready', detail: 'Bridal, festive and evening wear, cleaned and inspected before every rental.' },
      { title: 'Shared with designers', detail: 'Designers keep ownership and earn from every rental.' },
    ],
  },
  creator: {
    closet: 'creator',
    path: PUBLIC_ROUTES.creator,
    eyebrow: 'Style voices',
    title: 'Creator Closet',
    intro: 'Rent the exact outfits worn and curated by your favourite creators and influencers. Every piece tells a story, now you can wear it.',
    image: 'https://images.pexels.com/photos/7304347/pexels-photo-7304347.jpeg?auto=compress&cs=tinysrgb&w=1600',
    imageAlt: 'Stylish women in elegant dresses during a studio fashion shoot',
    highlights: [
      { title: 'Creator curated', detail: 'Hand-picked by style influencers.' },
      { title: 'Unique finds', detail: 'Pieces you will not find in stores.' },
      { title: 'Direct from wardrobes', detail: 'Real pieces from real closets.' },
    ],
  },
  community: {
    closet: 'community',
    path: PUBLIC_ROUTES.community,
    eyebrow: 'Earn from what you own',
    title: 'Community Closet',
    intro: 'Anyone with suitable garments can list them on ACHLÉ, set a daily price and earn every time someone rents them. Every piece is reviewed before it appears here.',
    image: 'https://images.pexels.com/photos/10689371/pexels-photo-10689371.jpeg?auto=compress&cs=tinysrgb&w=1600',
    imageAlt: 'Dresses on hangers in a bright boutique',
    highlights: [
      { title: 'Set your price', detail: 'Choose the daily rate and the dates you are willing to lend.' },
      { title: 'We review every listing', detail: 'Photos, condition and details are checked before publishing.' },
      { title: 'Cleaned and inspected', detail: 'Every rental is inspected and cleaned before it goes out again.' },
    ],
  },
  boutique: {
    closet: 'boutique',
    path: PUBLIC_ROUTES.boutique,
    eyebrow: 'Local boutiques',
    title: 'Boutique Closet',
    intro: 'Independent boutiques and fashion studios in Pune offer their inventory through ACHLÉ, so customers discover local pieces and boutiques reach new clients.',
    image: 'https://images.pexels.com/photos/11911863/pexels-photo-11911863.jpeg?auto=compress&cs=tinysrgb&w=1600',
    imageAlt: 'Chic fashion display at a clothing store',
    highlights: [
      { title: 'Local inventory', detail: 'Pieces from boutiques you can find across Pune.' },
      { title: 'Managed bookings', detail: 'One calendar and one checkout for every boutique.' },
      { title: 'Partner with ACHLÉ', detail: 'Bring your inventory to a new set of customers.' },
    ],
  },
};

export const DISCOVER_CONTENT = {
  eyebrow: 'Discover',
  title: 'Rent the whole edit',
  intro: 'Every approved piece from all four closets, in one place. Search by name, brand or occasion.',
  image: 'https://images.pexels.com/photos/20078834/pexels-photo-20078834.jpeg?auto=compress&cs=tinysrgb&w=1600',
  imageAlt: 'Woman in a pink gown against a vibrant backdrop',
};
