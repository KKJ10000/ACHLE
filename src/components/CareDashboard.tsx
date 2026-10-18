import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Session } from '@supabase/supabase-js';
import { WORKFLOW_LABELS, type WorkflowStatus } from '@/types';
import { Loader2, CheckCircle2 } from 'lucide-react';

type CareItem = {
  id: string;
  booking_id: string;
  garment_id: string;
  stage: string;
  cleaning_method: string;
  status: string;
  notes: string;
  completed_at: string | null;
  booking: { workflow_status: WorkflowStatus; listing: { title: string; image_url: string } | null } | null;
};

type Props = { session: Session };

export function CareDashboard({ session }: Props) {
  void session;
  const [items, setItems] = useState<CareItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const { data } = await supabase
        .from('care_cycles')
        .select('*, booking:bookings(workflow_status, listing:listings(title, image_url))')
        .in('status', ['queued', 'in_progress'])
        .order('created_at', { ascending: true });
      setItems((data ?? []) as CareItem[]);
      setLoading(false);
    };
    void load();
  }, []);

  const advance = async (item: CareItem, nextStage: WorkflowStatus, cycleStatus: 'in_progress' | 'completed') => {
    setBusy(item.id);
    setMsg('');
    const [cycleRes, wfRes] = await Promise.all([
      supabase.from('care_cycles').update({ status: cycleStatus, completed_at: cycleStatus === 'completed' ? new Date().toISOString() : null }).eq('id', item.id),
      supabase.rpc('advance_booking_workflow', {
        p_booking_id: item.booking_id,
        p_next_status: nextStage,
        p_location: 'Care centre',
        p_note: `Care stage: ${item.stage}. Updated by care staff.`,
      }),
    ]);
    if (cycleRes.error || wfRes.error) {
      setMsg('That update could not be saved. Check your role permissions and try again.');
    } else {
      setMsg(`Booking updated to "${WORKFLOW_LABELS[nextStage]}".`);
      setItems((c) => c.filter((i) => i.id !== item.id || cycleStatus !== 'completed'));
    }
    setBusy(null);
  };

  if (loading) return <div className="dashboard-loading"><Loader2 size={24} className="animate-spin text-[#d7f34a]" /></div>;

  return (
    <div className="dashboard">
      <div className="dashboard__header">
        <div>
          <p className="eyebrow mb-2">Care centre</p>
          <h2 className="dashboard__title">Processing queue</h2>
        </div>
      </div>
      {msg && <p className="community-error">{msg}</p>}
      <section className="dashboard__section">
        <h3 className="dashboard__section-title">Items requiring action ({items.length})</h3>
        {items.length === 0 ? (
          <p className="dashboard__empty">Queue clear. All garments have been processed.</p>
        ) : (
          <div className="dashboard__grid">
            {items.map((item) => {
              const isBusy = busy === item.id;
              return (
                <div className="dashboard-card" key={item.id}>
                  {item.booking?.listing?.image_url && (
                    <img src={item.booking.listing.image_url} alt={item.booking.listing.title} className="dashboard-card__image" />
                  )}
                  <div className="dashboard-card__body">
                    <p className="dashboard-card__title">{item.booking?.listing?.title ?? 'Garment'}</p>
                    <p className="dashboard-card__meta">Stage: {item.stage} · {item.status}</p>
                    {item.booking && <span className="status-badge">{WORKFLOW_LABELS[item.booking.workflow_status]}</span>}
                    {item.cleaning_method && <p className="dashboard-card__care">Cleaning: {item.cleaning_method}</p>}
                    {item.notes && <p className="dashboard-card__care">{item.notes}</p>}
                    <div className="flex gap-2 mt-3 flex-wrap">
                      {item.stage === 'intake' && (
                        <button
                          className="underline-button text-xs"
                          disabled={isBusy}
                          onClick={() => void advance(item, 'care_centre_intake', 'in_progress')}
                        >
                          {isBusy ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle2 size={12} />} Record intake
                        </button>
                      )}
                      {item.stage === 'cleaning' && (
                        <button
                          className="underline-button text-xs"
                          disabled={isBusy}
                          onClick={() => void advance(item, 'cleaning', 'in_progress')}
                        >
                          {isBusy ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle2 size={12} />} Begin cleaning
                        </button>
                      )}
                      {item.stage === 'quality_check' && (
                        <button
                          className="underline-button text-xs"
                          disabled={isBusy}
                          onClick={() => void advance(item, 'quality_approved', 'completed')}
                        >
                          {isBusy ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle2 size={12} />} Approve quality
                        </button>
                      )}
                      {item.stage === 'return_inspection' && (
                        <button
                          className="underline-button text-xs"
                          disabled={isBusy}
                          onClick={() => void advance(item, 'return_inspection', 'completed')}
                        >
                          {isBusy ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle2 size={12} />} Complete inspection
                        </button>
                      )}
                      {item.stage === 'release' && (
                        <button
                          className="underline-button text-xs"
                          disabled={isBusy}
                          onClick={() => void advance(item, 'available_again', 'completed')}
                        >
                          {isBusy ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle2 size={12} />} Release garment
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
