import { CalendarDays, MapPin, Ticket } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { WishlistButton } from '@/features/wishlist/components/wishlist-button';
import type { CatalogProduct } from '@/features/vendor-catalog/types';
import { resolveCatalogAssetUrl } from '@/lib/catalog-asset-url';
import { upcomingCommunityEvents } from '../event-discovery';

const eventDate = new Intl.DateTimeFormat('en-PK', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Karachi',
});
const price = new Intl.NumberFormat('en-PK', { maximumFractionDigits: 2 });

export function CommunityEvents({ products }: { products: CatalogProduct[] }) {
    const events = upcomingCommunityEvents(products).slice(0, 4);

    return (
        <section id="community-events" aria-labelledby="community-events-title" className="mx-auto w-full max-w-[1440px] px-6 pb-12 md:px-12 md:pb-16">
            <div className="grid gap-6 border-t border-[#edddd7] pt-8 lg:grid-cols-[238px_minmax(0,1fr)] lg:gap-7">
                <div>
                    <div className="relative max-w-60">
                        <h2 id="community-events-title" className="font-display text-[2.5rem] font-semibold leading-[1.03] tracking-[-0.025em] text-[#571d40]">
                            From our<br className="hidden lg:block" /> Community
                        </h2>
                        <svg aria-hidden="true" viewBox="0 0 48 54" className="absolute -right-1 -top-3 hidden h-12 w-11 fill-none stroke-[#934d6b] stroke-[3] lg:block">
                            <path d="m10 21 5-17M24 30l15-12M30 43l15-1" strokeLinecap="round" />
                        </svg>
                    </div>
                    <p className="mt-4 max-w-[238px] text-base leading-6 text-[#3f333b]">
                        Discover unique events and workshops by independent creators, brands and studios.
                    </p>
                </div>

                {events.length ? (
                    <div className="grid min-w-0 grid-cols-1 items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {events.map(({ product, startsAt }) => {
                            const attributes = product.metadata.attributes ?? {};
                            const venue = [attributes.venue_name, attributes.city || product.location]
                                .filter(value => typeof value === 'string' && value.trim()).join(', ');
                            const image = product.featuredAsset?.preview ? resolveCatalogAssetUrl(product.featuredAsset.preview) : null;
                            const href = `/products/${encodeURIComponent(product.slug)}`;

                            return (
                                <article key={product.id} className="group relative flex min-w-0 flex-col overflow-hidden rounded-[1.15rem] border border-[#eedfd8] bg-[#fffaf7] shadow-[0_3px_9px_rgba(89,44,59,0.06)] transition-shadow hover:shadow-[0_8px_20px_rgba(89,44,59,0.12)]">
                                    <Link href={href} aria-label={`View ${product.name}`} className="relative block aspect-[2.35] overflow-hidden bg-[#f2e5df]">
                                        {image ? <Image src={image} alt={product.name} fill unoptimized={/^https?:/.test(image)} sizes="(max-width:639px) 100vw, (max-width:1279px) 40vw, 20vw" className="object-cover transition-transform duration-300 group-hover:scale-105" /> : <CalendarDays aria-hidden="true" className="absolute inset-0 m-auto size-9 text-[#aa758f]" />}
                                    </Link>
                                    <div className="absolute right-2 top-2">
                                        <WishlistButton item={{ itemType: 'WORKSHOP', referenceId: product.id, name: product.name }} className="size-8 text-[#793653]" />
                                    </div>
                                    <div className="flex flex-1 flex-col px-4 pb-4 pt-3">
                                        <h3 className="font-display text-[1.3rem] font-semibold leading-[1.08] text-[#35232d]">
                                            <Link href={href} className="hover:text-[#793653]">{product.name}</Link>
                                        </h3>
                                        <div className="mb-3 mt-3 space-y-1.5 text-xs leading-[1.4] text-[#493540]">
                                            <p className="flex items-start gap-2"><CalendarDays aria-hidden="true" className="mt-px size-4 shrink-0 text-[#874763]" /><time dateTime={startsAt.toISOString()}>{eventDate.format(startsAt)}</time></p>
                                            <p className="flex items-start gap-2"><MapPin aria-hidden="true" className="mt-px size-4 shrink-0 text-[#874763]" /><span>{venue || 'See event details for venue'}</span></p>
                                            <p className="flex items-start gap-2"><Ticket aria-hidden="true" className="mt-px size-4 shrink-0 text-[#874763]" /><span>{product.minPrice === 0 ? 'Free registration' : `From PKR ${price.format(product.minPrice / 100)}`}</span></p>
                                        </div>
                                        <Link href={href} aria-label={`Register for ${product.name}`} className="mt-auto inline-flex min-h-9 min-w-28 items-center justify-center self-end rounded-full border border-[#ad7892] px-5 py-1.5 text-xs font-semibold text-[#793653] transition-colors hover:bg-[#793653] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#793653]">
                                            Register
                                        </Link>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                ) : (
                    <div className="flex min-h-56 flex-col items-center justify-center rounded-[1.15rem] border border-[#eedfd8] bg-[#fffaf7] p-6 text-center">
                        <CalendarDays aria-hidden="true" className="size-8 text-[#aa758f]" />
                        <p className="mt-3 text-sm font-semibold text-[#793653]">Community events are coming soon</p>
                        <p className="mt-2 max-w-md text-sm leading-6 text-[#786570]">Published events and workshops from our community will appear here when registration opens.</p>
                    </div>
                )}
            </div>
        </section>
    );
}
