import { Link, Route, Routes } from 'react-router-dom';
import { MarketplacePage } from '@/components/MarketplacePage';
import { HowItWorksPage } from '@/components/HowItWorksPage';
import { ListWardrobePage } from '@/components/ListWardrobePage';
import { CLOSET_PAGES, DISCOVER_CONTENT, PUBLIC_ROUTES } from '@/lib/siteContent';

type Props = {
  onStartListing: () => void;
};

export function PublicRoutes({ onStartListing }: Props) {
  return (
    <Routes>
      <Route path={PUBLIC_ROUTES.discover} element={<MarketplacePage content={DISCOVER_CONTENT} />} />
      <Route path={PUBLIC_ROUTES.designer} element={<MarketplacePage content={CLOSET_PAGES.designer} closet="designer" />} />
      <Route path={PUBLIC_ROUTES.creator} element={<MarketplacePage content={CLOSET_PAGES.creator} closet="creator" />} />
      <Route path={PUBLIC_ROUTES.community} element={<MarketplacePage content={CLOSET_PAGES.community} closet="community" />} />
      <Route path={PUBLIC_ROUTES.boutique} element={<MarketplacePage content={CLOSET_PAGES.boutique} closet="boutique" />} />
      <Route path={PUBLIC_ROUTES.howItWorks} element={<HowItWorksPage />} />
      <Route path={PUBLIC_ROUTES.listWardrobe} element={<ListWardrobePage onStartListing={onStartListing} />} />
      <Route
        path="*"
        element={
          <section className="mx-auto flex max-w-[1440px] flex-col items-start gap-6 px-5 py-32 md:px-10">
            <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#8a6d3b]">Page not found</p>
            <h1 className="font-serif text-5xl text-[#1c1c1a]">This page has moved on.</h1>
            <Link to={PUBLIC_ROUTES.home} className="text-xs font-medium uppercase tracking-[0.16em] text-[#1c1c1a] underline underline-offset-8 hover:text-[#b08d57]">Back to home</Link>
          </section>
        }
      />
    </Routes>
  );
}
