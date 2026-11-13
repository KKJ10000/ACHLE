// Run: npm i --no-save @electric-sql/pglite@0.2 && node supabase/tests/booking_engine.pglite.mjs
// In-memory Postgres; stubs auth.uid() via a session setting. Skips the storage migration.
import { PGlite } from '@electric-sql/pglite';
import fs from 'fs';
const dir = new URL('../migrations/', import.meta.url).pathname;
const db = new PGlite();
await db.exec(`
CREATE ROLE anon; CREATE ROLE authenticated;
CREATE SCHEMA auth;
CREATE TABLE auth.users (id uuid primary key);
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('test.uid', true), '')::uuid $$;
CREATE EXTENSION IF NOT EXISTS pgcrypto;
`).catch(async e => { await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE SCHEMA auth; CREATE TABLE auth.users (id uuid primary key); CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('test.uid', true), '')::uuid $$;`); });
for (const f of fs.readdirSync(dir).sort()) {
  if (f.includes('storage')) continue;
  try { await db.exec(fs.readFileSync(dir + f, 'utf8')); console.log('OK', f); }
  catch (e) { console.log('FAIL', f, e.message); process.exit(1); }
}
const U = { owner:'00000000-0000-4000-8000-000000000001', r1:'00000000-0000-4000-8000-000000000002', r2:'00000000-0000-4000-8000-000000000003', admin:'00000000-0000-4000-8000-000000000004', care:'00000000-0000-4000-8000-000000000005', deliv:'00000000-0000-4000-8000-000000000006' };
for (const id of Object.values(U)) await db.query('insert into auth.users values ($1)', [id]);
await db.exec(`insert into account_roles values ('${U.admin}','admin'),('${U.care}','care'),('${U.deliv}','delivery');`);
const as = async (uid, sql, params=[]) => { await db.exec(`select set_config('test.uid','${uid}',false)`); return db.query(sql, params); };
let pass=0, fail=0;
const expectOk = async (name, uid, sql, p) => { try { const r = await as(uid, sql, p); pass++; console.log('PASS', name); return r; } catch(e){ fail++; console.log('FAIL', name, '->', e.message); } };
const expectErr = async (name, uid, sql, p, rx) => { try { await as(uid, sql, p); fail++; console.log('FAIL (no error)', name); } catch(e){ if (!rx || rx.test(e.message)) { pass++; console.log('PASS', name, '->', e.message); } else { fail++; console.log('FAIL wrong error', name, e.message);} } };

// Owner listing + garment, approved by admin
const L='b0000000-0000-4000-8000-000000000001';
await as(U.owner, `insert into listings (id, owner_id, title, category, image_url, daily_price, deposit_amount, available_from, available_to) values ('${L}', '${U.owner}', 'Test lehenga', 'traditional', 'x', 1000, 5000, current_date, current_date + 120)`);
await as(U.admin, `select review_listing('${L}','approve','')`);
await as(U.owner, `insert into garments (listing_id, owner_id) values ('${L}', '${U.owner}')`);
const book = (s,e)=>`select * from create_booking('${L}', current_date + ${s}, current_date + ${e})`;

const b1 = (await expectOk('book days 10-12', U.r1, book(10,12)))?.rows[0];
console.log('  total', b1.total_amount, 'deposit', b1.deposit_amount);
await expectErr('overlap 11-13 rejected', U.r2, book(11,13), [], /already booked/);
await expectErr('buffer: 14-15 rejected (within 2 days)', U.r2, book(14,15), [], /already booked/);
await expectOk('future booking 20-22 allowed (garment not locked to one booking)', U.r2, book(20,22));
await expectErr('past start rejected', U.r2, book(-1,1), [], /past/);
await expectErr('owner cannot rent own', U.owner, book(40,41), [], /own item/);
const adv = (id, st) => `select * from advance_booking_workflow('${id}','${st}','','')`;
await expectErr('care cannot skip to available_again', U.care, adv(b1.id,'available_again'), [], /cannot follow/);
await expectErr('renter cannot mark out_for_delivery', U.r1, adv(b1.id,'awaiting_owner_handover'), [], /Not authorised/);
await expectOk('owner -> awaiting_owner_handover', U.owner, adv(b1.id,'awaiting_owner_handover'));
await expectOk('delivery -> collected', U.deliv, adv(b1.id,'collected'));
await expectOk('care -> care_centre_intake', U.care, adv(b1.id,'care_centre_intake'));
await expectOk('care -> cleaning', U.care, adv(b1.id,'cleaning'));
await expectOk('care -> quality_approved', U.care, adv(b1.id,'quality_approved'));
await expectErr('renter cannot mark delivered', U.r1, adv(b1.id,'out_for_delivery'), [], /Not authorised/);
await expectOk('delivery -> out_for_delivery', U.deliv, adv(b1.id,'out_for_delivery'));
await expectOk('delivery -> delivered', U.deliv, adv(b1.id,'delivered'));
await expectOk('renter -> rental_active', U.r1, adv(b1.id,'rental_active'));
await expectOk('renter -> return_scheduled', U.r1, adv(b1.id,'return_scheduled'));
await expectOk('delivery -> return_collected', U.deliv, adv(b1.id,'return_collected'));
await expectOk('care -> return_care_centre', U.care, adv(b1.id,'return_care_centre'));
await expectErr('care cannot skip inspection', U.care, adv(b1.id,'final_cleaning'), [], /cannot follow/);
await expectOk('care -> return_inspection', U.care, adv(b1.id,'return_inspection'));
await expectOk('care -> final_cleaning', U.care, adv(b1.id,'final_cleaning'));
await expectOk('care -> available_again', U.care, adv(b1.id,'available_again'));
const fin = await as(U.admin, `select b.status, b.workflow_status, g.inventory_status from bookings b join garments g on g.id=b.garment_id where b.id='${b1.id}'`);
console.log('  final', JSON.stringify(fin.rows[0]));
await expectOk('days 11-13 bookable after return completes', U.r2, book(11,13));
// exception flow
const b3 = (await as(U.r2, `select id from bookings where renter_id='${U.r2}' order by start_date desc limit 1`)).rows[0];
await expectOk('renter raises exception', U.r2, adv(b3.id,'exception'));
await expectErr('care cannot resolve exception', U.care, adv(b3.id,'cleaning'), [], /administrator/);
await expectOk('admin resolves exception', U.admin, adv(b3.id,'awaiting_owner_handover'));
console.log(`\n${pass} passed, ${fail} failed`);
