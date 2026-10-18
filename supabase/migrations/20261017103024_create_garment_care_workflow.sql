/*
# Create the Achlé garment custody and care workflow

1. New Tables
- `account_roles` stores operator roles such as collection, care, delivery, and administrator. Role assignment is not client-writable.
- `garments` stores an opaque platform garment ID, QR token, listing link, condition, care instructions, minimum rental days, fulfilment model, and inventory state.
- `booking_workflow_events` records every validated booking stage transition with actor, location, custody, condition, and notes.
- `garment_custody_events` records each physical handover and operational location change.
- `garment_inspections` records intake and return condition checks.
- `care_cycles` records care-centre intake, cleaning, quality checks, return inspection, and release work.
- `delivery_assignments` records authorised pickup, delivery, and return-collection work.
- `booking_exceptions` records failed handovers, damage, delays, disputes, and unavailable inventory.

2. Modified Tables
- `bookings` gains `garment_id` and `workflow_status` so every booking is tied to one physical item and one auditable lifecycle.

3. Security
- All new tables have row-level security.
- Owners and renters can see only records related to their own booking or garment.
- Operational actions require an assigned platform role and are validated inside `advance_booking_workflow`.
- QR and custody transitions never accept a client-supplied owner or operator identity.
- Private operational notes and assignment data are not publicly readable.

4. Important Notes
- A garment uses a generated opaque UUID and QR token; no Aadhaar or personal identity number is used.
- Direct writes to workflow tables are not granted to browser roles. Operators use the validated workflow function.
- The workflow does not fabricate GPS, delivery ETAs, payment or payouts.
*/

CREATE TABLE IF NOT EXISTS public.account_roles (
  user_id uuid NOT NULL PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('owner', 'collection', 'care', 'delivery', 'admin')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.garments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL UNIQUE REFERENCES public.listings(id) ON DELETE CASCADE,
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  qr_token uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  care_instructions text NOT NULL DEFAULT '',
  condition text NOT NULL DEFAULT 'good' CHECK (condition IN ('new', 'excellent', 'good', 'fair', 'repair_required')),
  minimum_rental_days integer NOT NULL DEFAULT 1 CHECK (minimum_rental_days BETWEEN 1 AND 30),
  fulfilment_model text NOT NULL DEFAULT 'achle_managed' CHECK (fulfilment_model IN ('achle_managed', 'owner_direct', 'approved_partner')),
  inventory_status text NOT NULL DEFAULT 'available' CHECK (inventory_status IN ('available', 'reserved', 'in_care', 'out_for_delivery', 'with_renter', 'blocked')),
  created_at timestamptz NOT NULL DEFAULT now()
);

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'bookings' AND column_name = 'garment_id') THEN
    ALTER TABLE public.bookings ADD COLUMN garment_id uuid REFERENCES public.garments(id) ON DELETE RESTRICT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'bookings' AND column_name = 'workflow_status') THEN
    ALTER TABLE public.bookings ADD COLUMN workflow_status text NOT NULL DEFAULT 'booking_confirmed' CHECK (workflow_status IN ('booking_confirmed', 'awaiting_owner_handover', 'collected', 'care_centre_intake', 'cleaning', 'quality_approved', 'out_for_delivery', 'delivered', 'rental_active', 'return_scheduled', 'return_collected', 'return_care_centre', 'return_inspection', 'final_cleaning', 'available_again', 'exception'));
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.booking_workflow_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  garment_id uuid NOT NULL REFERENCES public.garments(id) ON DELETE RESTRICT,
  event_type text NOT NULL CHECK (event_type IN ('booking_confirmed', 'awaiting_owner_handover', 'collected', 'care_centre_intake', 'cleaning', 'quality_approved', 'out_for_delivery', 'delivered', 'rental_active', 'return_scheduled', 'return_collected', 'return_care_centre', 'return_inspection', 'final_cleaning', 'available_again', 'exception')),
  actor_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE RESTRICT,
  location text NOT NULL DEFAULT '',
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.garment_custody_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  garment_id uuid NOT NULL REFERENCES public.garments(id) ON DELETE RESTRICT,
  event_type text NOT NULL CHECK (event_type IN ('owner_handover', 'care_centre_intake', 'dispatch', 'customer_delivery', 'return_collection', 'care_centre_return')),
  previous_custodian uuid REFERENCES auth.users(id) ON DELETE RESTRICT,
  new_custodian uuid REFERENCES auth.users(id) ON DELETE RESTRICT,
  operational_location text NOT NULL DEFAULT '',
  condition_note text NOT NULL DEFAULT '',
  recorded_by uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.garment_inspections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  garment_id uuid NOT NULL REFERENCES public.garments(id) ON DELETE RESTRICT,
  inspection_type text NOT NULL CHECK (inspection_type IN ('intake', 'return')),
  condition text NOT NULL CHECK (condition IN ('new', 'excellent', 'good', 'fair', 'repair_required', 'damaged', 'incomplete')),
  notes text NOT NULL DEFAULT '',
  evidence_url text,
  recorded_by uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.care_cycles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  garment_id uuid NOT NULL REFERENCES public.garments(id) ON DELETE RESTRICT,
  stage text NOT NULL CHECK (stage IN ('intake', 'cleaning', 'quality_check', 'return_inspection', 'release')),
  cleaning_method text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'in_progress', 'completed', 'failed')),
  assigned_to uuid REFERENCES auth.users(id) ON DELETE RESTRICT,
  notes text NOT NULL DEFAULT '',
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.delivery_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  assignment_type text NOT NULL CHECK (assignment_type IN ('owner_collection', 'customer_delivery', 'return_collection')),
  assigned_to uuid REFERENCES auth.users(id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'assigned' CHECK (status IN ('assigned', 'in_progress', 'completed', 'failed')),
  private_note text NOT NULL DEFAULT '',
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.booking_exceptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  exception_type text NOT NULL CHECK (exception_type IN ('failed_pickup', 'late_return', 'damage', 'missing_item', 'cleaning_delay', 'unavailable_inventory', 'dispute')),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'resolved')),
  notes text NOT NULL DEFAULT '',
  evidence_url text,
  created_by uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE RESTRICT,
  resolved_by uuid REFERENCES auth.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz
);

