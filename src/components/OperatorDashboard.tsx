import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Session } from '@supabase/supabase-js';
import { WORKFLOW_LABELS, type WorkflowStatus } from '@/types';
import { Camera, CheckCircle2, Loader2, XCircle } from 'lucide-react';

type AssignedBooking = {
  id: string;
  workflow_status: WorkflowStatus;
  start_date: string;
  end_date: string;
  listing: { title: string; image_url: string } | null;
};

type ScanResult = { ok: true; message: string } | { ok: false; message: string };

type Props = { session: Session };

export function OperatorDashboard({ session }: Props) {
  const [assignments, setAssignments] = useState<AssignedBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanMode, setScanMode] = useState(false);
  const [scanInput, setScanInput] = useState('');
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [advanceStatus, setAdvanceStatus] = useState<WorkflowStatus>('collected');
  const [advanceNote, setAdvanceNote] = useState('');
  const [advanceLocation, setAdvanceLocation] = useState('');
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const { data } = await supabase
        .from('delivery_assignments')
        .select('booking_id, assignment_type, status')
        .eq('assigned_to', session.user.id)
        .in('status', ['assigned', 'in_progress']);
      if (!data?.length) { setAssignments([]); setLoading(false); return; }
      const ids = data.map((r) => r.booking_id as string);
      const { data: bData } = await supabase
        .from('bookings')
        .select('id, workflow_status, start_date, end_date, listing:listings(title, image_url)')
        .in('id', ids);
      setAssignments((bData ?? []) as unknown as AssignedBooking[]);
      setLoading(false);
    };
    void load();
  }, [session.user.id]);

  const handleScan = async () => {
    const token = scanInput.trim();
    if (!token) return;
    setBusy(true);
    setScanResult(null);
    const { data: garment, error } = await supabase
      .from('garments')
      .select('id, inventory_status, listing_id')
      .eq('qr_token', token)
      .maybeSingle();
    if (error || !garment) {
      setScanResult({ ok: false, message: 'QR token not recognised. Check the token and try again.' });
      setBusy(false);
      return;
    }
    const { data: booking, error: bErr } = await supabase
      .from('bookings')
      .select('id, workflow_status')
      .eq('garment_id', garment.id)
      .in('status', ['requested', 'confirmed'])
      .maybeSingle();
    if (bErr || !booking) {
      setScanResult({ ok: false, message: 'No active booking found for this garment.' });
      setBusy(false);
      return;
    }
    const { error: advErr } = await supabase.rpc('advance_booking_workflow', {
      p_booking_id: booking.id,
      p_next_status: advanceStatus,
      p_location: advanceLocation || 'Field scan',
      p_note: advanceNote || `Scanned by operator via QR. Previous: ${booking.workflow_status}.`,
    });
    if (advErr) {
      setScanResult({ ok: false, message: advErr.message.includes('authorised') ? 'You are not authorised for that workflow stage.' : 'The transition could not be recorded. Please try again.' });
    } else {
      setScanResult({ ok: true, message: `Booking ${booking.id.slice(0, 8).toUpperCase()} advanced to "${WORKFLOW_LABELS[advanceStatus]}".` });
      setAssignments((c) => c.map((a) => a.id === booking.id ? { ...a, workflow_status: advanceStatus } : a));
    }
    setBusy(false);
    setScanInput('');
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  if (loading) return <div className="dashboard-loading"><Loader2 size={24} className="animate-spin text-[#d7f34a]" /></div>;

  return (
    <div className="dashboard">
      <div className="dashboard__header">
        <div>
          <p className="eyebrow mb-2">Collection & delivery</p>
          <h2 className="dashboard__title">My assignments</h2>
        </div>
        <button className="primary-button" onClick={() => { setScanMode(!scanMode); setScanResult(null); }}>
          <Camera size={15} /> {scanMode ? 'Close scanner' : 'Scan garment'}
        </button>
      </div>

      {scanMode && (
        <div className="scan-panel">
          <h3 className="scan-panel__title">QR scan &amp; workflow advance</h3>
          <p className="scan-panel__hint">Scan a garment QR label or paste the token. Select the target stage before confirming.</p>
          <div className="scan-form">
            <input
              ref={inputRef}
              value={scanInput}
              onChange={(e) => setScanInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void handleScan()}
              placeholder="Garment QR token"
              className="scan-input"
              autoFocus
            />
            <select value={advanceStatus} onChange={(e) => setAdvanceStatus(e.target.value as WorkflowStatus)} className="scan-select">
              {(['collected', 'out_for_delivery', 'delivered', 'return_collected', 'exception'] as WorkflowStatus[]).map((s) => (
                <option key={s} value={s}>{WORKFLOW_LABELS[s]}</option>
              ))}
            </select>
            <input value={advanceLocation} onChange={(e) => setAdvanceLocation(e.target.value)} placeholder="Location (optional)" className="scan-input" />
            <textarea value={advanceNote} onChange={(e) => setAdvanceNote(e.target.value)} placeholder="Condition or exception note (optional)" rows={2} className="scan-input" />
            <button className="primary-button" onClick={() => void handleScan()} disabled={busy || !scanInput.trim()}>
              {busy ? <Loader2 size={15} className="animate-spin" /> : <CheckCircle2 size={15} />} Record scan
            </button>
          </div>
          {scanResult && (
            <div className={`scan-result ${scanResult.ok ? 'scan-result--ok' : 'scan-result--fail'}`}>
              {scanResult.ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
              <p>{scanResult.message}</p>
            </div>
          )}
        </div>
      )}

      <section className="dashboard__section">
        <h3 className="dashboard__section-title">Open assignments ({assignments.length})</h3>
        {assignments.length === 0 ? (
          <p className="dashboard__empty">No open assignments. Check back after a new booking is confirmed.</p>
        ) : (
          <div className="dashboard__grid">
            {assignments.map((a) => (
              <div className="dashboard-card" key={a.id}>
                {a.listing?.image_url && <img src={a.listing.image_url} alt={a.listing.title} className="dashboard-card__image" />}
                <div className="dashboard-card__body">
                  <p className="dashboard-card__title">{a.listing?.title ?? 'Garment'}</p>
                  <p className="dashboard-card__meta">{a.start_date} → {a.end_date}</p>
                  <span className="status-badge">{WORKFLOW_LABELS[a.workflow_status]}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
