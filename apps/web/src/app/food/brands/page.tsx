import type { Metadata } from 'next';
import Link from 'next/link';

import { StorefrontShell } from '@/components/storefront/storefront-shell';
import { catalogProductSummary, getMarketplaceProducts } from '@/features/catalog/services/marketplace-products.service';
import { FoodBrandCard } from '@/features/food/components/food-cards';
import { foodBrandsFromProducts } from '@/features/food/food-brands';

export const metadata: Metadata = {
    title: 'Local food brands | The Makers Bazar',
    description: 'Explore food brands and makers serving your delivery area.',
};

export default async function FoodBrandsPage() {
    const products = await getMarketplaceProducts({ filter: { productType: 'PERISHABLE' }, sort: 'POPULARITY' });
    const brands = foodBrandsFromProducts(products);

    return <StorefrontShell>
        <main className="min-h-[55vh] bg-[#fffaf5] px-5 py-12 sm:px-8 lg:px-12">
            <div className="mx-auto max-w-[1440px]">
                <Link href="/food" className="text-sm font-semibold text-[#7d4b31] hover:underline">← Back to food</Link>
                <h1 className="mt-5 font-display text-[3rem] font-semibold leading-none text-[#4a281b] sm:text-[4rem]">Local food brands</h1>
                <p className="mt-3 text-sm text-[#55453b] sm:text-base">Explore food brands currently serving your delivery area.</p>
                {brands.length ? <div className="mt-8 flex flex-wrap gap-4">
                    {brands.map(({ name, featured }) => <FoodBrandCard key={name} brand={name} product={catalogProductSummary(featured)} />)}
                </div> : <p className="mt-8 rounded-2xl border border-[#e9d8c8] bg-white p-6 text-sm text-[#68584e]">No food brands are serving this location yet. Choose another delivery area to explore more.</p>}
            </div>
        </main>
    </StorefrontShell>;
}
