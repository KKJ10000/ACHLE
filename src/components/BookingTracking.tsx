import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Booking, WorkflowEvent } from '@/types';
import { WORKFLOW_LABELS, WORKFLOW_ORDER } from '@/types';
import { AlertCircle, CheckCircle2, Clock, ArrowLeft, Loader2 } from 'lucide-react';

type Props = {
  bookingId: string;
  onBack: () => void;
};

export function BookingTracking({ bookingId, onBack }: Props) {
  const [booking, setBooking] = useState<Booking | null>(null);
  const [events, setEvents] = useState<WorkflowEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      const [{ data: bData, error: bErr }, { data: eData, error: eErr }] = await Promise.all([
        supabase.from('bookings').select('id, listing_id, garment_id, renter_id, start_date, end_date, total_amount, status, workflow_status, created_at').eq('id', bookingId).maybeSingle(),
        supabase.from('booking_workflow_events').select('id, booking_id, garment_id, event_type, actor_id, location, note, created_at').eq('booking_id', bookingId).order('created_at', { ascending: true }),
      ]);
      if (bErr || eErr || !bData) {
        setError('This booking could not be loaded. Make sure you are signed in with the right account.');
      } else {
        setBooking(bData as Booking);
        setEvents((eData ?? []) as WorkflowEvent[]);
      }
      setLoading(false);
    };
    void load();
  }, [bookingId]);

  if (loading) {
    return (
      <div className="tracking-page">
        <div className="tracking-page__loading">
          <Loader2 size={28} className="animate-spin text-[#d7f34a]" />
          <p className="mt-4 text-sm text-[#b0aea6]">Loading booking...</p>
        </div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="tracking-page">
        <div className="tracking-page__error">
          <AlertCircle size={28} className="text-[#f17b68]" />
          <p className="mt-4 text-sm text-[#b0aea6]">{error || 'Booking not found.'}</p>
          <button className="secondary-button mt-8" onClick={onBack}><ArrowLeft size={15} /> Back</button>
        </div>
      </div>
    );
  }

  const recordedStatuses = new Set(events.map((e) => e.event_type));
  const currentIndex = WORKFLOW_ORDER.indexOf(booking.workflow_status);
  const isException = booking.workflow_status === 'exception';

  return (
    <div className="tracking-page">
      <div className="tracking-page__header">
        <button className="tracking-back" onClick={onBack}><ArrowLeft size={16} /> My bookings</button>
        <div className="tracking-page__meta">
          <p className="eyebrow mb-2">Booking reference</p>
          <p className="font-mono text-sm tracking-wider text-[#77726a]">{booking.id.slice(0, 18).toUpperCase()}</p>
        </div>
        <div className="tracking-dates">
          <div><p className="text-[10px] uppercase tracking-widest text-[#77726a]">From</p><p className="font-medium">{booking.start_date}</p></div>
          <div><p className="text-[10px] uppercase tracking-widest text-[#77726a]">To</p><p className="font-medium">{booking.end_date}</p></div>
          <div><p className="text-[10px] uppercase tracking-widest text-[#77726a]">Total</p><p className="font-medium">₹{booking.total_amount.toLocaleString('en-IN')}</p></div>
        </div>
      </div>

      {isException && (
        <div className="tracking-exception">
          <AlertCircle size={16} />
          <p>An exception has been flagged on this booking. Our team will update you shortly. Contact <strong>support@achle.in</strong> for assistance.</p>
        </div>
      )}

      <div className="tracking-timeline">
        <h3 className="tracking-timeline__title">Booking journey</h3>
        <ol className="tracking-steps">
          {WORKFLOW_ORDER.map((status, idx) => {
            const isRecorded = recordedStatuses.has(status);
            const isCurrent = booking.workflow_status === status;
            const isPast = idx < currentIndex;
            const event = events.find((e) => e.event_type === status);
            return (
              <li key={status} className={`tracking-step ${isCurrent ? 'tracking-step--current' : ''} ${isPast ? 'tracking-step--done' : ''}`}>
                <div className="tracking-step__indicator">
                  {isPast || (isRecorded && !isCurrent) ? (
                    <CheckCircle2 size={18} className="text-[#d7f34a]" />
                  ) : isCurrent ? (
                    <span className="tracking-step__pulse" />
                  ) : (
                    <Clock size={18} className="text-[#3d3d3a]" />
                  )}
                </div>
                <div className="tracking-step__content">
                  <p className="tracking-step__label">{WORKFLOW_LABELS[status]}</p>
                  {event && (
                    <p className="tracking-step__meta">
                      {new Date(event.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                      {event.location ? ` · ${event.location}` : ''}
                      {event.note ? ` — ${event.note}` : ''}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
        <p className="tracking-disclaimer">Timeline shows only real recorded events. No fabricated ETAs or location data are shown.</p>
      </div>
    </div>
  );
}
