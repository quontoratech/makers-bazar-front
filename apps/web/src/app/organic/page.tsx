import { CatalogSearchInput } from '@/features/search/catalog-search-input';
import { ChevronRight, Leaf, Search } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';

import { StorefrontShell } from '@/components/storefront/storefront-shell';
import { OrganicShowcases } from '@/features/organic/components/organic-showcases';
import { getOrganicCatalog } from '@/features/organic/organic-catalog.server';
import { OrganicCategories } from '@/features/organic/components/organic-categories';
import { getStorefrontCategories } from '@/features/storefront-categories/storefront-categories.server';
import { LocationSelector } from '@/features/location/components/location-selector';

export const metadata: Metadata = {
    title: 'Organic finds | The Makers Bazar',
    description: 'Discover organic finds, locally sourced produce and thoughtfully made everyday essentials.',
};

export default async function OrganicPage() {
    const categories = await getStorefrontCategories('organic');
    const catalog = await getOrganicCatalog(categories);
    return <StorefrontShell>
        <section aria-labelledby="organic-hero-title" className="relative isolate w-full overflow-hidden bg-[#f4ede2]">
            <Image
                src="/organic/organic-hero.webp"
                alt="A wicker basket filled with fresh carrots, leafy greens, tomatoes and bell peppers on a linen-covered table"
                fill
                priority
                sizes="(max-width: 767px) 1950px, (max-width: 1619px) 1620px, 100vw"
                className="object-cover object-[66%_center] md:object-center"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(248,243,235,0.98)_0%,rgba(248,243,235,0.93)_48%,rgba(248,243,235,0.12)_78%,transparent_100%)] xl:bg-[linear-gradient(90deg,#f8f3eb_0%,rgba(248,243,235,0.95)_31%,rgba(248,243,235,0.2)_53%,transparent_66%)]" />
            <div className="relative z-10 mx-auto min-h-[650px] w-full max-w-[1350px] px-6 pb-10 pt-6 md:min-h-[540px] md:px-12 md:pb-12">
                <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-medium text-[#7a6348]">
                    <Link href="/" className="transition hover:text-primary hover:underline">Home</Link>
                    <ChevronRight aria-hidden="true" className="size-3" />
                    <span aria-current="page">Organic</span>
                </nav>
                <div className="mt-7 max-w-[600px] md:mt-8">
                    <p className="flex items-center gap-3 text-[0.6875rem] font-medium uppercase tracking-[0.22em] text-[#59412d]">The organic edit <span aria-hidden="true" className="h-px w-10 bg-[#b8baa3]" /></p>
                    <h1 id="organic-hero-title" className="mt-4 font-display text-[3.15rem] font-semibold leading-[0.98] tracking-[-0.02em] text-[#362d1d] sm:text-[4rem] lg:text-[4.65rem]">
                        <span className="block">Goodness,</span>
                        <span className="block">grown naturally.</span>
                    </h1>
                    <p className="mt-4 max-w-[470px] text-base leading-relaxed text-[#423e30] md:text-[1.08rem]">Discover organic finds, locally sourced produce and thoughtfully made everyday essentials.</p>
                    <form role="search" aria-label="Search organic products" action="/shop" className="mt-5 flex h-12 w-full max-w-[530px] items-center rounded-full border border-[#e4ddd0] bg-canvas/95 p-1 pl-4 shadow-[0_5px_16px_rgba(76,59,32,0.14)] sm:h-14">
                        <Search aria-hidden="true" className="size-5 shrink-0 text-[#61543e]" />
                        <label htmlFor="organic-search" className="sr-only">Search organic products, brands or categories</label>
                        <CatalogSearchInput id="organic-search" name="q" placeholder="Search organic products, brands or categories" className="min-w-0 flex-1 bg-transparent px-3 text-sm text-[#362d1d] outline-none placeholder:text-[#7a7266]" />
                        <input type="hidden" name="category" value="food-and-beverages/organic-food" />
                        <button type="submit" className="h-10 shrink-0 rounded-full bg-[#5c6e2d] px-5 text-sm font-semibold text-white transition hover:bg-[#465522] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5c6e2d] sm:h-11 sm:px-7">Search</button>
                    </form>
                    <div className="mt-3"><LocationSelector variant="organic-hero" /></div>
                </div>
            </div>
            <div aria-label="Organic, local, seasonal and homegrown" className="pointer-events-none absolute right-6 top-7 z-10 hidden md:right-[6%] md:top-16 md:block lg:right-[8%]">
                <span aria-hidden="true" className="absolute -top-24 left-1/2 h-28 w-px -rotate-6 bg-[#89673f] shadow-[3px_0_0_#b28c5b]" />
                <div className="relative flex size-36 rotate-6 flex-col items-center justify-center rounded-full bg-[#e4c69a] px-4 py-5 text-center text-sm font-medium leading-[1.2] text-[#493925] shadow-[0_5px_12px_rgba(66,47,24,0.15)] lg:size-40">
                    <span aria-hidden="true" className="absolute top-3 size-2 rounded-full bg-[#8e6d42] shadow-inner" />
                    <span>Organic<br />• Local<br />• Seasonal<br />• Homegrown</span>
                    <Leaf aria-hidden="true" className="mt-2 size-7 -rotate-12 fill-[#6c7e36]/25 stroke-[1.5] text-[#6c7e36]" />
                </div>
            </div>
        </section>
        <OrganicCategories categories={categories} />
        <OrganicShowcases catalog={catalog} />
    </StorefrontShell>;
}
