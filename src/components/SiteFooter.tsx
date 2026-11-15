import { Link } from 'react-router-dom';
import { Sun } from 'lucide-react';
import { OCCASIONS, PUBLIC_ROUTES } from '@/lib/siteContent';

type Props = {
  onAppearanceClick: () => void;
};

const COLUMNS = [
  {
    title: 'Explore',
    links: [
      { label: 'Discover', to: PUBLIC_ROUTES.discover },
      { label: 'Designer Closet', to: PUBLIC_ROUTES.designer },
      { label: 'Creator Closet', to: PUBLIC_ROUTES.creator },
      { label: 'Community Closet', to: PUBLIC_ROUTES.community },
      { label: 'Boutique Closet', to: PUBLIC_ROUTES.boutique },
    ],
  },
  {
    title: 'Rent with ACHLÉ',
    links: [
      { label: 'How it works', to: PUBLIC_ROUTES.howItWorks },
      { label: 'Deposits and refunds', to: `${PUBLIC_ROUTES.howItWorks}#deposits` },
      { label: 'Returns and cleaning', to: `${PUBLIC_ROUTES.howItWorks}#returns` },
      { label: 'Cleaning and inspection', to: `${PUBLIC_ROUTES.howItWorks}#care` },
    ],
  },
  {
    title: 'Partners',
    links: [
      { label: 'List your wardrobe', to: PUBLIC_ROUTES.listWardrobe },
      { label: 'Designer partnerships', to: PUBLIC_ROUTES.designer },
      { label: 'Boutique partnerships', to: PUBLIC_ROUTES.boutique },
      { label: 'Creator collaborations', to: PUBLIC_ROUTES.creator },
    ],
  },
];

export function SiteFooter({ onAppearanceClick }: Props) {
  return (
    <footer className="border-t border-[#1c1c1a]/10 bg-[#ede9df] text-[#1c1c1a]">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-16 md:grid-cols-[1.3fr_1fr_1fr_1fr] md:px-10">
        <div>
          <p className="font-serif text-3xl tracking-[0.3em]">ACHLÉ</p>
          <p className="mt-5 max-w-[300px] font-serif text-xl italic leading-snug text-[#4a4641]">Fashion, without ownership.</p>
          <p className="mt-6 max-w-[300px] text-sm leading-6 text-[#4a4641]">Premium occasion wear, rented locally in Pune and shared through designers, creators, boutiques and everyday wardrobes.</p>
        </div>
        {COLUMNS.map((column) => (
          <div key={column.title}>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#77726a]">{column.title}</p>
            <ul className="mt-5 flex flex-col gap-3 text-sm text-[#4a4641]">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="transition-colors hover:text-[#1c1c1a]">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mx-auto max-w-[1440px] border-t border-[#1c1c1a]/10 px-5 py-6 md:px-10">
        <p className="mb-4 text-[10px] font-medium uppercase tracking-[0.2em] text-[#77726a]">Shop by occasion</p>
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-xs text-[#4a4641]">
          {OCCASIONS.map((occasion) => (
            <Link key={occasion} to={`${PUBLIC_ROUTES.discover}?occasion=${encodeURIComponent(occasion)}`} className="transition-colors hover:text-[#1c1c1a]">
              {occasion}
            </Link>
          ))}
        </div>
      </div>

      <div className="mx-auto flex max-w-[1440px] flex-col gap-4 border-t border-[#1c1c1a]/10 px-5 py-6 text-[11px] text-[#4a4641] md:flex-row md:items-center md:justify-between md:px-10">
        <span>© 2026 Achlé. Pune, India.</span>
        <div className="flex flex-wrap items-center gap-6">
          <Link to={`${PUBLIC_ROUTES.howItWorks}#returns`} className="transition-colors hover:text-[#1c1c1a]">Returns</Link>
          <Link to={`${PUBLIC_ROUTES.howItWorks}#deposits`} className="transition-colors hover:text-[#1c1c1a]">Deposits</Link>
          <button type="button" onClick={onAppearanceClick} className="inline-flex items-center gap-2 transition-colors hover:text-[#1c1c1a]">
            <Sun size={13} /> Appearance
          </button>
        </div>
      </div>
    </footer>
  );
}
