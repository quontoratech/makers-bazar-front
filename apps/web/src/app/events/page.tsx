import { CatalogSearchInput } from '@/features/search/catalog-search-input';
import { ArrowRight, BriefcaseBusiness, CalendarDays, ConciergeBell, Flower2, MapPin, Paintbrush, Scissors, Search, Ticket, UsersRound } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { StorefrontShell } from '@/components/storefront/storefront-shell';
import { getMarketplaceProducts } from '@/features/catalog/services/marketplace-products.service';
import { UpcomingEvents } from '@/features/events/components/upcoming-events';
import { CommunityEvents } from '@/features/events/components/community-events';
import { upcomingEvents } from '@/features/events/event-discovery';
import { getStorefrontCategories } from '@/features/storefront-categories/storefront-categories.server';
import { resolveCatalogAssetUrl } from '@/lib/catalog-asset-url';

export const metadata = {
    title: 'Events & Workshops | The Makers Bazar',
    description: 'Discover curated events, creative workshops and meaningful gatherings in your city.',
};
type SearchParams = Record<string, string | string[] | undefined>;
const icons = { Paintbrush, UsersRound, Flower2, BriefcaseBusiness, Scissors, ConciergeBell };
const tones = ['bg-[#fae9dc] text-[#b46748]', 'bg-[#f3e1e5] text-[#8c3f5c]', 'bg-[#f1eadd] text-[#967061]', 'bg-[#f6e5e2] text-[#934766]', 'bg-[#f6e1e2] text-[#93405b]', 'bg-[#fae8d9] text-[#b46748]'];

