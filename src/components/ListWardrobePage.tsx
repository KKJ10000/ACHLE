import { ArrowUpRight } from 'lucide-react';

type Props = {
  onStartListing: () => void;
};

const STEPS = [
  { title: 'Create your account', detail: 'Sign in once. The same account rents pieces and lists your wardrobe.' },
  { title: 'Add your pieces', detail: 'Upload photographs, add brand, size, condition and a description, and set your daily price.' },
  { title: 'We review every listing', detail: 'ACHLÉ checks the photographs and details. Only approved pieces are shown to renters.' },
  { title: 'Earn from every rental', detail: 'Track bookings, earnings and payouts from your dashboard as your pieces are rented.' },
];

export function ListWardrobePage({ onStartListing }: Props) {
  return (
    <div>
      <section className="mx-auto grid max-w-[1440px] gap-12 px-5 pb-20 pt-16 md:grid-cols-[1.1fr_0.9fr] md:px-10 md:pb-28 md:pt-24">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#8a6d3b]">List your wardrobe</p>
          <h1 className="mt-5 font-serif text-5xl leading-[1.05] text-[#1c1c1a] md:text-7xl">Your wardrobe, working for you.</h1>
          <p className="mt-7 max-w-[560px] text-base leading-relaxed text-[#4a4641]">Pieces you have worn once, or never worn, can earn every time someone else wears them. ACHLÉ handles the booking, the cleaning and the handover.</p>
          <button
            type="button"
            onClick={onStartListing}
            className="mt-10 inline-flex items-center gap-2 bg-[#1c1c1a] px-7 py-4 text-xs font-medium uppercase tracking-[0.16em] text-[#f5f3ee] transition-colors hover:bg-[#b08d57]"
          >
            Start a listing <ArrowUpRight size={15} />
          </button>
          <p className="mt-4 text-xs text-[#77726a]">You will sign in first. Listings are reviewed before they go live.</p>
        </div>
        <div className="relative aspect-[4/5] overflow-hidden bg-[#e4dfd3]">
          <img
            src="https://images.pexels.com/photos/10689371/pexels-photo-10689371.jpeg?auto=compress&cs=tinysrgb&w=1200"
            alt="Dresses hanging in a bright boutique"
            className="h-full w-full object-cover"
          />
        </div>
      </section>

      <section className="border-t border-[#1c1c1a]/10 bg-[#ede9df] px-5 py-20 md:px-10 md:py-24">
        <div className="mx-auto max-w-[1440px]">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#77726a]">How listing works</p>
          <ol className="mt-10 grid gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <li key={step.title} className="border-t border-[#1c1c1a]/20 pt-5">
                <span className="font-serif text-3xl text-[#b08d57]">{String(index + 1).padStart(2, '0')}</span>
                <p className="mt-4 text-lg font-medium text-[#1c1c1a]">{step.title}</p>
                <p className="mt-2 text-sm leading-6 text-[#4a4641]">{step.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
