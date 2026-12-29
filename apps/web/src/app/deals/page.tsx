import type { Metadata } from 'next';
import Link from 'next/link';
import { ProductCard } from '@/components/storefront/product-card';
import { StorefrontShell } from '@/components/storefront/storefront-shell';
import { catalogDeals } from '@/features/catalog/services/catalog-deals';
import { catalogProductSummary, getMarketplaceProducts } from '@/features/catalog/services/marketplace-products.service';

export const metadata: Metadata = { title: 'All deals | The Makers Bazar', description: 'Current discounts from local makers, with real listing prices.' };
export default async function DealsPage() {
    const deals = catalogDeals(await getMarketplaceProducts({ sort: 'POPULARITY' }));
    return <StorefrontShell><section className="mx-auto max-w-[1350px] px-6 py-10 md:px-12 md:py-14"><p className="eyebrow">Current savings</p><h1 className="mt-3 text-4xl text-primary md:text-6xl">Today’s Big Deals</h1><p className="mt-4 max-w-xl text-muted-foreground">Explore all current discounts available for your delivery location.</p><p className="mt-4 text-sm font-semibold text-primary">{deals.length} deal{deals.length === 1 ? '' : 's'}</p>{deals.length ? <div className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{deals.map(product => <ProductCard key={product.id} product={catalogProductSummary(product)} />)}</div> : <div className="mt-7 rounded-2xl border border-border bg-card p-8"><p>No current deals are available in this area.</p><Link href="/shop" className="mt-4 inline-block font-semibold text-primary underline">Explore all products</Link></div>}</section></StorefrontShell>;
}