export default async function EventsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
    const params = await searchParams;
    const legacy = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (key === 'type' || key === 'page') continue;
        for (const item of Array.isArray(value) ? value : value ? [value] : []) if (item) legacy.append(key, item);
    }
    if (legacy.size) { legacy.set('type', 'event'); redirect(`/shop?${legacy.toString()}#products`); }
    const [categories, products] = await Promise.all([getStorefrontCategories('events'), getMarketplaceProducts()]);
    const featured = upcomingEvents(products).find(entry => entry.product.productType === 'EVENT');
    const product = featured?.product;
    const attributes = product?.metadata.attributes ?? {};
    const venue = [attributes.venue_name, attributes.city || product?.location].filter(value => typeof value === 'string' && value.trim()).join(', ');
    const image = product?.featuredAsset?.preview ? resolveCatalogAssetUrl(product.featuredAsset.preview) : '/events/lakeside-picnic.webp';
    const date = featured ? new Intl.DateTimeFormat('en-PK', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Karachi' }).format(featured.startsAt) : null;
    return <StorefrontShell><div className="bg-canvas">
        <section aria-labelledby="tmb-events-title" className="mx-auto grid w-full max-w-[1440px] items-center gap-8 px-6 pb-7 pt-10 md:px-12 lg:grid-cols-[0.83fr_1.17fr] lg:gap-7 lg:pb-9 lg:pt-12">
            <div className="max-w-[540px]">
                <p className="flex items-center gap-3 text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-[#8b365b]">Events &amp; workshops marketplace <span aria-hidden="true" className="h-px w-14 shrink-0 bg-[#a76885]" /></p>
                <h1 id="tmb-events-title" className="mt-5 font-display text-[3rem] font-semibold leading-[1.03] tracking-[-0.025em] text-[#571d40] sm:text-[3.8rem] lg:text-[4rem]">Discover something<br className="hidden xl:block" /> worth <em className="relative text-[#ae4968]">showing up for.<svg aria-hidden="true" viewBox="0 0 180 12" className="absolute -bottom-3 right-2 h-3 w-36 fill-none stroke-[#d28a70] stroke-[3] sm:w-44"><path d="M3 9 Q90 -2 177 8" strokeLinecap="round" /></svg></em></h1>
                <p className="mt-8 max-w-[440px] text-base leading-relaxed text-[#39313b] md:text-[1.08rem]">Curated events, creative workshops and meaningful gatherings in your city.</p>
                <form role="search" aria-label="Search events and workshops" action="/events/search" className="mt-7 flex h-14 w-full max-w-[510px] items-center rounded-full border border-[#f0e1e4] bg-canvas p-1.5 pl-5 shadow-[0_5px_16px_rgba(89,44,59,0.12)] focus-within:ring-2 focus-within:ring-[#b47a98]/40">
                    <Search aria-hidden="true" className="size-5 shrink-0 text-[#793653]" /><label htmlFor="tmb-events-search" className="sr-only">Search events, workshops or topics</label><CatalogSearchInput id="tmb-events-search" name="q" placeholder="Search events, workshops or topics" className="min-w-0 flex-1 bg-transparent px-3 text-sm text-[#39313b] outline-none placeholder:text-[#71656c]" productTypes={['EVENT', 'WORKSHOP']} /><button type="submit" aria-label="Search events and workshops" className="grid size-11 shrink-0 place-items-center rounded-full bg-[#793653] text-white transition hover:bg-[#571d40] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#793653]"><ArrowRight aria-hidden="true" className="size-5" /></button>
                </form>
            </div>
            <article aria-label={product ? 'Featured event' : 'Events inspiration'} className="relative grid min-w-0 overflow-hidden rounded-[1.5rem] border border-[#efdfd6] bg-[#faede5] shadow-[0_5px_15px_rgba(103,47,59,0.09)] sm:grid-cols-[1.12fr_0.88fr]">
                <div className="relative min-h-64 sm:min-h-[350px] lg:min-h-[370px]"><Image src={image} alt={product ? product.name : 'A sunlit lakeside picnic with a wicker basket, strawberries, flowers and a sailboat in the distance'} fill priority unoptimized={/^https?:/.test(image)} sizes="(max-width: 639px) 100vw, (max-width: 1023px) 52vw, 32vw" className="object-cover" /><span className="absolute left-4 top-4 rounded-full bg-[#dc9354] px-3 py-1 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-white">{product ? 'Featured event' : 'Gather & discover'}</span></div>
                <div className="relative flex flex-col justify-center px-5 py-6 lg:px-6">
                    <span className="mb-4 self-start rounded-full bg-[#dd9456] px-3 py-1 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-white">{product ? 'Featured event' : 'Your next chapter'}</span>
                    <h2 className="font-display text-[2rem] font-semibold leading-[1.05] tracking-[-0.02em] text-[#571d40] lg:text-[2.3rem]">{product?.name || 'Make time for something memorable.'}</h2>
                    <div className="mt-5 space-y-3 text-xs leading-5 text-[#3d3038] sm:text-[0.8125rem]">
                        <p className="flex items-start gap-2"><CalendarDays aria-hidden="true" className="mt-0.5 size-[1.1rem] shrink-0 text-[#874763]" /><span>{date || 'Discover upcoming gatherings'}</span></p>
                        <p className="flex items-start gap-2"><MapPin aria-hidden="true" className="mt-0.5 size-[1.1rem] shrink-0 text-[#874763]" /><span>{venue || 'Find something special in your city'}</span></p>
                        {product ? <p className="flex items-start gap-2"><Ticket aria-hidden="true" className="mt-0.5 size-[1.1rem] shrink-0 text-[#874763]" /><span>{product.minPrice === 0 ? 'Free entry' : `From PKR ${new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(product.minPrice / 100)}`}</span></p> : <p className="text-[#786570]">New event details will appear here when available.</p>}
                    </div>
                    <Link href={product ? `/products/${product.slug}` : '/events/search'} className="mt-5 inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-[#793653] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#571d40]">{product ? 'Register Now' : 'Explore Events'} <ArrowRight aria-hidden="true" className="size-4" /></Link>
                </div>
            </article>
        </section>
        <nav aria-label="Browse events and workshops" className="mx-auto flex max-w-[1290px] flex-wrap gap-3 px-6 pb-7 md:px-12"><Link href="/events/search" className="inline-flex min-h-11 items-center rounded-full bg-[#793653] px-5 text-sm font-semibold text-white">All Events & Workshops</Link><Link href="/shop?type=event#products" className="inline-flex min-h-11 items-center rounded-full border border-[#d8b6c8] bg-canvas px-5 text-sm font-semibold text-[#793653]">Events & Tickets</Link><Link href="/shop?type=workshop#products" className="inline-flex min-h-11 items-center rounded-full border border-[#d8b6c8] bg-canvas px-5 text-sm font-semibold text-[#793653]">Classes & Workshops</Link></nav>
        <section aria-labelledby="tmb-event-categories-title" className="mx-auto w-full max-w-[1290px] px-6 pb-12 pt-2 md:px-12 md:pb-14">
            <h2 id="tmb-event-categories-title" className="sr-only">Explore events and workshops by category</h2>
            <div aria-label="Event categories" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-5">
                {categories.map((category, index) => { const Icon = icons[category.icon as keyof typeof icons] ?? CalendarDays; return <Link key={category.categoryId} href={`/shop?category=${encodeURIComponent(category.code)}#products`} className={`group flex min-h-32 flex-col items-center justify-center gap-3 rounded-[1.4rem] px-3 py-5 text-center transition hover:-translate-y-1 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#793653] ${tones[index % tones.length]}`}><Icon aria-hidden="true" className="size-10 stroke-[1.5] transition group-hover:scale-105" /><span className="whitespace-pre-line text-sm font-semibold leading-5 text-[#302b2b]">{category.name.includes(' & ') ? category.name.replace(' & ', ' &\n') : category.name.replace(' ', '\n')}</span></Link>; })}
            </div>
        </section>
        <UpcomingEvents products={products} />
        <CommunityEvents products={products} />
    </div></StorefrontShell>;
}
