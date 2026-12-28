import { ArrowUpRight } from 'lucide-react';
import { PUBLIC_ROUTES } from '@/lib/siteContent';
import { Link } from 'react-router-dom';

const JOURNEY = [
  { step: 'Discover', detail: 'Browse designer, creator, community and boutique pieces, or search by occasion.' },
  { step: 'Select dates', detail: 'Choose the days you need the piece. Each date is checked against live availability.' },
  { step: 'Book', detail: 'Reserve the piece. The garment is locked for your dates, with a cleaning buffer either side.' },
  { step: 'Pay', detail: 'See the rental, delivery and refundable deposit broken down before you confirm.' },
  { step: 'Receive', detail: 'We collect, inspect and deliver the piece to you, and you can track its status.' },
  { step: 'Wear', detail: 'Wear it to the occasion. Confirm receipt in your account when it arrives.' },
  { step: 'Return', detail: 'Schedule a return pickup. We inspect and clean the piece before it is rented again.' },
];

const CARE_STEPS = [
  'Collection from the owner, designer or boutique, recorded with date and location.',
  'Inspection on arrival: stains, tears, fabric condition, missing accessories, zips and odour, with photographs.',
  'Professional cleaning or steaming, recorded with method and provider.',
  'Quality approval before the piece is packed and dispatched.',
  'Return inspection and final cleaning before the piece can be listed again.',
];

export function HowItWorksPage() {
  return (
    <div>
      <section className="mx-auto max-w-[1440px] px-5 pb-16 pt-16 md:px-10 md:pb-24 md:pt-24">
        <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#8a6d3b]">How it works</p>
        <h1 className="mt-5 max-w-[860px] font-serif text-5xl leading-[1.05] text-[#1c1c1a] md:text-7xl">Wear the occasion. Return the piece.</h1>
        <p className="mt-7 max-w-[600px] text-base leading-relaxed text-[#4a4641]">Renting from ACHLÉ is designed to feel effortless from first search to final return, with every step recorded so nothing is left to chance.</p>
      </section>

      <section className="border-y border-[#1c1c1a]/10 bg-[#ede9df] px-5 py-16 md:px-10 md:py-20">
        <div className="mx-auto max-w-[1440px]">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#77726a]">The rental journey</p>
          <ol className="mt-10 grid gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-4">
            {JOURNEY.map((item, index) => (
              <li key={item.step} className="border-t border-[#1c1c1a]/20 pt-5">
                <span className="font-serif text-3xl text-[#b08d57]">{String(index + 1).padStart(2, '0')}</span>
                <p className="mt-4 text-lg font-medium text-[#1c1c1a]">{item.step}</p>
                <p className="mt-2 text-sm leading-6 text-[#4a4641]">{item.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="care" className="mx-auto grid max-w-[1440px] gap-12 scroll-mt-28 px-5 py-20 md:grid-cols-[0.9fr_1.1fr] md:px-10 md:py-28">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#77726a]">Cleaning and inspection</p>
          <h2 className="mt-4 font-serif text-4xl leading-tight text-[#1c1c1a] md:text-5xl">Every piece is checked before and after you wear it.</h2>
        </div>
        <ol className="flex flex-col gap-6">
          {CARE_STEPS.map((step, index) => (
            <li key={step} className="flex gap-5 border-t border-[#1c1c1a]/15 pt-5 text-sm leading-6 text-[#4a4641]">
              <span className="w-6 shrink-0 font-serif text-lg text-[#b08d57]">{index + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-[#1c1c1a] px-5 py-20 text-[#f5f3ee] md:px-10 md:py-24">
        <div className="mx-auto grid max-w-[1440px] gap-14 md:grid-cols-2">
          <div id="deposits" className="scroll-mt-28">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#e6c98f]">Security deposits</p>
            <h2 className="mt-4 font-serif text-4xl leading-tight">Refundable, and shown upfront.</h2>
            <p className="mt-6 text-sm leading-7 text-[#d9d4c7]">Each piece lists its deposit before you book. The deposit is separate from the rental charge and is refunded once the piece has been returned and inspected. Your account shows the deposit and refund status for every rental.</p>
          </div>
          <div id="returns" className="scroll-mt-28">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#e6c98f]">Returns</p>
            <h2 className="mt-4 font-serif text-4xl leading-tight">Return when your rental ends.</h2>
            <p className="mt-6 text-sm leading-7 text-[#d9d4c7]">Schedule a return pickup from your account. Pieces are inspected and cleaned before they become available again. If we find damage or a missing accessory, we record the evidence and review it with you.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 px-5 py-20 md:flex-row md:items-center md:px-10">
        <p className="max-w-[560px] font-serif text-3xl leading-snug text-[#1c1c1a] md:text-4xl">Ready to find your next occasion piece?</p>
        <Link to={PUBLIC_ROUTES.discover} className="inline-flex items-center gap-2 bg-[#1c1c1a] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#f5f3ee] transition-colors hover:bg-[#b08d57]">
          Start discovering <ArrowUpRight size={15} />
        </Link>
      </section>
    </div>
  );
}
