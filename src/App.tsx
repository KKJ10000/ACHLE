import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { supabase } from '@/lib/supabase';
import type { Session } from '@supabase/supabase-js';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  CircleUserRound,
  ChevronDown,
  Heart,
  LayoutDashboard,
  MessageCircle,
  Plus,
  Share2,
  UserPlus,
  Menu,
  MapPin,
  Search,
  Sun,
  Moon,
  X,
} from 'lucide-react';
import { CareCycleEditorial } from '@/components/CareCycleEditorial';
import { BookingTracking } from '@/components/BookingTracking';
import { OwnerDashboard } from '@/components/OwnerDashboard';
import { OperatorDashboard } from '@/components/OperatorDashboard';
import { CareDashboard } from '@/components/CareDashboard';
import { AdminDashboard } from '@/components/AdminDashboard';
import type { AccountRole } from '@/types';

const heroImage = 'https://images.pexels.com/photos/18346856/pexels-photo-18346856.jpeg?auto=compress&cs=tinysrgb&w=1400';

const looks = [
  {
    title: 'Soft tailoring',
    creator: 'Maya S.',
    location: 'Koregaon Park, Pune',
    category: 'Everyday',
    image: 'https://images.pexels.com/photos/27580989/pexels-photo-27580989.jpeg?auto=compress&cs=tinysrgb&w=900',
    item: 'The Linen Set',
    price: '₹890 / 3 days',
    audience: 'Women',
  },
  {
    title: 'After dark',
    creator: 'Rhea Kapoor',
    location: 'Viman Nagar, Pune',
    category: 'Occasion',
    image: 'https://images.pexels.com/photos/29234827/pexels-photo-29234827.jpeg?auto=compress&cs=tinysrgb&w=900',
    item: 'Noir Slip Dress',
    price: '₹1,250 / 3 days',
    audience: 'Women',
  },
  {
    title: 'City uniform',
    creator: 'Anaya J.',
    location: 'Kalyani Nagar, Pune',
    category: 'Work',
    image: 'https://images.pexels.com/photos/30363110/pexels-photo-30363110.jpeg?auto=compress&cs=tinysrgb&w=900',
    item: 'The Edit Blazer',
    price: '₹980 / 3 days',
    audience: 'Unisex',
  },
  {
    title: 'The new neutral',
    creator: 'Ishaan V.',
    location: 'Baner, Pune',
    category: 'Weekend',
    image: 'https://images.pexels.com/photos/33401558/pexels-photo-33401558.jpeg?auto=compress&cs=tinysrgb&w=900',
    item: 'Olive Utility Coat',
    price: '₹740 / 3 days',
    audience: 'Men',
  },
  {
    title: 'Light layers',
    creator: 'Sana Mehta',
    location: 'Aundh, Pune',
    category: 'Weekend',
    image: 'https://images.pexels.com/photos/17664841/pexels-photo-17664841.jpeg?auto=compress&cs=tinysrgb&w=900',
    item: 'Studio Knit',
    price: '₹650 / 3 days',
    audience: 'Women',
  },
  {
    title: 'Main character',
    creator: 'Kavya R.',
    location: 'Camp, Pune',
    category: 'Occasion',
    image: 'https://images.pexels.com/photos/40167807/pexels-photo-40167807.jpeg?auto=compress&cs=tinysrgb&w=900',
    item: 'Sculpted Midi',
    price: '₹1,100 / 3 days',
    audience: 'Women',
  },
];

const filters = ['All looks', 'Everyday', 'Occasion', 'Work', 'Weekend'];
const audienceFilters = ['All styles', 'Women', 'Men', 'Unisex'];
const departments = [
  { title: 'Traditional & ethnic', detail: 'Sarees, kurtas, sherwanis and festive sets', image: 'https://images.pexels.com/photos/20431931/pexels-photo-20431931.jpeg?auto=compress&cs=tinysrgb&w=900', href: '#looks' },
  { title: 'Accessories', detail: 'Bags, watches, jewellery and footwear', image: 'https://images.pexels.com/photos/34976481/pexels-photo-34976481.jpeg?auto=compress&cs=tinysrgb&w=900', href: '#looks' },
  { title: 'Men’s edit', detail: 'Contemporary, festive and occasion-ready', image: 'https://images.pexels.com/photos/9064117/pexels-photo-9064117.jpeg?auto=compress&cs=tinysrgb&w=900', href: '#looks' },
];

type RentalListing = {
  id: string;
  title: string;
  category: string;
  image_url: string;
  size: string;
  daily_price: number;
  available_from: string;
  available_to: string;
};

type Profile = {
  id: string;
  username: string;
  display_name: string;
  bio: string;
  avatar_url: string | null;
};

type CommunityPost = {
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

const sampleCommunityPosts: CommunityPost[] = [
  { id: 'sample-arjun', creator_name: 'Arjun Mehra', creator_handle: '@arjunwears', image_url: 'https://images.pexels.com/photos/20431931/pexels-photo-20431931.jpeg?auto=compress&cs=tinysrgb&w=900', caption: 'The kurta set made the whole evening feel easy. Rented locally, worn fully, returned happily.', post_type: 'gratitude', likes: 24, created_at: '2026-10-17' },
  { id: 'sample-nia', creator_name: 'Nia Kapoor', creator_handle: '@niakapur', image_url: 'https://images.pexels.com/photos/2723623/pexels-photo-2723623.jpeg?auto=compress&cs=tinysrgb&w=900', caption: 'A little colour, a borrowed drape, and one very good family celebration.', post_type: 'look', likes: 38, created_at: '2026-10-16' },
  { id: 'sample-devika', creator_name: 'Devika Rao', creator_handle: '@devikastyles', image_url: 'https://images.pexels.com/photos/34976481/pexels-photo-34976481.jpeg?auto=compress&cs=tinysrgb&w=900', caption: 'The accessories did all the talking. Thank you for making occasion dressing less wasteful.', post_type: 'gratitude', likes: 31, created_at: '2026-10-15' },
];

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
};

function Reveal({ children, className = '', delay = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(element);
        }
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px' },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const style = { '--reveal-delay': `${delay}ms` } as CSSProperties;

  return <div ref={ref} className={`reveal ${isVisible ? 'is-visible' : ''} ${className}`} style={style}>{children}</div>;
}

