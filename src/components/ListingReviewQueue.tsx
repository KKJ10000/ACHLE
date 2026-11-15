import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { CLOSET_LABELS, GARMENT_TYPE_LABELS, type Closet, type GarmentType, type Listing } from '@/types';
import { formatRupees } from '@/lib/marketplace';
import { Check, Loader2, X } from 'lucide-react';

type PendingListing = Pick<Listing, 'id' | 'title' | 'brand' | 'closet' | 'garment_type' | 'size' | 'daily_price' | 'image_url' | 'location_city' | 'created_at'>;

const PENDING_COLUMNS = 'id, title, brand, closet, garment_type, size, daily_price, image_url, location_city, created_at';

export function ListingReviewQueue() {
  const [pending, setPending] = useState<PendingListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('listings')
        .select(PENDING_COLUMNS)
        .eq('status', 'pending_review')
        .order('created_at', { ascending: true });
      if (error || !data) {
        setLoadError('The review queue could not be loaded. Please refresh and try again.');
        setPending([]);
      } else {
        setLoadError('');
        setPending(data as PendingListing[]);
      }
      setLoading(false);
    };
    void load();
  }, []);

  const decide = async (listingId: string, decision: 'approve' | 'reject') => {
    setBusyId(listingId);
    setActionError('');
    const { error } = await supabase.rpc('review_listing', {
      p_listing_id: listingId,
      p_decision: decision,
      p_note: (notes[listingId] ?? '').trim(),
    });
    setBusyId(null);
    if (error) {
      setActionError('That decision could not be saved. Check your administrator access and try again.');
      return;
    }
    setPending((current) => current.filter((item) => item.id !== listingId));
  };

  return (
    <section className="dashboard__section">
      <h3 className="dashboard__section-title">Listings awaiting review ({pending.length})</h3>
      {actionError && <p className="community-error">{actionError}</p>}
      {loading && <Loader2 size={20} className="animate-spin text-[#8a6d3b]" />}
      {!loading && loadError && <p className="community-error">{loadError}</p>}
      {!loading && !loadError && pending.length === 0 && (
        <p className="text-sm text-[#77726a]">No listings are waiting for review.</p>
      )}
      <div className="dashboard__grid">
        {pending.map((item) => (
          <article className="dashboard-card" key={item.id}>
            <div className="dashboard-card__body">
              <p className="dashboard-card__title">{item.title}</p>
              <p className="dashboard-card__meta">
                {CLOSET_LABELS[item.closet as Closet]} · {GARMENT_TYPE_LABELS[item.garment_type as GarmentType]} · Size {item.size}
              </p>
              <p className="dashboard-card__meta">
                {item.brand || 'No brand'} · {item.location_city || 'No city'} · {formatRupees(Number(item.daily_price))} per day
              </p>
              {item.image_url && <img src={item.image_url} alt={item.title} className="mt-3 h-40 w-full object-cover" />}
              <label className="mt-3 block text-xs text-[#77726a]">
                Note to owner (shown if rejected)
                <textarea
                  className="mt-1 w-full"
                  rows={2}
                  value={notes[item.id] ?? ''}
                  onChange={(event) => setNotes((current) => ({ ...current, [item.id]: event.target.value }))}
                />
              </label>
              <div className="mt-3 flex gap-3">
                <button className="primary-button text-xs" disabled={busyId === item.id} onClick={() => void decide(item.id, 'approve')}>
                  <Check size={12} /> Approve
                </button>
                <button className="underline-button text-xs" disabled={busyId === item.id} onClick={() => void decide(item.id, 'reject')}>
                  <X size={12} /> Reject
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
