/*
# Harden the booking engine and garment workflow

1. Modified Table: bookings
- New column `deposit_amount` (copied from the listing when the booking is made). Refundable, kept separate from `total_amount`.

2. create_booking (replaced)
- Locks the garment row (`FOR UPDATE`) so two simultaneous requests for the same garment are processed one after the other. Prevents double-booking.
- No longer requires the garment to be physically `available` right now and no longer flips it to `reserved`. A garment can now take several future bookings on non-overlapping dates. `inventory_status` tracks where the garment physically is; it changes only through the workflow.
- Garments marked `blocked` cannot be booked.
- Start date cannot be in the past.
- Overlap check includes a cleaning buffer of 2 days on each side of every live booking.
- Live booking = not cancelled and workflow not yet `available_again`.
- Records `deposit_amount` from the listing.

3. advance_booking_workflow (replaced)
- Locks the booking row.
- Enforces the order of stages: a booking can only move to the next stage in the care cycle. Stages can no longer be skipped (e.g. straight to `available_again` without `return_inspection`).
- `exception` can be raised from any stage. Only an administrator can move a booking out of `exception`, and only back to a valid stage.
- Renters can no longer mark their own booking `out_for_delivery` or `delivered`. A renter can only: confirm receipt (`delivered` -> `rental_active`), schedule a return (`rental_active` -> `return_scheduled`), or raise an exception.
- Delivery and collection staff mark dispatch and delivery.
- `available_again` also sets the booking `status` to `returned`.

4. Not changed
- Role model, RLS policies, table grants, frontend calls (same function signatures).
*/

ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS deposit_amount numeric(10,2) NOT NULL DEFAULT 0 CHECK (deposit_amount >= 0);

CREATE INDEX IF NOT EXISTS bookings_garment_dates_idx ON public.bookings (garment_id, start_date, end_date);

CREATE OR REPLACE FUNCTION public.create_booking(p_listing_id uuid, p_start_date date, p_end_date date)
RETURNS public.bookings
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_listing public.listings;
  v_garment public.garments;
  v_booking public.bookings;
  v_days integer;
  v_buffer_days constant integer := 2;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  IF p_start_date IS NULL OR p_end_date IS NULL OR p_end_date < p_start_date THEN RAISE EXCEPTION 'Invalid rental dates'; END IF;
  IF p_start_date < current_date THEN RAISE EXCEPTION 'Rental cannot start in the past'; END IF;

  SELECT * INTO v_listing FROM public.listings WHERE id = p_listing_id AND status = 'active';
  IF v_listing.id IS NULL THEN RAISE EXCEPTION 'Listing unavailable'; END IF;
  IF v_listing.owner_id = auth.uid() THEN RAISE EXCEPTION 'Owner cannot rent own item'; END IF;

  -- Serialise bookings per garment.
  SELECT * INTO v_garment FROM public.garments WHERE listing_id = p_listing_id FOR UPDATE;
  IF v_garment.id IS NULL OR v_garment.inventory_status = 'blocked' THEN RAISE EXCEPTION 'Garment unavailable'; END IF;

  IF p_start_date < v_listing.available_from OR p_end_date > v_listing.available_to THEN RAISE EXCEPTION 'Dates unavailable'; END IF;
  IF (p_end_date - p_start_date + 1) < v_garment.minimum_rental_days THEN RAISE EXCEPTION 'Minimum rental duration not met'; END IF;

  IF EXISTS (
    SELECT 1 FROM public.bookings b
    WHERE b.garment_id = v_garment.id
      AND b.status <> 'cancelled'
      AND b.workflow_status <> 'available_again'
      AND b.start_date - v_buffer_days <= p_end_date
      AND b.end_date + v_buffer_days >= p_start_date
  ) THEN
    RAISE EXCEPTION 'Dates already booked';
  END IF;

  v_days := (p_end_date - p_start_date) + 1;
  INSERT INTO public.bookings (renter_id, listing_id, garment_id, start_date, end_date, total_amount, deposit_amount, workflow_status)
  VALUES (auth.uid(), p_listing_id, v_garment.id, p_start_date, p_end_date, v_listing.daily_price * v_days, coalesce(v_listing.deposit_amount, 0), 'booking_confirmed')
  RETURNING * INTO v_booking;

  INSERT INTO public.booking_workflow_events (booking_id, garment_id, event_type, actor_id, location, note)
  VALUES (v_booking.id, v_garment.id, 'booking_confirmed', auth.uid(), '', 'Booking confirmed.');
  RETURN v_booking;
END;
$$;