function App() {
  const [activeFilter, setActiveFilter] = useState('All looks');
  const [saved, setSaved] = useState<string[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [audienceFilter, setAudienceFilter] = useState('All styles');
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [theme, setTheme] = useState<'daylight' | 'after-hours'>(() => {
    const storedTheme = window.localStorage.getItem('achle-theme');
    return storedTheme === 'after-hours' ? 'after-hours' : 'daylight';
  });
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(sampleCommunityPosts);
  const [likedPostIds, setLikedPostIds] = useState<string[]>(() => JSON.parse(window.localStorage.getItem('achle-liked-posts') ?? '[]') as string[]);
  const [communityError, setCommunityError] = useState('');
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerType, setComposerType] = useState<'look' | 'gratitude'>('look');
  const [composerCaption, setComposerCaption] = useState('');
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authUsername, setAuthUsername] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authSuccess, setAuthSuccess] = useState('');
  const [profileCompletionOpen, setProfileCompletionOpen] = useState(false);
  const [completionName, setCompletionName] = useState('');
  const [completionUsername, setCompletionUsername] = useState('');
  const [completionError, setCompletionError] = useState('');
  const [completionBusy, setCompletionBusy] = useState(false);
  const [profileEditing, setProfileEditing] = useState(false);
  const [profileBio, setProfileBio] = useState('');
  const [savedPostIds, setSavedPostIds] = useState<string[]>([]);
  const [listingTitle, setListingTitle] = useState('');
  const [listingCategory, setListingCategory] = useState('clothing');
  const [listingPrice, setListingPrice] = useState('');
  const [listingStart, setListingStart] = useState('');
  const [listingEnd, setListingEnd] = useState('');
  const [listingError, setListingError] = useState('');
  const [rentalListings, setRentalListings] = useState<RentalListing[]>([]);
  const [bookingStart, setBookingStart] = useState('');
  const [bookingEnd, setBookingEnd] = useState('');
  const [bookingMessage, setBookingMessage] = useState('');
  const [followingIds, setFollowingIds] = useState<string[]>([]);
  const [selectedListingId, setSelectedListingId] = useState('');
  const [composerFile, setComposerFile] = useState<File | null>(null);
  const [listingFile, setListingFile] = useState<File | null>(null);
  const [listingCareInstructions, setListingCareInstructions] = useState('');
  const [listingMinDays, setListingMinDays] = useState('1');
  const [listingFulfilment, setListingFulfilment] = useState<'achle_managed' | 'owner_direct'>('achle_managed');
  const [listingCondition, setListingCondition] = useState('good');
  const [accountRole, setAccountRole] = useState<AccountRole | null>(null);
  const [page, setPage] = useState<'home' | 'tracking' | 'dashboard'>('home');
  const [trackingBookingId, setTrackingBookingId] = useState<string | null>(null);
  const [myBookings, setMyBookings] = useState<{ id: string; start_date: string; end_date: string; listing: { title: string } | null; workflow_status: string }[]>([]);

  useEffect(() => {
    const loadListings = async () => {
      const { data } = await supabase.from('listings').select('id, title, category, image_url, size, daily_price, available_from, available_to').eq('status', 'active').order('created_at', { ascending: false });
      setRentalListings((data ?? []) as RentalListing[]);
    };
    void loadListings();

    const loadSession = async () => {
      const { data } = await supabase.auth.getSession();
      setSession(data.session);
    };
    void loadSession();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => authListener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const loadAccountData = async () => {
      if (!session?.user.id) {
        setProfile(null);
        return;
      }
      const [{ data: profileData }, { data: savedData }] = await Promise.all([
        supabase.from('profiles').select('id, username, display_name, bio, avatar_url').eq('id', session.user.id).maybeSingle(),
        supabase.from('saved_looks').select('post_id').eq('user_id', session.user.id),
      ]);
      const { data: followsData } = await supabase.from('follows').select('following_id').eq('follower_id', session.user.id);
      setFollowingIds((followsData ?? []).map((item) => item.following_id as string));
      setProfile(profileData as Profile | null);
      setProfileBio(profileData?.bio ?? '');
      if (!profileData) setProfileCompletionOpen(true);
      setSavedPostIds((savedData ?? []).map((item) => item.post_id as string));
      const { data: roleData } = await supabase.from('account_roles').select('user_id, role').eq('user_id', session.user.id).maybeSingle();
      setAccountRole(roleData as AccountRole | null);
      const { data: bookingsData } = await supabase.from('bookings').select('id, start_date, end_date, workflow_status, listing:listings(title)').eq('renter_id', session.user.id).order('created_at', { ascending: false }).limit(10);
      setMyBookings((bookingsData ?? []) as unknown as typeof myBookings);
    };
    void loadAccountData();
  }, [session]);

  useEffect(() => {
    const loadCommunityPosts = async () => {
      const { data, error } = await supabase.from('community_posts').select('*').order('created_at', { ascending: false });
      if (error) {
        setCommunityError('The community feed is temporarily unavailable. Showing sample looks for now.');
        return;
      }
      if (data?.length) setCommunityPosts(data as CommunityPost[]);
    };

    void loadCommunityPosts();
  }, []);

  useEffect(() => {
    window.localStorage.setItem('achle-liked-posts', JSON.stringify(likedPostIds));
  }, [likedPostIds]);

  useEffect(() => {
    const updateScrollProgress = () => {
      const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0);
    };

    updateScrollProgress();
    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollProgress);
  }, []);

  const filteredLooks = useMemo(() => {
    const normalizedSearch = search.toLowerCase().trim();
    return looks.filter((look) => {
      const matchesFilter = activeFilter === 'All looks' || look.category === activeFilter;
      const matchesAudience = audienceFilter === 'All styles' || look.audience === audienceFilter;
      const matchesSearch = !normalizedSearch || `${look.title} ${look.item} ${look.creator} ${look.audience}`.toLowerCase().includes(normalizedSearch);
      return matchesFilter && matchesAudience && matchesSearch;
    });
  }, [activeFilter, audienceFilter, search]);

  const toggleSaved = (title: string) => {
    setSaved((current) => current.includes(title) ? current.filter((item) => item !== title) : [...current, title]);
  };

  const normaliseUsername = (raw: string) => raw.trim().toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 24);

  const submitAuth = async () => {
    setAuthBusy(true);
    setAuthError('');
    setAuthSuccess('');

    if (authMode === 'signup') {
      if (authPassword.length < 8) {
        setAuthError('Choose a password with at least 8 characters, including letters and numbers.');
        setAuthBusy(false);
        return;
      }
      if (!/[a-zA-Z]/.test(authPassword) || !/[0-9]/.test(authPassword)) {
        setAuthError('Your password should include both letters and numbers to make it harder to guess.');
        setAuthBusy(false);
        return;
      }
      if (!authEmail.trim()) {
        setAuthError('Please enter your email address.');
        setAuthBusy(false);
        return;
      }
      if (!normaliseUsername(authUsername)) {
        setAuthError('Please choose a username with 1–24 letters, numbers, or underscores.');
        setAuthBusy(false);
        return;
      }
    }

    let result: { error: { code?: string; message?: string } | null; data: { user: { id: string; identities?: unknown[] } | null; session: Session | null } };
    try {
      result = authMode === 'login'
        ? await supabase.auth.signInWithPassword({ email: authEmail.trim(), password: authPassword })
        : await supabase.auth.signUp({ email: authEmail.trim(), password: authPassword });
    } catch {
      setAuthError('We could not reach the sign-in service. Check your internet connection and try again.');
      setAuthBusy(false);
      return;
    }

    if (result.error || !result.data.user) {
      const code = result.error?.code;
      const msg = (result.error?.message ?? '').toLowerCase();
      if (!code && (msg.includes('fetch') || msg.includes('network'))) {
        setAuthError('We could not reach the sign-in service. Check your internet connection and try again.');
      } else if (code === 'weak_password') {
        setAuthError('That password has appeared in a known data breach and is not safe to use. Please choose a different, unique password.');
      } else if (code === 'user_already_exists' || msg.includes('already')) {
        setAuthError('An account with that email already exists. Try signing in instead.');
      } else if (code === 'invalid_credentials' || (authMode === 'login' && result.error)) {
        setAuthError('The email or password you entered does not match an account. Please check and try again.');
      } else if (msg.includes('rate limit') || msg.includes('too many')) {
        setAuthError('Too many attempts in a short time. Please wait a moment and try again.');
      } else {
        setAuthError(result.error?.message ?? 'We could not complete that request. Check your details and try again.');
      }
      setAuthBusy(false);
      return;
    }

    if (authMode === 'signup' && result.data.user.identities?.length === 0) {
      setAuthError('An account with that email already exists. Try signing in instead.');
      setAuthBusy(false);
      return;
    }

    if (authMode === 'signup' && !result.data.session) {
      setAuthSuccess('Your account was created. Please confirm your email using the link we sent you, then sign in.');
      setAuthPassword('');
      setAuthMode('login');
      setAuthBusy(false);
      return;
    }

    if (authMode === 'signup' && result.data.session) {
      const safeUsername = normaliseUsername(authUsername);
      const { error: profileError } = await supabase.from('profiles').insert(
        { id: result.data.user.id, username: safeUsername, display_name: authName.trim() || 'Achlé member' },
      );
      if (profileError && profileError.code !== '23505') {
        setAuthError('Your account was created, but your profile could not be saved yet. You can complete your profile from the account panel.');
        setProfileCompletionOpen(true);
        setCompletionName(authName.trim());
        setCompletionUsername(safeUsername);
        setAuthBusy(false);
        return;
      }
      if (profileError && profileError.message.includes('profiles_username_key')) {
        setAuthError('That username is already taken. Please choose a different one to finish setting up your profile.');
        setProfileCompletionOpen(true);
        setCompletionName(authName.trim());
        setCompletionUsername('');
        setAuthBusy(false);
        return;
      }
      // The auth listener loads account data as soon as signUp returns a session,
      // which can run before the insert above lands. Re-read the profile so the
      // new account shows its name and username without a manual refresh.
      const { data: freshProfile } = await supabase.from('profiles').select('id, username, display_name, bio, avatar_url').eq('id', result.data.user.id).maybeSingle();
      if (freshProfile) {
        setProfile(freshProfile as Profile);
        setProfileBio(freshProfile.bio ?? '');
        setProfileCompletionOpen(false);
      }
    }

    setAuthBusy(false);
    setAuthOpen(false);
    setAuthPassword('');
    setAuthSuccess('');
  };

  const completeProfile = async () => {
    if (!session) return;
    setCompletionBusy(true);
    setCompletionError('');
    const safeUsername = normaliseUsername(completionUsername);
    if (!safeUsername) {
      setCompletionError('Choose a username with 1–24 letters, numbers, or underscores.');
      setCompletionBusy(false);
      return;
    }
    const { error } = await supabase.from('profiles').insert(
      { id: session.user.id, username: safeUsername, display_name: completionName.trim() || 'Achlé member' },
    );
    if (error && error.code !== '23505') {
      setCompletionError('Your profile could not be saved yet. Please try again.');
      setCompletionBusy(false);
      return;
    }
    if (error && error.message.includes('profiles_username_key')) {
      setCompletionError('That username is already taken. Please choose a different one.');
      setCompletionBusy(false);
      return;
    }
    const { data } = await supabase.from('profiles').select('id, username, display_name, bio, avatar_url').eq('id', session.user.id).maybeSingle();
    setProfile(data as Profile | null);
    setProfileCompletionOpen(false);
    setCompletionError('');
    setCompletionBusy(false);
  };

  const saveCommunityPost = async (postId: string) => {
    if (!session) {
      setAuthOpen(true);
      return;
    }
    const isSaved = savedPostIds.includes(postId);
    setSavedPostIds((current) => isSaved ? current.filter((id) => id !== postId) : [...current, postId]);
    const result = isSaved
      ? await supabase.from('saved_looks').delete().eq('user_id', session.user.id).eq('post_id', postId)
      : await supabase.from('saved_looks').insert({ user_id: session.user.id, post_id: postId });
    if (result.error) setAuthError('Your saved looks could not be updated. Please try again.');
  };

  const updateProfile = async () => {
    if (!session || !profile) return;
    const { data, error } = await supabase.from('profiles').update({ bio: profileBio }).eq('id', session.user.id).select('id, username, display_name, bio, avatar_url').maybeSingle();
    if (error || !data) {
      setAuthError('Your profile could not be saved yet. Please try again.');
      return;
    }
    setProfile(data as Profile);
    setProfileEditing(false);
  };

  const uploadImage = async (file: File | null) => {
    if (!session || !file) return heroImage;
    const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const path = `${session.user.id}/${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage.from('user-images').upload(path, file, { contentType: file.type, upsert: false });
    if (error) return null;
    const { data } = supabase.storage.from('user-images').getPublicUrl(path);
    return data.publicUrl;
  };

  const toggleFollow = async (followingId: string | null | undefined) => {
    if (!followingId || followingId === session?.user.id) return;
    if (!session) {
      setAuthOpen(true);
      return;
    }
    const isFollowing = followingIds.includes(followingId);
    const result = isFollowing
      ? await supabase.from('follows').delete().eq('follower_id', session.user.id).eq('following_id', followingId)
      : await supabase.from('follows').insert({ follower_id: session.user.id, following_id: followingId });
    if (result.error) {
      setCommunityError('That follow action could not be saved. Please try again.');
      return;
    }
    setFollowingIds((current) => isFollowing ? current.filter((id) => id !== followingId) : [...current, followingId]);
  };

  const createListing = async () => {
    if (!session) return;
    setListingError('');
    const price = Number(listingPrice);
    const minDays = Number(listingMinDays);
    if (!listingTitle.trim() || !Number.isFinite(price) || price < 0 || !listingStart || !listingEnd) {
      setListingError('Add a title, valid price, and available dates.');
      return;
    }
    const imageUrl = await uploadImage(listingFile);
    if (!imageUrl) {
      setListingError('The image could not be uploaded. Please choose a JPG, PNG, or WebP image under 5 MB.');
      return;
    }
    const { data, error } = await supabase.from('listings').insert({ title: listingTitle.trim(), category: listingCategory, image_url: imageUrl, daily_price: price, available_from: listingStart, available_to: listingEnd }).select('id, title, category, image_url, size, daily_price, available_from, available_to, owner_id').maybeSingle();
    if (error || !data) {
      setListingError('This listing could not be saved. Please check the dates and try again.');
      return;
    }
    await supabase.from('garments').insert({
      listing_id: (data as { id: string }).id,
      care_instructions: listingCareInstructions.trim(),
      condition: listingCondition,
      minimum_rental_days: Number.isFinite(minDays) && minDays >= 1 ? minDays : 1,
      fulfilment_model: listingFulfilment,
    });
    setListingTitle('');
    setListingPrice('');
    setListingStart('');
    setListingEnd('');
    setListingFile(null);
    setListingCareInstructions('');
    setListingMinDays('1');
    setRentalListings((current) => [data as RentalListing, ...current]);
  };

  const requestBooking = async (listingId: string) => {
    setBookingMessage('');
    if (!session) {
      setAuthOpen(true);
      return;
    }
    if (!bookingStart || !bookingEnd) {
      setBookingMessage('Choose a start and end date first.');
      return;
    }
    const { error } = await supabase.rpc('create_booking', { p_listing_id: listingId, p_start_date: bookingStart, p_end_date: bookingEnd });
    setBookingMessage(error ? 'Those dates are unavailable or could not be reserved.' : 'Your rental request was recorded. Payment is not included yet.');
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setAuthOpen(false);
    setProfileCompletionOpen(false);
  };

  const changeTheme = (nextTheme: 'daylight' | 'after-hours') => {
    setTheme(nextTheme);
    window.localStorage.setItem('achle-theme', nextTheme);
  };

  const togglePostLike = async (post: CommunityPost) => {
    if (!session) {
      setAuthOpen(true);
      return;
    }
    const isLiked = likedPostIds.includes(post.id);
    const { data, error } = await supabase.rpc('toggle_community_like', { p_post_id: post.id, p_like: !isLiked });
    if (error || typeof data !== 'number') {
      setCommunityError('Your like could not be saved. Please try again.');
      return;
    }
    setLikedPostIds((current) => isLiked ? current.filter((id) => id !== post.id) : [...current, post.id]);
    setCommunityPosts((current) => current.map((item) => item.id === post.id ? { ...item, likes: data } : item));
  };

  const publishCommunityPost = async () => {
    const caption = composerCaption.trim();
    if (!caption) return;
    if (!session) {
      setAuthOpen(true);
      return;
    }
    const imageUrl = await uploadImage(composerFile);
    if (!imageUrl) {
      setCommunityError('The image could not be uploaded. Please choose a JPG, PNG, or WebP image under 5 MB.');
      return;
    }
    const { data: postData, error: postError } = await supabase.from('posts').insert({ caption, image_url: imageUrl, status: 'published' }).select('id').maybeSingle();
    if (postError || !postData) {
      setCommunityError('Your post could not be published yet. Please try again.');
      return;
    }
    if (selectedListingId) {
      const { error: linkError } = await supabase.from('post_listings').insert({ post_id: postData.id, listing_id: selectedListingId });
      if (linkError) {
        setCommunityError('Your post was saved, but the rental link could not be added.');
        return;
      }
    }
    const { data, error } = await supabase.from('community_posts').insert({ author_id: session.user.id, creator_name: profile?.display_name ?? 'Achlé member', creator_handle: profile ? `@${profile.username}` : '@yourstyle', image_url: imageUrl, caption, post_type: composerType }).select().maybeSingle();
    if (error || !data) {
      setCommunityError('Your post was saved, but the community feed could not refresh yet.');
      return;
    }
    setCommunityPosts((current) => [data as CommunityPost, ...current]);
    setComposerCaption('');
    setComposerFile(null);
    setSelectedListingId('');
    setComposerOpen(false);
  };

  const openDashboard = () => { setPage('dashboard'); setAuthOpen(false); };
  const openTracking = (bookingId: string) => { setTrackingBookingId(bookingId); setPage('tracking'); setAuthOpen(false); };

  if (page === 'tracking' && trackingBookingId && session) {
    return (
      <main className={`scroll-story theme-${theme} min-h-screen bg-[#f5f3ee] text-[#1c1c1a]`}>
        <BookingTracking bookingId={trackingBookingId} onBack={() => setPage('home')} />
      </main>
    );
  }

  if (page === 'dashboard' && session) {
    const role = accountRole?.role ?? 'owner';
    return (
      <main className={`scroll-story theme-${theme} min-h-screen bg-[#f5f3ee] text-[#1c1c1a]`}>
        <div className="dashboard-nav">
          <button className="tracking-back" onClick={() => setPage('home')}>← Back to Achlé</button>
          <span className="eyebrow">Role: {role}</span>
        </div>
        {role === 'admin' && <AdminDashboard session={session} onTrackBooking={openTracking} />}
        {role === 'care' && <CareDashboard session={session} />}
        {(role === 'collection' || role === 'delivery') && <OperatorDashboard session={session} />}
        {role === 'owner' && <OwnerDashboard session={session} onTrackBooking={openTracking} onListGarment={() => { setPage('home'); setAuthOpen(true); }} />}
      </main>
    );
  }

  return (
    <main className={`scroll-story theme-${theme} min-h-screen overflow-hidden bg-[#f5f3ee] text-[#1c1c1a]`}>
      <div className="scroll-progress" style={{ width: `${scrollProgress}%` }} />
      <div className="announcement-strip flex h-9 items-center overflow-hidden border-b border-[#1c1c1a] bg-[#d7f34a] text-[10px] font-bold uppercase tracking-[0.2em]">
        <div className="ticker flex min-w-max items-center gap-10 whitespace-nowrap">
          <span>New season, same closet</span><span>•</span><span>Rent locally in Pune</span><span>•</span><span>Wear more. Own less.</span><span>•</span><span>New season, same closet</span><span>•</span><span>Rent locally in Pune</span>
        </div>
      </div>

      <header className="relative z-20 mx-auto flex max-w-[1440px] items-center justify-between border-b border-[#1c1c1a]/20 px-5 py-5 md:px-10">
        <button className="flex items-center gap-2 md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Open menu">
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        <a href="#top" className="brand-mark absolute left-1/2 -translate-x-1/2 text-xl font-bold tracking-[0.32em] md:static md:translate-x-0">ACHLÉ</a>
        <nav className={`${menuOpen ? 'flex' : 'hidden'} absolute left-0 right-0 top-[68px] flex-col gap-5 border-b border-[#1c1c1a]/20 bg-[#f5f3ee] px-5 py-6 text-[11px] font-bold uppercase tracking-[0.15em] md:static md:flex md:flex-row md:items-center md:gap-7 md:border-0 md:bg-transparent md:p-0`}>
          <a className="nav-link active" href="#discover">Discover</a>
          <a className="nav-link" href="#rent">Rent</a>
          <a className="nav-link" href="#community">Looks</a>
          <a className="nav-link" href="#rewear">Rewear</a>
          <a className="nav-link" href="#list">List an outfit</a>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <button className="location-button hidden lg:flex" aria-label="Current location"><MapPin size={14} /> Pune <ChevronDown size={13} /></button>
          <button className="icon-button" onClick={() => setSearchOpen(!searchOpen)} aria-label="Search"><Search size={18} strokeWidth={1.7} /></button>
          <button className="icon-button hidden sm:block" aria-label="Saved looks"><Bookmark size={18} strokeWidth={1.7} /></button>
          <button className="profile-button" onClick={() => setAuthOpen(true)} aria-label="Open profile"><CircleUserRound size={19} strokeWidth={1.7} /><span>{profile?.display_name ?? 'Profile'}</span></button>
        </div>
      </header>

      {searchOpen && <div className="search-drawer mx-auto flex max-w-[1440px] items-center gap-3 border-b border-[#1c1c1a]/20 px-5 py-4 md:px-10"><Search size={18} /><input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} className="w-full bg-transparent text-sm outline-none" placeholder="Search looks, pieces or creators" /><button onClick={() => { setSearch(''); setSearchOpen(false); }}><X size={18} /></button></div>}

      <section id="top" className="mx-auto grid max-w-[1440px] gap-6 px-5 pb-16 pt-10 md:grid-cols-[0.86fr_1.14fr] md:px-10 md:pb-24 md:pt-16">
        <Reveal className="flex flex-col justify-between py-4 md:py-10">
          <div>
            <div className="eyebrow mb-8 flex items-center gap-3"><span className="h-2 w-2 rounded-full bg-[#f17b68]" /> Pune / India — 01.26</div>
            <h1 className="max-w-[620px] text-[clamp(3.7rem,8vw,8.8rem)] font-semibold leading-[0.86] tracking-[-0.08em]">Great outfits.<br /><em className="font-serif font-normal tracking-[-0.06em]">More</em> occasions.<br /><span className="coral-word">Less ownership.</span></h1>
            <p className="mt-10 max-w-[390px] text-base leading-7 text-[#5f5b55] md:text-lg">Discover exceptional outfits through the people who wear them. Rent locally, find your style, and give great fashion another life.</p>
            <div className="mt-9 flex flex-wrap gap-3"><a href="#looks" className="primary-button">Explore looks <ArrowUpRight size={16} /></a><a href="#how-it-works" className="secondary-button">How it works <ArrowDownRight size={16} /></a></div>
          </div>
          <div className="mt-16 flex items-end justify-between border-t border-[#1c1c1a]/20 pt-5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#5f5b55] md:mt-10"><span>Curated in Pune</span><span>Scroll to explore ↓</span></div>
        </Reveal>
        <Reveal className="hero-frame relative min-h-[550px] overflow-hidden bg-[#cfe5ed] p-3 md:min-h-[720px] md:p-5" delay={140}>
          <img src={heroImage} alt="Woman in a striking editorial outfit" className="hero-image h-full w-full object-cover object-center" />
          <div className="absolute left-7 top-7 rounded-full border border-white/70 bg-[#f5f3ee]/90 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.17em] text-[#1c1c1a]">The Achlé edit / 01</div>
          <div className="absolute bottom-8 left-8 right-8 flex items-end justify-between text-white"><div><p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em]">Featured look</p><p className="text-2xl font-medium tracking-[-0.04em]">The Sunday blazer</p></div><span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/60 text-xs">View<br />look</span></div>
        </Reveal>
      </section>

      <section className="border-y border-[#1c1c1a]/20 bg-[#e8e5dd] py-20 md:py-28" id="looks">
        <div className="mx-auto max-w-[1440px] px-5 md:px-10">
          <div className="mb-12 flex flex-col justify-between gap-7 md:flex-row md:items-end"><div><p className="eyebrow mb-4">02 / The community edit</p><h2 className="max-w-[650px] text-5xl font-medium leading-[0.95] tracking-[-0.07em] md:text-7xl">Seen on them.<br /><em className="font-serif font-normal">Ready</em> for you.</h2></div><p className="max-w-[260px] text-sm leading-6 text-[#5f5b55]">Find your inspiration. Discover the pieces. Make the look yours.</p></div>
          <div className="mb-3 flex gap-2 overflow-x-auto pb-2">{audienceFilters.map((filter) => <button key={filter} onClick={() => setAudienceFilter(filter)} className={`filter-pill whitespace-nowrap ${audienceFilter === filter ? 'selected' : ''}`}>{filter}</button>)}</div>
          <div className="mb-8 flex gap-2 overflow-x-auto pb-2">{filters.map((filter) => <button key={filter} onClick={() => setActiveFilter(filter)} className={`filter-pill whitespace-nowrap ${activeFilter === filter ? 'selected' : ''}`}>{filter}</button>)}</div>
          {filteredLooks.length ? <div className="grid gap-x-4 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{filteredLooks.map((look, index) => <Reveal key={look.title} className={`look-reveal look-card ${index % 3 === 1 ? 'lg:translate-y-10' : ''}`} delay={index * 80}><article><div className="group relative overflow-hidden bg-[#d7d2c7]"><img src={look.image} alt={`${look.title} by ${look.creator}`} className="look-image aspect-[0.78] w-full object-cover" /><button onClick={() => toggleSaved(look.title)} className={`save-button ${saved.includes(look.title) ? 'saved' : ''}`} aria-label={`Save ${look.title}`}><Heart size={17} fill={saved.includes(look.title) ? 'currentColor' : 'none'} /></button><div className="absolute bottom-4 left-4 right-4 flex items-center justify-between opacity-0 transition-opacity duration-300 group-hover:opacity-100"><span className="rounded-full bg-[#f5f3ee] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em]">View look</span><span className="rounded-full bg-[#d7f34a] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em]">Rent this look</span></div></div><div className="flex justify-between border-b border-[#1c1c1a]/25 py-4"><div><h3 className="font-medium tracking-[-0.02em]">{look.title}</h3><p className="mt-1 text-xs text-[#77726a]">{look.creator} · {look.location}</p></div><p className="text-right text-xs font-medium">{look.price}<br /><span className="font-normal text-[#77726a]">{look.item}</span></p></div></article></Reveal>)}</div> : <div className="border border-dashed border-[#1c1c1a]/30 py-20 text-center text-sm text-[#5f5b55]">No looks match that search yet.</div>}
          <div className="mt-20 text-center"><button className="underline-button">Explore all looks <ArrowUpRight size={16} /></button></div>
        </div>
      </section>

      {rentalListings.length > 0 && <section className="rental-strip"><div className="rental-strip__header"><div><p className="eyebrow mb-4">05 / Available to rent</p><h2 className="text-4xl font-medium leading-[0.95] tracking-[-0.07em] md:text-6xl">Pieces with<br /><em className="font-serif font-normal">dates.</em></h2></div><div className="rental-dates"><input type="date" value={bookingStart} onChange={(event) => setBookingStart(event.target.value)} aria-label="Rental start date" /><input type="date" value={bookingEnd} onChange={(event) => setBookingEnd(event.target.value)} aria-label="Rental end date" /></div></div>{bookingMessage && <p className="community-error">{bookingMessage}</p>}<div className="rental-listings">{rentalListings.map((listing) => <article className="rental-card" key={listing.id}><img src={listing.image_url} alt={listing.title} /><div><p className="post-type">{listing.category}</p><h3>{listing.title}</h3><p className="text-xs text-[#77726a]">{listing.size} · ₹{listing.daily_price} per day</p><button className="underline-button mt-5" onClick={() => void requestBooking(listing.id)}>Check availability <ArrowUpRight size={15} /></button></div></article>)}</div></section>}

      <Reveal className="story-section story-section--departments" delay={80}><section className="department-story"><div className="department-story__heading"><p className="eyebrow mb-5">02 / More ways to wear</p><h2 className="text-5xl font-medium leading-[0.9] tracking-[-0.07em] md:text-7xl">Fashion for<br /><em className="font-serif font-normal">everyone.</em></h2><p className="mt-6 max-w-[300px] text-sm leading-6 text-[#5f5b55]">Explore traditional dressing, accessories and menswear alongside the rest of the edit.</p></div><div className="department-cards">{departments.map((department) => <a href={department.href} className="department-card" key={department.title}><img src={department.image} alt={department.title} /><div className="department-card__overlay"><span>{department.title}</span><strong>{department.detail}</strong><ArrowUpRight size={17} /></div></a>)}</div></section></Reveal>

      <Reveal className="story-section story-section--creators" delay={80}><section className="creator-story"><div className="creator-story__intro"><p className="eyebrow mb-5">03 / Achlé Looks</p><h2 className="text-5xl font-medium leading-[0.9] tracking-[-0.07em] md:text-8xl">Follow the<br /><em className="font-serif font-normal">wearers.</em></h2><p className="mt-7 max-w-[330px] text-sm leading-6 text-[#5f5b55]">Meet the people shaping the edit. Save their looks, follow their point of view, and rent the pieces they actually wear.</p></div><div className="creator-feature"><div className="creator-feature__image"><img src="https://images.pexels.com/photos/8489652/pexels-photo-8489652.jpeg?auto=compress&cs=tinysrgb&w=1200" alt="Creator wearing vibrant traditional Indian clothing" /></div><div className="creator-feature__copy"><div className="creator-avatar">AR</div><div><p className="text-sm font-medium">Arjun Rao</p><p className="text-xs text-[#77726a]">@arjunwears · Pune</p></div><button className="follow-button"><UserPlus size={15} /> Follow</button><p className="creator-feature__caption">“Style is better when it gets another story.”</p><div className="creator-feature__meta"><span>Men’s style</span><span>Traditional</span><span>12 looks</span></div></div></div></section></Reveal>

      <Reveal className="story-section story-section--community" delay={80}><section id="community" className="community-story"><div className="community-story__header"><div><p className="eyebrow mb-5">04 / Worn and loved</p><h2 className="text-5xl font-medium leading-[0.9] tracking-[-0.07em] md:text-7xl">Your look.<br /><em className="font-serif font-normal">Your story.</em></h2></div><button className="primary-button" onClick={() => setComposerOpen(!composerOpen)}><Plus size={16} /> Post yours</button></div><p className="community-story__lede">Share what you wore, say thank you for a great rental, and let the community discover the next piece through you.</p>{composerOpen && <div className="community-composer"><div className="flex gap-2"><button className={`filter-pill ${composerType === 'look' ? 'selected' : ''}`} onClick={() => setComposerType('look')}>Post a look</button><button className={`filter-pill ${composerType === 'gratitude' ? 'selected' : ''}`} onClick={() => setComposerType('gratitude')}>Share gratitude</button></div><textarea value={composerCaption} onChange={(event) => setComposerCaption(event.target.value)} placeholder={composerType === 'gratitude' ? 'Tell the community what you loved about your rental...' : 'Tell the community about this outfit...'} rows={3} /><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setComposerFile(event.target.files?.[0] ?? null)} /><select value={selectedListingId} onChange={(event) => setSelectedListingId(event.target.value)}><option value="">Link a rental listing (optional)</option>{rentalListings.map((listing) => <option key={listing.id} value={listing.id}>{listing.title}</option>)}</select><div className="flex items-center justify-between"><span className="text-xs text-[#77726a]">Your photo will use the featured outfit until uploads are connected.</span><button className="primary-button" onClick={() => void publishCommunityPost()} disabled={!composerCaption.trim()}>Publish post <ArrowUpRight size={15} /></button></div></div>}{communityError && <p className="community-error" role="status">{communityError}</p>}<div className="community-feed">{communityPosts.map((post) => <article className="community-post" key={post.id}><img src={post.image_url} alt={`${post.creator_name}'s shared outfit`} /><div className="community-post__body"><div className="community-post__author"><div className="creator-avatar">{post.creator_name.split(' ').map((name) => name[0]).join('').slice(0, 2)}</div><div><p className="text-sm font-medium">{post.creator_name}</p><p className="text-xs text-[#77726a]">{post.creator_handle}</p></div><button className="follow-button" onClick={() => void toggleFollow(post.author_id)} disabled={!post.author_id || post.author_id === session?.user.id}><UserPlus size={14} /> {post.author_id && followingIds.includes(post.author_id) ? 'Following' : 'Follow'}</button></div><span className="post-type">{post.post_type === 'gratitude' ? 'Rental gratitude' : 'Community look'}</span><p className="mt-5 text-sm leading-6">{post.caption}</p><div className="community-actions"><button className={likedPostIds.includes(post.id) ? 'liked' : ''} onClick={() => void togglePostLike(post)}><Heart size={17} fill={likedPostIds.includes(post.id) ? 'currentColor' : 'none'} /> {post.likes}</button><button className={savedPostIds.includes(post.id) ? 'liked' : ''} onClick={() => void saveCommunityPost(post.id)}><Bookmark size={17} fill={savedPostIds.includes(post.id) ? 'currentColor' : 'none'} /> Save</button><button><MessageCircle size={17} /> Comment</button><button><Share2 size={17} /> Share</button></div></div></article>)}</div></section></Reveal>

      <Reveal className="story-section story-section--discovery" delay={80}><section id="discover" className="editorial-discovery"><div className="editorial-discovery__image"><img src="https://images.pexels.com/photos/38512853/pexels-photo-38512853.jpeg?auto=compress&cs=tinysrgb&w=1600" alt="Friends sharing an editorial fashion moment by the water" /></div><div className="editorial-discovery__copy"><p className="eyebrow mb-5">02 / Discover differently</p><h2 className="text-5xl font-medium leading-[0.9] tracking-[-0.07em] md:text-8xl">The best<br /><em className="font-serif font-normal">looks</em> are<br />already out there.</h2><p className="mt-8 max-w-[310px] text-sm leading-6 text-[#5f5b55]">A living wardrobe, shaped by the people around you. Discover something new every time you scroll.</p><a href="#looks" className="underline-button mt-9">Enter the edit <ArrowRight size={16} /></a></div></section></Reveal>

      <Reveal className="story-section story-section--rent" delay={80}><section id="rent" className="rent-story"><div className="rent-story__copy"><p className="eyebrow mb-5">03 / Rent the look</p><h2 className="text-5xl font-medium leading-[0.92] tracking-[-0.07em] md:text-8xl">Wear the<br /><span className="coral-word">moment.</span></h2><p className="mt-8 max-w-[290px] text-sm leading-6 text-[#5f5b55]">From first date to last-minute invite, find pieces with a story and make them part of yours.</p><a href="#looks" className="primary-button mt-9">Shop the edit <ArrowUpRight size={16} /></a></div><div className="rent-story__image"><img src="https://images.pexels.com/photos/10132110/pexels-photo-10132110.jpeg?auto=compress&cs=tinysrgb&w=1400" alt="Friends in colorful modern outfits" /><span className="editorial-stamp">Available<br />in Pune</span></div></section></Reveal>

      <Reveal className="story-section story-section--categories" delay={80}><section className="category-story"><div className="category-story__heading"><p className="eyebrow mb-5">04 / Trending now</p><h2 className="text-5xl font-medium leading-[0.9] tracking-[-0.07em] md:text-7xl">Find your<br /><em className="font-serif font-normal">next</em> mood.</h2></div><div className="category-panels"><a href="#looks" className="category-panel category-panel--red"><span>Occasion</span><strong>Make an entrance</strong><ArrowUpRight size={22} /></a><a href="#looks" className="category-panel category-panel--blue"><span>Everyday</span><strong>Easy, elevated</strong><ArrowUpRight size={22} /></a><a href="#looks" className="category-panel category-panel--green"><span>Weekend</span><strong>Out of office</strong><ArrowUpRight size={22} /></a></div></section></Reveal>

      <Reveal className="story-section story-section--rewear" delay={80}><section id="rewear" className="rewear-story"><div className="rewear-story__image"><img src="https://images.pexels.com/photos/13929216/pexels-photo-13929216.jpeg?auto=compress&cs=tinysrgb&w=1600" alt="Two friends walking together in contemporary outfits" /></div><div className="rewear-story__copy"><p className="eyebrow mb-5 text-[#d7f34a]">05 / Rewear</p><h2 className="text-5xl font-medium leading-[0.9] tracking-[-0.07em] md:text-8xl">Good clothes<br /><em className="font-serif font-normal">keep</em> going.</h2><p className="mt-8 max-w-[320px] text-sm leading-6 text-[#b0aea6]">When your closet changes, the story does not have to end. Pass on pieces you love and give them another life.</p><a href="#list" className="secondary-button mt-9 border-[#f5f3ee]/40 text-[#f5f3ee]">Rewear your closet <ArrowUpRight size={16} /></a></div></section></Reveal>

      <Reveal className="story-section story-section--local" delay={80}><section className="local-story"><div className="local-story__copy"><p className="eyebrow mb-5">06 / Local discovery</p><h2 className="text-5xl font-medium leading-[0.9] tracking-[-0.07em] md:text-7xl">Your city,<br /><em className="font-serif font-normal">your</em> wardrobe.</h2><p className="mt-7 max-w-[330px] text-sm leading-6 text-[#5f5b55]">Curated pieces from people near you, ready for pickup, delivery, and a little more life.</p></div><div className="local-story__map"><div className="map-grid" /><div className="map-pin map-pin--one" /><div className="map-pin map-pin--two" /><div className="map-pin map-pin--three" /><div className="map-label"><MapPin size={15} /> Pune / 128 looks nearby</div></div></section></Reveal>

      <Reveal className="story-section story-section--how" delay={80}><section id="how-it-works" className="mx-auto grid max-w-[1440px] gap-14 px-5 py-20 md:grid-cols-[0.7fr_1.3fr] md:px-10 md:py-28"><div><p className="eyebrow mb-5">03 / A better way to dress</p><h2 className="max-w-[430px] text-5xl font-medium leading-[0.94] tracking-[-0.07em] md:text-7xl">Your wardrobe,<br /><em className="font-serif font-normal">expanded.</em></h2><p className="mt-8 max-w-[310px] text-sm leading-6 text-[#5f5b55]">One beautiful, shared wardrobe for every version of you — without the permanent commitment.</p></div><div className="grid gap-8 border-t border-[#1c1c1a]/20 pt-7 sm:grid-cols-3"><div><span className="step-number">01</span><h3 className="mt-14 text-xl font-medium">Find your next look</h3><p className="mt-3 text-sm leading-6 text-[#5f5b55]">Browse real outfits, worn by real people in your city.</p></div><div><span className="step-number">02</span><h3 className="mt-14 text-xl font-medium">Book for the moment</h3><p className="mt-3 text-sm leading-6 text-[#5f5b55]">Choose your dates, size and delivery. We handle the rest.</p></div><div><span className="step-number">03</span><h3 className="mt-14 text-xl font-medium">Wear it again</h3><p className="mt-3 text-sm leading-6 text-[#5f5b55]">Return it, then pass the feeling on to someone new.</p></div></div></section></Reveal>

      <CareCycleEditorial />

      <Reveal className="story-section story-section--final"><section id="list" className="border-t border-[#1c1c1a]/20 bg-[#1c1c1a] px-5 py-20 text-[#f5f3ee] md:px-10 md:py-28"><div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-10 md:flex-row md:items-end"><div><p className="eyebrow mb-5 text-[#d7f34a]">For the closet curators</p><h2 className="max-w-[700px] text-5xl font-medium leading-[0.9] tracking-[-0.07em] md:text-8xl">Your pieces<br /><em className="font-serif font-normal">deserve</em> a life.</h2></div><button className="primary-button lime" onClick={() => setAuthOpen(true)}>List an outfit <ArrowUpRight size={16} /></button></div></section></Reveal>

      {authOpen && <div className="account-overlay" role="dialog" aria-modal="true" aria-label={session ? 'Account' : 'Sign in'}><div className="account-panel"><button className="account-close" onClick={() => setAuthOpen(false)} aria-label="Close account"><X size={18} /></button>{session ? <><div className="account-panel__header"><p className="eyebrow">Your Achlé account</p><h2>{profile?.display_name ?? 'Welcome to Achlé.'}</h2><p className="text-sm text-[#77726a]">{profile ? `@${profile.username}` : session.user.email}</p></div>{profile ? <div className="account-section"><div className="flex items-center justify-between"><h3>Profile</h3><button className="underline-button" onClick={() => setProfileEditing(!profileEditing)}>{profileEditing ? 'Close' : 'Edit profile'}</button></div>{profileEditing ? <div className="account-form"><textarea value={profileBio} onChange={(event) => setProfileBio(event.target.value)} placeholder="Tell people about your style" rows={3} /><button className="primary-button" onClick={() => void updateProfile()}>Save profile</button></div> : <p className="text-sm leading-6 text-[#5f5b55]">{profile.bio || 'Add a short style bio to your public profile.'}</p>}</div> : <div className="account-section"><div className="flex items-center justify-between"><h3>Finish your profile</h3></div><p className="text-sm text-[#77726a] mb-3">Your account is ready. Add a username and display name to become discoverable on Achlé.</p><div className="account-form"><input value={completionName} onChange={(event) => setCompletionName(event.target.value)} placeholder="Display name" /><input value={completionUsername} onChange={(event) => setCompletionUsername(event.target.value)} placeholder="Username (letters, numbers, underscores)" />{completionError && <p className="community-error">{completionError}</p>}<button className="primary-button" onClick={() => void completeProfile()} disabled={completionBusy}>{completionBusy ? 'Please wait' : 'Complete profile'}</button></div></div>}<div className="account-section"><h3>List a rental</h3><div className="account-form"><input value={listingTitle} onChange={(event) => setListingTitle(event.target.value)} placeholder="Listing title" /><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setListingFile(event.target.files?.[0] ?? null)} /><select value={listingCategory} onChange={(event) => setListingCategory(event.target.value)}><option value="clothing">Clothing</option><option value="traditional">Traditional wear</option><option value="accessory">Accessory</option><option value="footwear">Footwear</option><option value="watch">Watch</option><option value="jewellery">Jewellery</option><option value="bag">Bag</option></select><select value={listingCondition} onChange={(event) => setListingCondition(event.target.value)}><option value="new">Condition: New</option><option value="excellent">Condition: Excellent</option><option value="good">Condition: Good</option><option value="fair">Condition: Fair</option><option value="repair_required">Needs repair</option></select><select value={listingFulfilment} onChange={(event) => setListingFulfilment(event.target.value as 'achle_managed' | 'owner_direct')}><option value="achle_managed">Achlé-managed collection & care</option><option value="owner_direct">Owner-managed handover</option></select><input value={listingPrice} onChange={(event) => setListingPrice(event.target.value)} type="number" min="0" placeholder="Daily price in ₹" /><input value={listingMinDays} onChange={(event) => setListingMinDays(event.target.value)} type="number" min="1" max="30" placeholder="Minimum rental days" /><textarea value={listingCareInstructions} onChange={(event) => setListingCareInstructions(event.target.value)} placeholder="Care instructions" rows={2} /><div className="grid grid-cols-2 gap-2"><input value={listingStart} onChange={(event) => setListingStart(event.target.value)} type="date" /><input value={listingEnd} onChange={(event) => setListingEnd(event.target.value)} type="date" /></div>{listingError && <p className="community-error">{listingError}</p>}<button className="primary-button" onClick={() => void createListing()}>Save listing</button></div></div>{myBookings.length > 0 && <div className="account-section"><div className="flex items-center justify-between"><h3>My bookings</h3><button className="underline-button" onClick={openDashboard}><LayoutDashboard size={13} /> Dashboard</button></div><div className="account-bookings">{myBookings.map((booking) => <button className="account-booking" key={booking.id} onClick={() => openTracking(booking.id)}><span><strong>{booking.listing?.title ?? 'Rental'}</strong><small>{booking.start_date} → {booking.end_date}</small></span><span className="status-badge">{booking.workflow_status.replace(/_/g, ' ')}</span></button>)}</div></div>}<button className="secondary-button" onClick={openDashboard}><LayoutDashboard size={15} /> Open dashboard</button><button className="secondary-button" onClick={() => void logout()}>Log out</button></> : <><div className="account-panel__header"><p className="eyebrow">Achlé account</p><h2>{authMode === 'login' ? 'Welcome back.' : 'Join the wardrobe.'}</h2><p className="text-sm text-[#77726a]">Save looks, publish outfits, and list pieces you want to share.</p></div><div className="account-form">{authMode === 'signup' && <><input value={authName} onChange={(event) => setAuthName(event.target.value)} placeholder="Display name" /><input value={authUsername} onChange={(event) => setAuthUsername(event.target.value)} placeholder="Username" /></>}<input value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} type="email" placeholder="Email address" /><input value={authPassword} onChange={(event) => setAuthPassword(event.target.value)} type="password" placeholder="Password" />{authError && <p className="community-error">{authError}</p>}{authSuccess && <p className="text-sm text-green-700">{authSuccess}</p>}<button className="primary-button" onClick={() => void submitAuth()} disabled={authBusy}>{authBusy ? 'Please wait' : authMode === 'login' ? 'Log in' : 'Create account'}</button></div><button className="account-switch" onClick={() => { setAuthMode(authMode === 'login' ? 'signup' : 'login'); setAuthError(''); }}>{authMode === 'login' ? 'Need an account? Create one' : 'Already have an account? Log in'}</button></>}</div></div>}

      {appearanceOpen && <div className="appearance-popover" role="dialog" aria-label="Set the mood"><div className="flex items-center justify-between"><p className="text-xs font-bold uppercase tracking-[0.15em]">Set the mood</p><button className="appearance-close" onClick={() => setAppearanceOpen(false)} aria-label="Close appearance chooser"><X size={16} /></button></div><div className="appearance-options"><button className={`appearance-option ${theme === 'daylight' ? 'selected' : ''}`} onClick={() => changeTheme('daylight')}><span className="appearance-preview appearance-preview--daylight"><Sun size={17} /></span><span>Daylight</span></button><button className={`appearance-option ${theme === 'after-hours' ? 'selected' : ''}`} onClick={() => changeTheme('after-hours')}><span className="appearance-preview appearance-preview--after-hours"><Moon size={17} /></span><span>After Hours</span></button></div></div>}

      <footer className="mx-auto flex max-w-[1440px] flex-col gap-8 px-5 py-8 text-[10px] font-bold uppercase tracking-[0.16em] md:flex-row md:items-center md:justify-between md:px-10"><span className="text-lg tracking-[0.25em]">ACHLÉ</span><div className="flex flex-wrap items-center gap-6 text-[#77726a]"><a href="#looks">Instagram</a><a href="#how-it-works">Care guide</a><a href="#list">Support</a><button className="appearance-trigger" onClick={() => setAppearanceOpen(!appearanceOpen)}><Sun size={13} /> Appearance</button><span>© 2026 Achlé</span></div></footer>
    </main>
  );
}

export default App;
