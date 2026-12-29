import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { getOrganicCatalog } from '../organic-catalog.server';
import { OrganicBrandCard, OrganicProductCard } from './organic-cards';

export function OrganicShowcases({ catalog }: { catalog: Awaited<ReturnType<typeof getOrganicCatalog>> }) {
    return <div className="bg-[#fcf9f4] pb-10 md:pb-14">
        <section id="featured-organic-brands" aria-labelledby="organic-brands-title" className="mx-auto w-full max-w-[1350px] px-6 py-5 md:px-12 md:py-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 id="organic-brands-title" className="font-display text-[2rem] font-semibold leading-tight tracking-[-0.025em] text-[#362d1d] md:text-[2.5rem]">Featured Organic Brands</h2><Link href="/organic/brands" className="inline-flex items-center gap-2 text-sm font-semibold text-[#735233] hover:underline">View all brands <ArrowRight aria-hidden="true" className="size-4" /></Link></div>
            {catalog.brands.length ? <div className="grid auto-cols-[85%] grid-flow-col gap-4 overflow-x-auto pb-3 snap-x snap-mandatory sm:auto-cols-auto sm:grid-flow-row sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4" aria-label="Featured organic brands">{catalog.brands.slice(0,4).map(brand => <OrganicBrandCard key={brand.vendor.id} brand={brand} />)}</div> : <p className="rounded-2xl bg-[#f0ede4] p-6 text-sm text-[#786b5b]">Organic shops will appear here when available in your delivery area.</p>}
        </section>
        <section id="fresh-organic-picks" aria-labelledby="organic-picks-title" className="mx-auto w-full max-w-[1350px] px-6 py-5 md:px-12 md:py-6">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><h2 id="organic-picks-title" className="font-display text-[2rem] font-semibold leading-tight tracking-[-0.025em] text-[#362d1d] md:text-[2.5rem]">Fresh Picks for You</h2><p className="mt-2 text-sm leading-6 text-[#524936] md:text-base">A curated selection of organic favourites from our community of makers.</p></div><Link href="/organic/products" className="inline-flex items-center gap-2 text-sm font-semibold text-[#735233] hover:underline">View all organic products <ArrowRight aria-hidden="true" className="size-4" /></Link></div>
            {catalog.products.length ? <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4" aria-label="Fresh organic picks">{catalog.products.slice(0,4).map(product => <OrganicProductCard key={product.id} product={product} />)}</div> : <p className="rounded-2xl bg-[#f0ede4] p-6 text-sm text-[#786b5b]">No organic products are currently available for this delivery area.</p>}
        </section>
    </div>;
}