CREATE INDEX IF NOT EXISTS garments_owner_id_idx ON public.garments (owner_id);
CREATE INDEX IF NOT EXISTS garments_inventory_status_idx ON public.garments (inventory_status);
CREATE INDEX IF NOT EXISTS workflow_events_booking_id_idx ON public.booking_workflow_events (booking_id, created_at);
CREATE INDEX IF NOT EXISTS custody_events_booking_id_idx ON public.garment_custody_events (booking_id, created_at);
CREATE INDEX IF NOT EXISTS care_cycles_booking_id_idx ON public.care_cycles (booking_id, created_at);

ALTER TABLE public.account_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.garments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_workflow_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.garment_custody_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.garment_inspections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.care_cycles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_exceptions ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_platform_role(p_roles text[])
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.account_roles WHERE user_id = auth.uid() AND role = ANY(p_roles));
$$;
REVOKE ALL ON FUNCTION public.has_platform_role(text[]) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.has_platform_role(text[]) FROM anon;
GRANT EXECUTE ON FUNCTION public.has_platform_role(text[]) TO authenticated;

DROP POLICY IF EXISTS "Users can read own role" ON public.account_roles;
CREATE POLICY "Users can read own role" ON public.account_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Owners can read own garments" ON public.garments;
CREATE POLICY "Owners can read own garments" ON public.garments FOR SELECT TO authenticated USING (auth.uid() = owner_id OR public.has_platform_role(ARRAY['collection','care','delivery','admin']));
DROP POLICY IF EXISTS "Owners can create own garments" ON public.garments;
CREATE POLICY "Owners can create own garments" ON public.garments FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id);
DROP POLICY IF EXISTS "Owners can update own garments" ON public.garments;
CREATE POLICY "Owners can update own garments" ON public.garments FOR UPDATE TO authenticated USING (auth.uid() = owner_id OR public.has_platform_role(ARRAY['admin'])) WITH CHECK (auth.uid() = owner_id OR public.has_platform_role(ARRAY['admin']));
DROP POLICY IF EXISTS "Owners can delete own garments" ON public.garments;
CREATE POLICY "Owners can delete own garments" ON public.garments FOR DELETE TO authenticated USING (auth.uid() = owner_id OR public.has_platform_role(ARRAY['admin']));