CREATE OR REPLACE FUNCTION public.advance_booking_workflow(p_booking_id uuid, p_next_status text, p_location text DEFAULT '', p_note text DEFAULT '')
RETURNS public.bookings
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_booking public.bookings;
  v_garment public.garments;
  v_allowed boolean := false;
  v_is_admin boolean;
  v_is_renter boolean;
  v_next_inventory text;
  v_stages constant text[] := ARRAY[
    'booking_confirmed','awaiting_owner_handover','collected','care_centre_intake','cleaning','quality_approved',
    'out_for_delivery','delivered','rental_active','return_scheduled','return_collected','return_care_centre',
    'return_inspection','final_cleaning','available_again'];
  v_current_pos integer;
  v_next_pos integer;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  SELECT * INTO v_booking FROM public.bookings WHERE id = p_booking_id FOR UPDATE;
  IF v_booking.id IS NULL THEN RAISE EXCEPTION 'Booking not found'; END IF;
  IF v_booking.status = 'cancelled' THEN RAISE EXCEPTION 'Booking is cancelled'; END IF;
  SELECT * INTO v_garment FROM public.garments WHERE id = v_booking.garment_id FOR UPDATE;
  IF v_garment.id IS NULL THEN RAISE EXCEPTION 'Garment not found'; END IF;

  IF p_next_status <> 'exception' AND NOT (p_next_status = ANY (v_stages)) THEN RAISE EXCEPTION 'Invalid workflow stage'; END IF;
  IF p_next_status = 'booking_confirmed' THEN RAISE EXCEPTION 'Invalid workflow stage'; END IF;

  v_is_admin := public.has_platform_role(ARRAY['admin']);
  v_is_renter := v_booking.renter_id = auth.uid();

  -- Stage order.
  IF p_next_status <> 'exception' THEN
    v_next_pos := array_position(v_stages, p_next_status);
    IF v_booking.workflow_status = 'exception' THEN
      IF NOT v_is_admin THEN RAISE EXCEPTION 'Only an administrator can resolve an exception'; END IF;
    ELSE
      v_current_pos := array_position(v_stages, v_booking.workflow_status);
      IF v_current_pos IS NULL OR v_next_pos <> v_current_pos + 1 THEN
        RAISE EXCEPTION 'Stage % cannot follow %', p_next_status, v_booking.workflow_status;
      END IF;
    END IF;
  ELSIF v_booking.workflow_status IN ('exception', 'available_again') THEN
    RAISE EXCEPTION 'Booking is already % ', v_booking.workflow_status;
  END IF;

  -- Who may perform each stage.
  IF p_next_status = 'awaiting_owner_handover' THEN v_allowed := v_garment.owner_id = auth.uid() OR public.has_platform_role(ARRAY['collection','admin']); END IF;
  IF p_next_status IN ('collected','return_collected') THEN v_allowed := public.has_platform_role(ARRAY['collection','delivery','admin']); END IF;
  IF p_next_status IN ('care_centre_intake','cleaning','quality_approved','return_care_centre','return_inspection','final_cleaning','available_again') THEN v_allowed := public.has_platform_role(ARRAY['care','admin']); END IF;
  IF p_next_status IN ('out_for_delivery','delivered') THEN v_allowed := public.has_platform_role(ARRAY['delivery','collection','admin']); END IF;
  IF p_next_status IN ('rental_active','return_scheduled') THEN v_allowed := v_is_renter OR public.has_platform_role(ARRAY['delivery','collection','admin']); END IF;
  IF p_next_status = 'exception' THEN v_allowed := public.has_platform_role(ARRAY['collection','care','delivery','admin']) OR v_is_renter OR v_garment.owner_id = auth.uid(); END IF;
  IF NOT v_allowed THEN RAISE EXCEPTION 'Not authorised for workflow stage'; END IF;

  IF p_next_status = 'available_again' THEN v_next_inventory := 'available';
  ELSIF p_next_status IN ('collected','care_centre_intake','cleaning','quality_approved','return_collected','return_care_centre','return_inspection','final_cleaning') THEN v_next_inventory := 'in_care';
  ELSIF p_next_status IN ('out_for_delivery','delivered') THEN v_next_inventory := 'out_for_delivery';
  ELSIF p_next_status IN ('rental_active','return_scheduled') THEN v_next_inventory := 'with_renter';
  ELSE v_next_inventory := v_garment.inventory_status;
  END IF;

  UPDATE public.bookings
  SET workflow_status = p_next_status,
      status = CASE WHEN p_next_status = 'available_again' THEN 'returned' ELSE status END
  WHERE id = p_booking_id
  RETURNING * INTO v_booking;
  UPDATE public.garments SET inventory_status = v_next_inventory WHERE id = v_garment.id;
  INSERT INTO public.booking_workflow_events (booking_id, garment_id, event_type, actor_id, location, note)
  VALUES (p_booking_id, v_garment.id, p_next_status, auth.uid(), left(coalesce(p_location, ''), 200), left(coalesce(p_note, ''), 1000));
  RETURN v_booking;
END;
$$;

REVOKE ALL ON FUNCTION public.create_booking(uuid, date, date) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.create_booking(uuid, date, date) FROM anon;
GRANT EXECUTE ON FUNCTION public.create_booking(uuid, date, date) TO authenticated;
REVOKE ALL ON FUNCTION public.advance_booking_workflow(uuid, text, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.advance_booking_workflow(uuid, text, text, text) FROM anon;
GRANT EXECUTE ON FUNCTION public.advance_booking_workflow(uuid, text, text, text) TO authenticated;
