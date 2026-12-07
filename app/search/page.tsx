import { Suspense } from 'react';
import SiteHeader from '@/components/site-header';
import SiteFooter from '@/components/site-footer';
import SearchContent from '@/components/search-content';
import { getAllProductsServer } from '@/lib/products-server';
import { getLiveGoldRate24kPer10g } from '@/lib/gold-rate';

export const dynamic = 'force-dynamic';

export default async function SearchPage() {
  const products = await getAllProductsServer();
  const goldRate24kPer10g = await getLiveGoldRate24kPer10g();
  return (
    <>
      <SiteHeader />
      <Suspense fallback={null}>
        <SearchContent products={products} goldRate={goldRate24kPer10g} />
      </Suspense>
      <SiteFooter />
    </>
  );
}