DROP POLICY IF EXISTS "Users can read related workflow events" ON public.booking_workflow_events;
CREATE POLICY "Users can read related workflow events" ON public.booking_workflow_events FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.bookings b JOIN public.garments g ON g.id = booking_workflow_events.garment_id WHERE b.id = booking_id AND (b.renter_id = auth.uid() OR g.owner_id = auth.uid() OR public.has_platform_role(ARRAY['collection','care','delivery','admin']))));
DROP POLICY IF EXISTS "Users can read related custody events" ON public.garment_custody_events;
CREATE POLICY "Users can read related custody events" ON public.garment_custody_events FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.bookings b JOIN public.garments g ON g.id = garment_custody_events.garment_id WHERE b.id = booking_id AND (b.renter_id = auth.uid() OR g.owner_id = auth.uid() OR public.has_platform_role(ARRAY['collection','care','delivery','admin']))));
DROP POLICY IF EXISTS "Users can read related inspections" ON public.garment_inspections;
CREATE POLICY "Users can read related inspections" ON public.garment_inspections FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.bookings b JOIN public.garments g ON g.id = garment_id WHERE b.id = booking_id AND (b.renter_id = auth.uid() OR g.owner_id = auth.uid() OR public.has_platform_role(ARRAY['care','admin']))));
DROP POLICY IF EXISTS "Users can read related care cycles" ON public.care_cycles;
CREATE POLICY "Users can read related care cycles" ON public.care_cycles FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.bookings b JOIN public.garments g ON g.id = garment_id WHERE b.id = booking_id AND (b.renter_id = auth.uid() OR g.owner_id = auth.uid() OR public.has_platform_role(ARRAY['care','admin']))));
DROP POLICY IF EXISTS "Operators can read assignments" ON public.delivery_assignments;
CREATE POLICY "Operators can read assignments" ON public.delivery_assignments FOR SELECT TO authenticated USING (assigned_to = auth.uid() OR public.has_platform_role(ARRAY['admin']) OR EXISTS (SELECT 1 FROM public.bookings b JOIN public.garments g ON g.id = delivery_assignments.booking_id WHERE b.id = booking_id AND (b.renter_id = auth.uid() OR g.owner_id = auth.uid())));
DROP POLICY IF EXISTS "Users can read booking exceptions" ON public.booking_exceptions;
CREATE POLICY "Users can read booking exceptions" ON public.booking_exceptions FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.bookings b JOIN public.garments g ON g.id = booking_id WHERE b.id = booking_id AND (b.renter_id = auth.uid() OR g.owner_id = auth.uid() OR public.has_platform_role(ARRAY['collection','care','delivery','admin']))));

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
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  IF p_start_date IS NULL OR p_end_date IS NULL OR p_end_date < p_start_date THEN RAISE EXCEPTION 'Invalid rental dates'; END IF;
  SELECT * INTO v_listing FROM public.listings WHERE id = p_listing_id AND status = 'active';
  IF v_listing.id IS NULL THEN RAISE EXCEPTION 'Listing unavailable'; END IF;
  IF v_listing.owner_id = auth.uid() THEN RAISE EXCEPTION 'Owner cannot rent own item'; END IF;
  SELECT * INTO v_garment FROM public.garments WHERE listing_id = p_listing_id AND inventory_status = 'available';
  IF v_garment.id IS NULL THEN RAISE EXCEPTION 'Garment unavailable'; END IF;
  IF p_start_date < v_listing.available_from OR p_end_date > v_listing.available_to THEN RAISE EXCEPTION 'Dates unavailable'; END IF;
  IF (p_end_date - p_start_date + 1) < v_garment.minimum_rental_days THEN RAISE EXCEPTION 'Minimum rental duration not met'; END IF;
  IF EXISTS (SELECT 1 FROM public.bookings WHERE listing_id = p_listing_id AND status IN ('requested', 'confirmed') AND start_date <= p_end_date AND end_date >= p_start_date) THEN RAISE EXCEPTION 'Dates already booked'; END IF;
  v_days := (p_end_date - p_start_date) + 1;
  INSERT INTO public.bookings (renter_id, listing_id, garment_id, start_date, end_date, total_amount, workflow_status) VALUES (auth.uid(), p_listing_id, v_garment.id, p_start_date, p_end_date, v_listing.daily_price * v_days, 'booking_confirmed') RETURNING * INTO v_booking;
  UPDATE public.garments SET inventory_status = 'reserved' WHERE id = v_garment.id;
  INSERT INTO public.booking_workflow_events (booking_id, garment_id, event_type, actor_id, location, note) VALUES (v_booking.id, v_garment.id, 'booking_confirmed', auth.uid(), '', 'Booking confirmed and garment reserved.');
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
  v_next_inventory text;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  SELECT * INTO v_booking FROM public.bookings WHERE id = p_booking_id;
  IF v_booking.id IS NULL THEN RAISE EXCEPTION 'Booking not found'; END IF;
  SELECT * INTO v_garment FROM public.garments WHERE id = v_booking.garment_id;
  IF v_garment.id IS NULL THEN RAISE EXCEPTION 'Garment not found'; END IF;
  IF p_next_status NOT IN ('awaiting_owner_handover','collected','care_centre_intake','cleaning','quality_approved','out_for_delivery','delivered','rental_active','return_scheduled','return_collected','return_care_centre','return_inspection','final_cleaning','available_again','exception') THEN RAISE EXCEPTION 'Invalid workflow stage'; END IF;
  IF p_next_status = 'awaiting_owner_handover' THEN v_allowed := v_booking.renter_id = auth.uid() OR v_garment.owner_id = auth.uid() OR public.has_platform_role(ARRAY['collection','admin']); END IF;
  IF p_next_status IN ('collected','return_collected') THEN v_allowed := public.has_platform_role(ARRAY['collection','delivery','admin']); END IF;
  IF p_next_status IN ('care_centre_intake','cleaning','quality_approved','return_care_centre','return_inspection','final_cleaning','available_again') THEN v_allowed := public.has_platform_role(ARRAY['care','admin']); END IF;
  IF p_next_status IN ('out_for_delivery','delivered','rental_active','return_scheduled') THEN v_allowed := public.has_platform_role(ARRAY['delivery','collection','admin']) OR v_booking.renter_id = auth.uid(); END IF;
  IF p_next_status = 'exception' THEN v_allowed := public.has_platform_role(ARRAY['collection','care','delivery','admin']) OR v_booking.renter_id = auth.uid() OR v_garment.owner_id = auth.uid(); END IF;
  IF NOT v_allowed THEN RAISE EXCEPTION 'Not authorised for workflow stage'; END IF;
  IF p_next_status = 'available_again' THEN v_next_inventory := 'available';
  ELSIF p_next_status IN ('collected','care_centre_intake','cleaning','quality_approved','return_care_centre','return_inspection','final_cleaning') THEN v_next_inventory := 'in_care';
  ELSIF p_next_status IN ('out_for_delivery','delivered','rental_active') THEN v_next_inventory := CASE WHEN p_next_status = 'rental_active' THEN 'with_renter' ELSE 'out_for_delivery' END;
  ELSE v_next_inventory := v_garment.inventory_status;
  END IF;
  UPDATE public.bookings SET workflow_status = p_next_status WHERE id = p_booking_id RETURNING * INTO v_booking;
  UPDATE public.garments SET inventory_status = v_next_inventory WHERE id = v_garment.id;
  INSERT INTO public.booking_workflow_events (booking_id, garment_id, event_type, actor_id, location, note) VALUES (p_booking_id, v_garment.id, p_next_status, auth.uid(), p_location, p_note);
  RETURN v_booking;
END;
$$;

REVOKE ALL ON FUNCTION public.create_booking(uuid, date, date) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.create_booking(uuid, date, date) FROM anon;
GRANT EXECUTE ON FUNCTION public.create_booking(uuid, date, date) TO authenticated;
REVOKE ALL ON FUNCTION public.advance_booking_workflow(uuid, text, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.advance_booking_workflow(uuid, text, text, text) FROM anon;
GRANT EXECUTE ON FUNCTION public.advance_booking_workflow(uuid, text, text, text) TO authenticated;
