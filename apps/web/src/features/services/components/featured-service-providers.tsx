import { ArrowRight, Camera, CookingPot, Flower2, House, Laptop, Megaphone, PartyPopper, Star, Wrench } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { WishlistButton } from '@/features/wishlist/components/wishlist-button';
import { ServiceProviderCard } from '../types';

const icons = { Camera, CookingPot, Flower2, House, Laptop, Megaphone, PartyPopper, Wrench };

export function FeaturedServiceProviders({ providers }: { providers: ServiceProviderCard[] }) {
    if (!providers.length) return null;
    return <section id="featured-service-providers" aria-labelledby="featured-service-providers-title" className="mx-auto w-full max-w-[1440px] px-6 pb-12 pt-2 md:px-12 md:pb-14">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 id="featured-service-providers-title" className="font-display text-[2rem] font-semibold leading-tight tracking-[-0.025em] text-[#571d40] md:text-[2.5rem]">Featured Service Providers</h2>
            <Link href="/shop?type=service#products" className="inline-flex items-center gap-2 text-sm font-semibold text-[#723356] hover:underline">View All Services <ArrowRight aria-hidden="true" className="size-4" /></Link>
        </div>
        <div aria-label="Featured service providers" className="grid auto-cols-[85%] grid-flow-col gap-4 overflow-x-auto pb-3 snap-x snap-mandatory sm:auto-cols-auto sm:grid-flow-row sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4">
            {providers.map(provider => {
                const Icon = icons[provider.icon as keyof typeof icons] ?? Wrench;
                const href = `/vendors/${provider.slug}`;
                return <article key={provider.vendorId} className="group relative min-w-0 snap-start overflow-hidden rounded-[1.25rem] border border-[#f1e6e0] bg-[#faede7] shadow-[0_3px_10px_rgba(82,38,59,0.05)] transition hover:shadow-[0_8px_22px_rgba(82,38,59,0.12)]">
                    <Link href={href} tabIndex={-1} aria-hidden="true" className="relative block aspect-[1.75] overflow-hidden bg-[#eee2df]">
                        {provider.imageUrl ? <Image src={provider.imageUrl} alt="" fill unoptimized={/^https?:/.test(provider.imageUrl)} sizes="(max-width: 640px) 85vw, (max-width: 1024px) 48vw, 24vw" className="object-cover transition duration-300 group-hover:scale-105" /> : <div className="grid size-full place-items-center text-[#b4869b]"><Icon className="size-16 stroke-1" /></div>}
                    </Link>
                    <div className="absolute right-3 top-3 z-10"><WishlistButton item={{ itemType: 'VENDOR', referenceId: provider.vendorId, name: provider.shopName }} className="size-9 bg-white/85 text-[#63304e] shadow-none [&_svg]:size-5" /></div>
                    <div className="relative -mt-3 rounded-t-[45%_18px] bg-gradient-to-b from-[#fcf2ed] to-[#faede7] px-4 pb-4 pt-4">
                        <div className="flex min-h-[64px] items-start gap-3">
                            <span className="relative -mt-7 grid size-16 shrink-0 place-items-center overflow-hidden rounded-full border-4 border-[#fcf2ed] bg-[#fffaf6] text-[#87516b] shadow-sm">
                                {provider.logoUrl ? <Image src={provider.logoUrl} alt="" fill unoptimized className="object-cover" /> : <Icon aria-hidden="true" className="size-8 stroke-[1.5]" />}
                            </span>
                            <div className="min-w-0 pt-0.5"><h3 style={{ fontFamily: '"DM Sans", Arial, sans-serif', fontWeight: 700 }} className="text-sm leading-5 text-[#29272b] sm:text-base"><Link href={href} className="after:absolute after:inset-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#723356]">{provider.shopName}</Link></h3><p className="mt-1 line-clamp-2 text-xs leading-5 text-[#44363c]">{provider.subtitle}</p></div>
                        </div>
                        <div className="mt-1 flex items-center justify-between gap-3"><p className="flex items-center gap-1.5 text-sm font-semibold text-[#343039]"><Star aria-hidden="true" className={`size-5 ${provider.ratingCount ? 'fill-[#f2a52d] text-[#f2a52d]' : 'text-[#ad8c9b]'}`} />{provider.ratingCount ? `${provider.ratingAverage.toFixed(1)} (${provider.ratingCount})` : 'New provider'}</p><span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-[#fffbf8] text-[#854765]"><ArrowRight className="size-5" /></span></div>
                    </div>
                </article>;
            })}
        </div>
    </section>;
}
