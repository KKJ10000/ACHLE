import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Session } from '@supabase/supabase-js';
import type { Booking, RentalListing, Garment } from '@/types';
import { WORKFLOW_LABELS } from '@/types';
import { ArrowUpRight, Eye, Loader2, PlusCircle } from 'lucide-react';

type GarmentWithListing = Garment & { listing: Pick<RentalListing, 'title' | 'image_url' | 'daily_price'> | null };
type BookingWithListing = Booking & { listing: Pick<RentalListing, 'title'> | null };

type Props = {
  session: Session;
  onTrackBooking: (bookingId: string) => void;
  onListGarment: () => void;
};

export function OwnerDashboard({ session, onTrackBooking, onListGarment }: Props) {
  const [garments, setGarments] = useState<GarmentWithListing[]>([]);
  const [incoming, setIncoming] = useState<BookingWithListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const [{ data: gData }, { data: bData }] = await Promise.all([
        supabase
          .from('garments')
          .select('*, listing:listings(title, image_url, daily_price)')
          .eq('owner_id', session.user.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('bookings')
          .select('*, listing:listings(title)')
          .in(
            'listing_id',
            ((await supabase.from('listings').select('id').eq('owner_id', session.user.id)).data ?? []).map((r) => r.id),
          )
          .in('workflow_status', ['booking_confirmed', 'awaiting_owner_handover', 'collected', 'return_scheduled', 'return_collected'])
          .order('created_at', { ascending: false }),
      ]);
      setGarments((gData ?? []) as GarmentWithListing[]);
      setIncoming((bData ?? []) as unknown as BookingWithListing[]);
      setLoading(false);
    };
    void load();
  }, [session.user.id]);

  const confirmHandover = async (bookingId: string) => {
    setActionMsg('');
    const { error } = await supabase.rpc('advance_booking_workflow', {
      p_booking_id: bookingId,
      p_next_status: 'awaiting_owner_handover',
      p_location: 'Owner',
      p_note: 'Owner confirmed garment ready for collection.',
    });
    if (error) {
      setActionMsg('That action could not be completed. Please try again.');
    } else {
      setActionMsg('Handover confirmed. The collection team will be notified.');
      setIncoming((c) => c.map((b) => b.id === bookingId ? { ...b, workflow_status: 'awaiting_owner_handover' as const } : b));
    }
  };

  if (loading) return <div className="dashboard-loading"><Loader2 size={24} className="animate-spin text-[#d7f34a]" /></div>;

  return (
    <div className="dashboard">
      <div className="dashboard__header">
        <div>
          <p className="eyebrow mb-2">Owner dashboard</p>
          <h2 className="dashboard__title">Your wardrobe</h2>
        </div>
        <button className="primary-button" onClick={onListGarment}><PlusCircle size={15} /> List a garment</button>
      </div>

      {actionMsg && <p className="community-error mt-2">{actionMsg}</p>}

      <section className="dashboard__section">
        <h3 className="dashboard__section-title">Your garments ({garments.length})</h3>
        {garments.length === 0 ? (
          <div className="dashboard__empty">No garments listed yet. <button className="underline-button" onClick={onListGarment}>Add your first listing.</button></div>
        ) : (
          <div className="dashboard__grid">
            {garments.map((g) => (
              <div className="dashboard-card" key={g.id}>
                {g.listing?.image_url && <img src={g.listing.image_url} alt={g.listing.title ?? 'Garment'} className="dashboard-card__image" />}
                <div className="dashboard-card__body">
                  <p className="dashboard-card__title">{g.listing?.title ?? 'Listing removed'}</p>
                  <p className="dashboard-card__meta">{g.fulfilment_model.replace(/_/g, ' ')} · {g.condition}</p>
                  <span className={`status-badge status-badge--${g.inventory_status}`}>{g.inventory_status.replace(/_/g, ' ')}</span>
                  <p className="dashboard-card__care">{g.care_instructions || 'No care instructions added.'}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="dashboard__section">
        <h3 className="dashboard__section-title">Incoming & active bookings ({incoming.length})</h3>
        {incoming.length === 0 ? (
          <p className="dashboard__empty">No active bookings on your listings right now.</p>
        ) : (
          <table className="dashboard-table">
            <thead>
              <tr><th>Listing</th><th>Dates</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {incoming.map((b) => (
                <tr key={b.id}>
                  <td>{b.listing?.title ?? '—'}</td>
                  <td>{b.start_date} → {b.end_date}</td>
                  <td><span className="status-badge">{WORKFLOW_LABELS[b.workflow_status]}</span></td>
                  <td className="flex gap-2 flex-wrap">
                    <button className="underline-button text-xs" onClick={() => onTrackBooking(b.id)}><Eye size={13} /> Track</button>
                    {b.workflow_status === 'booking_confirmed' && (
                      <button className="underline-button text-xs" onClick={() => void confirmHandover(b.id)}><ArrowUpRight size={13} /> Confirm ready</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
