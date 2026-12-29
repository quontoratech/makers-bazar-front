import { CatalogSearchInput } from '@/features/search/catalog-search-input';
import { ArrowRight, Camera, CookingPot, Flower2, House, Laptop, LayoutGrid, Megaphone, PartyPopper, Search, Wrench } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { FeaturedServiceProviders } from '@/features/services/components/featured-service-providers';
import { ServiceDataNotice } from '@/features/services/components/service-data-notice';
import { ServiceHowItWorks } from '@/features/services/components/service-how-it-works';
import { getFeaturedServiceProviders } from '@/features/services/service-providers.server';
import { StorefrontShell } from '@/components/storefront/storefront-shell';
import { getStorefrontCategories } from '@/features/storefront-categories/storefront-categories.server';

export const metadata: Metadata = {
    title: 'Creative services | The Makers Bazar',
    description: 'Find and book homegrown creative services for your events, brand, home and everyday needs.',
};

const icons = { CookingPot, Camera, PartyPopper, Flower2, Megaphone, Laptop, House, Wrench };
const tones = [
    'bg-[#f2e3eb] text-[#662c4d]', 'bg-[#f5e7ee] text-[#66304e]',
    'bg-[#fae7dd] text-[#704333]', 'bg-[#ecebdd] text-[#5c633b]',
    'bg-[#fbedd9] text-[#87542f]', 'bg-[#f8e5e4] text-[#853d52]',
    'bg-[#ecebdc] text-[#566331]', 'bg-[#f2e6ed] text-[#65284e]',
];
type SearchParams = Record<string, string | string[] | undefined>;

function categoryLabel(name: string) {
    return name.includes(' & ') ? name.replace(' & ', '\n& ') : name.replace(' ', '\n');
}

export default async function ServicesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
    const params = await searchParams;
    const legacyParams = new URLSearchParams();
    for (const [key, rawValue] of Object.entries(params)) {
        if (key === 'type' || key === 'page') continue;
        for (const value of Array.isArray(rawValue) ? rawValue : rawValue ? [rawValue] : []) {
            if (value) legacyParams.append(key, value);
        }
    }
    if (legacyParams.size) {
        legacyParams.set('type', 'service');
        redirect(`/shop?${legacyParams.toString()}#products`);
    }
    const [categoryResult, providerResult] = await Promise.allSettled([getStorefrontCategories('services'), getFeaturedServiceProviders()]);
    const categories = categoryResult.status === 'fulfilled' ? categoryResult.value : [];
    const providers = providerResult.status === 'fulfilled' ? providerResult.value : [];
    if (categoryResult.status === 'rejected') console.error('[Services] Unable to load categories', categoryResult.reason);
    if (providerResult.status === 'rejected') console.error('[Services] Unable to load featured providers', providerResult.reason);

    return <StorefrontShell>
        <div className="bg-[#fcf7f3]">
            <section aria-labelledby="services-hero-title" className="mx-auto grid w-full max-w-[1440px] items-center gap-7 px-6 pb-6 pt-9 md:px-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-2 lg:py-10">
                <div className="relative z-10 max-w-[560px]">
                    <p className="flex items-center gap-3 text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-[#8a3c63]">The services marketplace <span aria-hidden="true" className="h-px w-12 bg-[#aa708a]" /></p>
                    <h1 id="services-hero-title" className="mt-5 font-display text-[3.15rem] font-semibold leading-[0.98] tracking-[-0.025em] text-[#571d40] sm:text-[4rem] lg:text-[4.65rem]">
                        <span className="block">Find &amp; Book</span>
                        <span className="block"><span className="relative inline-block">Creative<span aria-hidden="true" className="absolute -bottom-1 left-2 right-2 h-1 -rotate-1 rounded-full bg-[#e7b341]" /></span> Services</span>
                    </h1>
                    <p className="mt-6 max-w-[450px] text-base leading-relaxed text-[#39313b] md:text-[1.08rem]">Trusted, homegrown professionals for<br className="hidden sm:block" /> your events, brand, home and everyday needs.</p>
                    <form role="search" aria-label="Search creative services" action="/shop" className="mt-6 flex h-14 w-full max-w-[530px] items-center rounded-full border border-[#f0e1e4] bg-white p-1.5 pl-4 shadow-[0_5px_16px_rgba(89,44,59,0.12)] focus-within:ring-2 focus-within:ring-[#b47a98]/40">
                        <Search aria-hidden="true" className="size-5 shrink-0 text-[#6b3153]" />
                        <label htmlFor="services-search" className="sr-only">Search services</label>
                        <CatalogSearchInput id="services-search" name="q" placeholder="Search for services (e.g. catering, photography)" className="min-w-0 flex-1 bg-transparent px-3 text-sm text-[#39313b] outline-none placeholder:text-[#71656c]" />
                        <input type="hidden" name="type" value="service" />
                        <button type="submit" aria-label="Search services" className="grid size-11 shrink-0 place-items-center rounded-full bg-[#723356] text-white transition hover:bg-[#571d40] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#723356]"><ArrowRight aria-hidden="true" className="size-5" /></button>
                    </form>
                </div>
                <div className="relative mx-auto aspect-[1.85] w-full max-w-[760px] lg:aspect-[1.7]">
                    <Image src="/services/services-hero.webp" alt="Photography, catering, event styling and creative design services" fill priority sizes="(max-width: 1023px) 100vw, 760px" className="object-contain" />
                </div>
            </section>

            {categoryResult.status === 'rejected' || providerResult.status === 'rejected' ? <ServiceDataNotice categoriesUnavailable={categoryResult.status === 'rejected'} providersUnavailable={providerResult.status === 'rejected'} /> : null}
            <section aria-labelledby="services-categories-title" className="mx-auto w-full max-w-[1440px] px-6 pb-10 pt-3 md:px-12 md:pb-12 lg:pt-0">
                <h2 id="services-categories-title" className="sr-only">Explore service categories</h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8" aria-label="Service categories">
                    {categories.map((category, index) => {
                        const Icon = icons[category.icon as keyof typeof icons] ?? Wrench;
                        return <Link key={category.categoryId} href={`/shop?category=${encodeURIComponent(category.code)}#products`} className={`group flex min-h-32 flex-col items-center justify-center gap-3 rounded-[1.4rem] px-2 py-5 text-center transition hover:-translate-y-1 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#723356] ${tones[index % tones.length]}`}>
                            <Icon aria-hidden="true" className="size-9 stroke-[1.5] transition group-hover:scale-105 md:size-10" />
                            <span className="whitespace-pre-line text-sm font-semibold leading-5 text-[#302b2b]">{categoryLabel(category.name)}</span>
                        </Link>;
                    })}
                    <Link href="/shop?type=service#products" className="group flex min-h-32 flex-col items-center justify-center gap-3 rounded-[1.4rem] bg-[#f2e6ed] px-2 py-5 text-center text-[#65284e] transition hover:-translate-y-1 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#723356]">
                        <LayoutGrid aria-hidden="true" className="size-9 stroke-[1.5] transition group-hover:scale-105 md:size-10" /><span className="whitespace-pre-line text-sm font-semibold leading-5 text-[#302b2b]">More{'\n'}Services</span>
                    </Link>
                </div>
            </section>
            <FeaturedServiceProviders providers={providers} />
            <ServiceHowItWorks />
        </div>
    </StorefrontShell>;
}
