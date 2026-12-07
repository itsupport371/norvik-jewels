import SiteHeader from '@/components/site-header';
import SiteFooter from '@/components/site-footer';
import WishlistContent from '@/components/wishlist-content';
import { getAllProductsServer } from '@/lib/products-server';
import { getLiveGoldRate24kPer10g } from '@/lib/gold-rate';

export const dynamic = 'force-dynamic';

export default async function WishlistPage() {
  const products = await getAllProductsServer();
  const goldRate24kPer10g = await getLiveGoldRate24kPer10g();
  return (
    <>
      <SiteHeader />
      <WishlistContent products={products} goldRate={goldRate24kPer10g} />
      <SiteFooter />
    </>
  );
}
