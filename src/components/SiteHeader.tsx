import { useState, type FormEvent } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, CircleUserRound, Heart, Menu, Search, X } from 'lucide-react';
import { OCCASIONS, PUBLIC_ROUTES } from '@/lib/siteContent';

type Props = {
  accountLabel: string;
  onAccountClick: () => void;
};

const NAV_ITEMS = [
  { label: 'Home', to: PUBLIC_ROUTES.home, end: true },
  { label: 'Discover', to: PUBLIC_ROUTES.discover },
  { label: 'Designer Closet', to: PUBLIC_ROUTES.designer },
  { label: 'Creator Closet', to: PUBLIC_ROUTES.creator },
  { label: 'Community Closet', to: PUBLIC_ROUTES.community },
  { label: 'Boutique Closet', to: PUBLIC_ROUTES.boutique },
  { label: 'How It Works', to: PUBLIC_ROUTES.howItWorks },
];

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `whitespace-nowrap border-b pb-1 transition-colors duration-200 ${
    isActive ? 'border-[#b08d57] text-[#1c1c1a]' : 'border-transparent text-[#4a4641] hover:border-[#b08d57]/60 hover:text-[#1c1c1a]'
  }`;

export function SiteHeader({ accountLabel, onAccountClick }: Props) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const term = query.trim();
    setSearchOpen(false);
    setQuery('');
    navigate(term ? `${PUBLIC_ROUTES.discover}?q=${encodeURIComponent(term)}` : PUBLIC_ROUTES.discover);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#1c1c1a]/10 bg-[#f5f3ee]/95 backdrop-blur-md">
      <div className="mx-auto flex h-10 max-w-[1440px] items-center overflow-hidden px-5 text-[10px] font-medium uppercase tracking-[0.2em] text-[#4a4641] md:px-10">
        <span className="mx-auto truncate">Fashion, without ownership. Rent locally in Pune.</span>
      </div>

      <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between gap-6 px-5 md:px-10">
        <button
          className="-ml-2 flex h-10 w-10 items-center justify-center text-[#1c1c1a] lg:hidden"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={22} strokeWidth={1.6} /> : <Menu size={22} strokeWidth={1.6} />}
        </button>

        <Link to={PUBLIC_ROUTES.home} className="font-serif text-2xl tracking-[0.32em] text-[#1c1c1a] transition-opacity hover:opacity-70" aria-label="ACHLÉ home">
          ACHLÉ
        </Link>

        <nav className="hidden items-center gap-7 text-[11px] font-medium uppercase tracking-[0.16em] lg:flex" aria-label="Main">
          <NavLink to={PUBLIC_ROUTES.home} end className={linkClass}>Home</NavLink>
          <div className="group relative">
            <NavLink to={PUBLIC_ROUTES.discover} className={linkClass}>
              <span className="inline-flex items-center gap-1">Discover <ChevronDown size={12} /></span>
            </NavLink>
            <div className="invisible absolute left-1/2 top-full z-50 w-[300px] -translate-x-1/2 pt-4 opacity-0 transition-all duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <div className="grid grid-cols-2 gap-1 border border-[#1c1c1a]/10 bg-[#fbfaf6] p-4 shadow-[0_18px_40px_-24px_rgba(28,28,26,0.35)]">
                {OCCASIONS.map((occasion) => (
                  <Link
                    key={occasion}
                    to={`${PUBLIC_ROUTES.discover}?occasion=${encodeURIComponent(occasion)}`}
                    className="px-3 py-2 text-[11px] normal-case tracking-[0.04em] text-[#4a4641] transition-colors hover:bg-[#ede9df] hover:text-[#1c1c1a]"
                  >
                    {occasion}
                  </Link>
                ))}
              </div>
            </div>
          </div>
          {NAV_ITEMS.slice(2).map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass}>{item.label}</NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1 text-[#1c1c1a]">
          <button className="flex h-10 w-10 items-center justify-center transition-opacity hover:opacity-60" onClick={() => setSearchOpen((open) => !open)} aria-label="Search" aria-expanded={searchOpen}>
            <Search size={19} strokeWidth={1.6} />
          </button>
          <button className="flex h-10 w-10 items-center justify-center transition-opacity hover:opacity-60" onClick={onAccountClick} aria-label="Wishlist">
            <Heart size={19} strokeWidth={1.6} />
          </button>
          <button className="flex h-10 items-center gap-2 pl-2 pr-1 text-[11px] uppercase tracking-[0.12em] transition-opacity hover:opacity-60" onClick={onAccountClick} aria-label="Open account">
            <CircleUserRound size={19} strokeWidth={1.6} />
            <span className="hidden max-w-[120px] truncate xl:inline">{accountLabel}</span>
          </button>
        </div>
      </div>

      {searchOpen && (
        <form onSubmit={submitSearch} className="mx-auto flex max-w-[1440px] items-center gap-3 border-t border-[#1c1c1a]/10 px-5 py-4 md:px-10">
          <Search size={18} className="text-[#4a4641]" />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search pieces, brands or occasions"
            className="w-full bg-transparent text-sm text-[#1c1c1a] outline-none placeholder:text-[#77726a]"
            aria-label="Search pieces"
          />
          <button type="submit" className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#1c1c1a] hover:text-[#b08d57]">Search</button>
          <button type="button" onClick={() => setSearchOpen(false)} aria-label="Close search" className="text-[#4a4641] hover:text-[#1c1c1a]"><X size={18} /></button>
        </form>
      )}

      {menuOpen && (
        <nav className="border-t border-[#1c1c1a]/10 bg-[#f5f3ee] px-5 py-6 lg:hidden" aria-label="Mobile">
          <ul className="flex flex-col gap-5 text-[12px] font-medium uppercase tracking-[0.16em]">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end={item.end} onClick={() => setMenuOpen(false)} className={linkClass}>{item.label}</NavLink>
              </li>
            ))}
          </ul>
          <p className="mb-3 mt-8 text-[10px] font-medium uppercase tracking-[0.2em] text-[#77726a]">Shop by occasion</p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm text-[#4a4641]">
            {OCCASIONS.map((occasion) => (
              <Link key={occasion} to={`${PUBLIC_ROUTES.discover}?occasion=${encodeURIComponent(occasion)}`} onClick={() => setMenuOpen(false)} className="hover:text-[#1c1c1a]">
                {occasion}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
