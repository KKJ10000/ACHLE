import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Loader2, X } from 'lucide-react';
import { EMPTY_FILTERS, fetchMarketplaceListings, formatRupees, type MarketplaceFilters } from '@/lib/marketplace';
import { PUBLIC_ROUTES, type ClosetPageContent } from '@/lib/siteContent';
import { CLOSET_LABELS, SIZE_OPTIONS, type Closet, type Listing } from '@/types';

type Props = {
  content: Pick<ClosetPageContent, 'eyebrow' | 'title' | 'intro' | 'image' | 'imageAlt'> & { highlights?: ClosetPageContent['highlights'] };
  closet?: Closet;
};

export function MarketplacePage({ content, closet }: Props) {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
  const occasion = searchParams.get('occasion') ?? '';
  const size = searchParams.get('size') ?? '';

  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    const filters: MarketplaceFilters = { ...EMPTY_FILTERS, closet: closet ?? 'all', search: query, occasion, size };
    void fetchMarketplaceListings(filters).then(({ listings: rows, error }) => {
      if (!active) return;
      setListings(rows);
      setLoadError(error ?? '');
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [closet, query, occasion, size]);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const hasFilters = Boolean(query || occasion || size);

  return (
    <div>
      <section className="relative isolate flex min-h-[62vh] items-end overflow-hidden bg-[#1c1c1a]">
        <img src={content.image} alt={content.imageAlt} className="absolute inset-0 -z-10 h-full w-full object-cover opacity-85" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#1c1c1a]/85 via-[#1c1c1a]/35 to-transparent" />
        <div className="mx-auto w-full max-w-[1440px] px-5 pb-14 pt-32 md:px-10 md:pb-20">
          <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#e6c98f]">{content.eyebrow}</p>
          <h1 className="mt-4 font-serif text-5xl font-normal leading-[1.05] text-[#fbfaf6] md:text-7xl">{content.title}</h1>
          <p className="mt-5 max-w-[560px] text-base leading-relaxed text-[#f1ede4]">{content.intro}</p>
        </div>
      </section>

      {content.highlights && (
        <section className="mx-auto grid max-w-[1440px] gap-10 px-5 py-16 md:grid-cols-3 md:px-10 md:py-20">
          {content.highlights.map((item) => (
            <div key={item.title} className="border-t border-[#1c1c1a]/15 pt-5">
              <p className="font-serif text-2xl text-[#1c1c1a]">{item.title}</p>
              <p className="mt-2 text-sm leading-6 text-[#77726a]">{item.detail}</p>
            </div>
          ))}
        </section>
      )}

      <section className="mx-auto max-w-[1440px] px-5 pb-24 md:px-10">
        <div className="flex flex-col gap-6 border-b border-[#1c1c1a]/15 pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#77726a]">Available pieces</p>
            <h2 className="mt-2 font-serif text-3xl text-[#1c1c1a]">{closet ? CLOSET_LABELS[closet] : 'All closets'}</h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="search"
              value={query}
              onChange={(event) => setParam('q', event.target.value)}
              placeholder="Search pieces or brands"
              aria-label="Search pieces"
              className="w-56 border-b border-[#1c1c1a]/30 bg-transparent px-1 py-2 text-sm text-[#1c1c1a] outline-none placeholder:text-[#77726a] focus:border-[#b08d57]"
            />
            <select
              value={size}
              onChange={(event) => setParam('size', event.target.value)}
              aria-label="Filter by size"
              className="border-b border-[#1c1c1a]/30 bg-transparent px-1 py-2 text-sm text-[#1c1c1a] outline-none focus:border-[#b08d57]"
            >
              <option value="">All sizes</option>
              {SIZE_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
            {occasion && (
              <button
                type="button"
                onClick={() => setParam('occasion', '')}
                className="inline-flex items-center gap-2 rounded-full border border-[#1c1c1a]/25 px-3 py-1.5 text-xs text-[#1c1c1a] transition-colors hover:border-[#b08d57]"
              >
                {occasion} <X size={12} />
              </button>
            )}
          </div>
        </div>

        {loading && (
          <div className="flex justify-center py-24"><Loader2 size={22} className="animate-spin text-[#8a6d3b]" /></div>
        )}

        {!loading && loadError && (
          <p className="py-24 text-center text-sm text-[#8a3b2e]" role="status">{loadError}</p>
        )}

        {!loading && !loadError && listings.length === 0 && (
          <div className="flex flex-col items-center gap-5 py-24 text-center">
            <p className="font-serif text-2xl text-[#1c1c1a]">
              {hasFilters ? 'No pieces match these filters.' : 'No approved pieces are live in this closet yet.'}
            </p>
            <p className="max-w-[420px] text-sm leading-6 text-[#77726a]">
              {hasFilters
                ? 'Try clearing a filter or searching for a different brand or occasion.'
                : 'Pieces appear here once they have been reviewed and approved by ACHLÉ.'}
            </p>
            {hasFilters && (
              <button type="button" onClick={() => setSearchParams({}, { replace: true })} className="text-xs font-medium uppercase tracking-[0.16em] text-[#1c1c1a] underline underline-offset-8 hover:text-[#b08d57]">
                Clear filters
              </button>
            )}
          </div>
        )}

        {!loading && !loadError && listings.length > 0 && (
          <div className="grid gap-x-6 gap-y-12 pt-12 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <article key={listing.id} className="group">
                <div className="relative aspect-[3/4] overflow-hidden bg-[#e4dfd3]">
                  <img src={listing.image_url} alt={listing.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                  <span className="absolute left-4 top-4 bg-[#f5f3ee]/95 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#1c1c1a]">{CLOSET_LABELS[listing.closet]}</span>
                </div>
                <div className="mt-4 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#77726a]">{listing.brand || listing.category}</p>
                    <h3 className="mt-1 font-serif text-xl text-[#1c1c1a]">{listing.title}</h3>
                    <p className="mt-1 text-xs text-[#77726a]">Size {listing.size}{listing.location_city ? ` · ${listing.location_city}` : ''}</p>
                  </div>
                  <p className="whitespace-nowrap text-right text-sm text-[#1c1c1a]">
                    {formatRupees(Number(listing.daily_price))}
                    <span className="block text-xs text-[#77726a]">per day</span>
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="bg-[#1c1c1a] px-5 py-20 text-[#f5f3ee] md:px-10">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#e6c98f]">Have pieces to share?</p>
            <h2 className="mt-4 max-w-[560px] font-serif text-4xl leading-tight md:text-5xl">Let your wardrobe earn.</h2>
          </div>
          <Link to={PUBLIC_ROUTES.listWardrobe} className="inline-flex items-center gap-2 border border-[#f5f3ee]/50 px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] transition-colors hover:bg-[#f5f3ee] hover:text-[#1c1c1a]">
            List your wardrobe <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  );
}
