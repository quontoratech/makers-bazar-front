import Link from 'next/link';
import { StorefrontShell } from '@/components/storefront/storefront-shell';
import { getOrganicCatalog } from '@/features/organic/organic-catalog.server';
import { OrganicBrandCard } from '@/features/organic/components/organic-cards';

export const metadata = { title: 'Organic brands | The Makers Bazar' };

export default async function OrganicCollectionPage() {
    const catalog = await getOrganicCatalog();
    return <StorefrontShell><section className="min-h-[55vh] bg-[#fcf9f4] py-10 md:py-14"><div className="mx-auto w-full max-w-[1350px] px-6 md:px-12"><Link href="/organic" className="text-sm font-semibold text-[#735233] hover:underline">← Back to Organic</Link><h1 className="mt-5 font-display text-5xl text-[#362d1d] md:text-6xl">Organic brands</h1><p className="mt-3 text-base text-[#786b5b]">Explore what's available from organic makers in your delivery area.</p><div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{catalog.brands.map(brand => <OrganicBrandCard key={brand.vendor.id} brand={brand} />)}</div>{!catalog.brands.length ? <p className="mt-8 text-sm text-[#786b5b]">No brands are currently available in this delivery area.</p> : null}</div></section></StorefrontShell>;
}
