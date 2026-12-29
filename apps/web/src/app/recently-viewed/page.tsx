import type { Metadata } from 'next';
import { StorefrontShell } from '@/components/storefront/storefront-shell';
import { RecentlyViewedProducts } from '@/features/catalog/components/recently-viewed-products';
import { catalogProductSummary, getMarketplaceProducts } from '@/features/catalog/services/marketplace-products.service';

export const metadata: Metadata = { title: 'Recently viewed products | The Makers Bazar' };
export default async function RecentlyViewedPage() {
    const products = await getMarketplaceProducts();
    return <StorefrontShell><RecentlyViewedProducts products={products.map(catalogProductSummary)} fullPage /></StorefrontShell>;
}
