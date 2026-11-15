import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Session } from '@supabase/supabase-js';
import { WORKFLOW_LABELS, type WorkflowStatus } from '@/types';
import { Eye, Loader2, AlertTriangle } from 'lucide-react';
import { ListingReviewQueue } from '@/components/ListingReviewQueue';

type AdminBooking = {
  id: string;
  workflow_status: WorkflowStatus;
  start_date: string;
  end_date: string;
  total_amount: number;
  status: string;
  listing: { title: string } | null;
};

type Exception = {
  id: string;
  booking_id: string;
  exception_type: string;
  status: string;
  notes: string;
  created_at: string;
};

type Props = {
  session: Session;
  onTrackBooking: (id: string) => void;
};

export function AdminDashboard({ session, onTrackBooking }: Props) {
  void session;
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [exceptions, setExceptions] = useState<Exception[]>([]);
  const [loading, setLoading] = useState(true);
  const [resolveMsg, setResolveMsg] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const [{ data: bData }, { data: eData }] = await Promise.all([
        supabase
          .from('bookings')
          .select('id, workflow_status, start_date, end_date, total_amount, status, listing:listings(title)')
          .order('created_at', { ascending: false })
          .limit(50),
        supabase
          .from('booking_exceptions')
          .select('id, booking_id, exception_type, status, notes, created_at')
          .in('status', ['open', 'investigating'])
          .order('created_at', { ascending: false }),
      ]);
      setBookings((bData ?? []) as unknown as AdminBooking[]);
      setExceptions((eData ?? []) as Exception[]);
      setLoading(false);
    };
    void load();
  }, []);

  const resolveException = async (exId: string) => {
    const { error } = await supabase
      .from('booking_exceptions')
      .update({ status: 'resolved', resolved_at: new Date().toISOString() })
      .eq('id', exId);
    if (error) {
      setResolveMsg('Could not resolve that exception. Check permissions.');
    } else {
      setExceptions((c) => c.filter((e) => e.id !== exId));
      setResolveMsg('Exception marked resolved.');
    }
  };

  if (loading) return <div className="dashboard-loading"><Loader2 size={24} className="animate-spin text-[#d7f34a]" /></div>;

  return (
    <div className="dashboard">
      <div className="dashboard__header">
        <div>
          <p className="eyebrow mb-2">Administrator</p>
          <h2 className="dashboard__title">All bookings & exceptions</h2>
        </div>
      </div>
      {resolveMsg && <p className="community-error">{resolveMsg}</p>}

      <ListingReviewQueue />

      {exceptions.length > 0 && (
        <section className="dashboard__section dashboard__section--alert">
          <h3 className="dashboard__section-title flex items-center gap-2">
            <AlertTriangle size={16} className="text-[#f17b68]" /> Open exceptions ({exceptions.length})
          </h3>
          <div className="dashboard__grid">
            {exceptions.map((ex) => (
              <div className="dashboard-card dashboard-card--exception" key={ex.id}>
                <div className="dashboard-card__body">
                  <p className="dashboard-card__title">{ex.exception_type.replace(/_/g, ' ')}</p>
                  <p className="dashboard-card__meta">Booking: {ex.booking_id.slice(0, 12).toUpperCase()}</p>
                  <span className={`status-badge status-badge--${ex.status}`}>{ex.status}</span>
                  {ex.notes && <p className="dashboard-card__care">{ex.notes}</p>}
                  <p className="text-[10px] text-[#77726a]">{new Date(ex.created_at).toLocaleString('en-IN')}</p>
                  <div className="flex gap-2 mt-3">
                    <button className="underline-button text-xs" onClick={() => onTrackBooking(ex.booking_id)}><Eye size={12} /> View</button>
                    <button className="underline-button text-xs" onClick={() => void resolveException(ex.id)}>Resolve</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="dashboard__section">
        <h3 className="dashboard__section-title">All bookings ({bookings.length})</h3>
        <table className="dashboard-table">
          <thead>
            <tr><th>Listing</th><th>Dates</th><th>Amount</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id}>
                <td>{b.listing?.title ?? '—'}</td>
                <td className="whitespace-nowrap">{b.start_date} → {b.end_date}</td>
                <td>₹{b.total_amount.toLocaleString('en-IN')}</td>
                <td><span className="status-badge">{WORKFLOW_LABELS[b.workflow_status]}</span></td>
                <td><button className="underline-button text-xs" onClick={() => onTrackBooking(b.id)}><Eye size={12} /> Track</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
