import { CatalogSearchInput } from '@/features/search/catalog-search-input';
import { alternativeCatalogProducts } from '@/features/search/catalog-search';
import { CalendarDays, Search } from 'lucide-react';
import Link from 'next/link';
import { StorefrontShell } from '@/components/storefront/storefront-shell';
import { ProductCard } from '@/components/storefront/product-card';
import { catalogProductSummary, getMarketplaceProducts } from '@/features/catalog/services/marketplace-products.service';
import { upcomingEvents } from '@/features/events/event-discovery';

export const metadata = { title: 'Find events & workshops | The Makers Bazar' };

export default async function EventsSearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
    const params = await searchParams;
    const query = (Array.isArray(params.q) ? params.q[0] : params.q)?.trim() || '';
    const products = await getMarketplaceProducts({ term: query });
    const events = upcomingEvents(products);
    const alternatives = events.length || !query ? [] : alternativeCatalogProducts(upcomingEvents(await getMarketplaceProducts()).map(item => item.product), query).products;
    return <StorefrontShell><section className="min-h-[60vh] bg-[#fcf5ef] py-10 md:py-14"><div className="mx-auto w-full max-w-[1350px] px-6 md:px-12">
        <Link href="/events" className="text-sm font-semibold text-[#793653] hover:underline">← Back to TMB Events</Link><h1 className="mt-5 text-4xl text-[#571d40] md:text-5xl">{query ? `Results for “${query}”` : 'Upcoming events & workshops'}</h1><p className="mt-3 text-sm text-[#786570]">Find your next gathering from available events and workshops in your area.</p>
        <form role="search" action="/events/search" className="mt-6 flex max-w-xl gap-2"><label htmlFor="events-results-search" className="sr-only">Search events and workshops</label><CatalogSearchInput id="events-results-search" productTypes={['EVENT', 'WORKSHOP']} name="q" defaultValue={query} placeholder="Search events, workshops or topics" className="h-12 min-w-0 flex-1 rounded-full border border-[#e8d3dc] bg-white px-5 text-sm outline-none focus:border-[#793653]" /><button type="submit" aria-label="Search events and workshops" className="grid size-12 place-items-center rounded-full bg-[#793653] text-white"><Search className="size-5" /></button></form>
        {events.length ? <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">{events.map(({ product }) => <ProductCard key={product.id} product={catalogProductSummary(product)} showQuickAdd={false} />)}</div> : <div className="mt-8 rounded-2xl border border-[#ead9df] bg-white/70 px-6 py-12 text-center"><CalendarDays aria-hidden="true" className="mx-auto size-9 text-[#a86b87]" /><h2 className="mt-4 text-2xl text-[#571d40]">{query ? 'No matching upcoming events' : 'New gatherings are on the way'}</h2><p className="mt-3 text-sm text-[#786570]">{query ? 'Try a different topic or browse the available categories.' : 'Upcoming events and workshops will appear here when published.'}</p><Link href={query ? '/events/search' : '/events'} className="mt-5 inline-block text-sm font-semibold text-[#793653] underline">{query ? 'Clear search' : 'Explore categories'}</Link></div>}
        {alternatives.length ? <section aria-labelledby="alternative-events-title" className="mt-9"><h2 id="alternative-events-title" className="text-3xl text-[#571d40]">More gatherings to explore</h2><p className="mt-2 text-sm text-[#786570]">Discover other available events and workshops in your area.</p><div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">{alternatives.map(product => <ProductCard key={product.id} product={catalogProductSummary(product)} showQuickAdd={false} />)}</div></section> : null}
    </div></section></StorefrontShell>;
}
