import { CatalogSearchInput } from '@/features/search/catalog-search-input';
import { CalendarDays, Heart, Search, ShieldCheck, Sparkles, Sprout, Store, Truck } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';

import { StorefrontShell } from '@/components/storefront/storefront-shell';
import { catalogProductSummary, getMarketplaceCategoryTree, getMarketplaceProducts, type MarketplaceCategoryMenuNode } from '@/features/catalog/services/marketplace-products.service';
import { LocationSelector } from '@/features/location/components/location-selector';
import { getMarketplaceLocation } from '@/features/location/services/location.server';
import { FoodDiscoverySections } from '@/features/food/components/food-discovery-sections';
import { FoodCarousel } from '@/features/food/components/food-carousel';
import { FoodBrandCard, FoodProductCard } from '@/features/food/components/food-cards';
import { foodBrandsFromProducts } from '@/features/food/food-brands';

export const metadata: Metadata = {
    title: 'Food from local makers | The Makers Bazar',
    description: 'Discover homemade favourites, neighbourhood bakers, comfort meals and homegrown food brands.',
};

const foodEditNotes = [
    { icon: Truck, label: 'Freshly Made' },
    { icon: Sprout, label: 'Homegrown Brands' },
    { icon: Heart, label: 'Small Batches' },
    { icon: Sparkles, label: 'Full of Homemade Goodness' },
] as const;

const categoryCards = [
    { code: 'food-and-beverages/bakery', label: 'Bakery\n& Bakes', image: '/food/categories/bakery.webp' },
    { code: 'food-and-beverages/snacks', label: 'Savoury\n& Snacks', image: '/food/categories/snacks.webp' },
    { code: 'food-and-beverages/homemade-food', label: 'Meals &\nPrepared Food', image: '/food/categories/meals.webp' },
    { code: 'food-and-beverages/bakery/desserts', label: 'Desserts\n& Sweets', image: '/food/categories/desserts.webp' },
    { code: 'food-and-beverages/frozen-food', label: 'Frozen &\nReady-to-Cook', image: '/food/categories/frozen.webp' },
    { code: 'food-and-beverages/pickles-and-preserves', label: 'Pantry &\nHomemade', image: '/food/categories/pantry.webp' },
    { code: 'food-and-beverages/beverages', label: 'Drinks', image: '/food/categories/beverages.webp' },
    { code: 'food-and-beverages/food-gift-baskets', label: 'Food Gifts\n& Gift Boxes', image: '/food/categories/hampers.webp' },
] as const;

const foodPromises = [
    { icon: Store, label: 'Homegrown &\nIndependent Brands' },
    { icon: Sprout, label: 'Freshly Made\nto Order' },
    { icon: Truck, label: 'Local Delivery\nin Your Area' },
    { icon: CalendarDays, label: 'Preorders &\nScheduled Delivery' },
    { icon: ShieldCheck, label: 'Safe &\nQuality Assured' },
] as const;

function flattenCategories(nodes: MarketplaceCategoryMenuNode[]): MarketplaceCategoryMenuNode[] {
    return nodes.flatMap(node => [node, ...flattenCategories(node.children ?? [])]);
}

export default async function FoodPage() {
    const [catalog, categoryTree, location] = await Promise.all([
        getMarketplaceProducts({ filter: { productType: 'PERISHABLE' }, sort: 'POPULARITY' }),
        getMarketplaceCategoryTree(),
        getMarketplaceLocation(),
    ]);
    const foodBrands = foodBrandsFromProducts(catalog);
    const existingCodes = new Set(flattenCategories(categoryTree).map(category => category.code));
    const visibleCategoryCards = categoryCards.filter(card => existingCodes.has(card.code));

    return <StorefrontShell>
        <div className="bg-[#fbf6e9] pb-10 sm:pb-14">
            <section className="relative isolate w-full overflow-hidden bg-[#f2dfcc]" aria-labelledby="food-hero-title">
                <Image
                    src="/food/food-hero.webp"
                    alt="Chocolate cake, croissant, fresh sandwich and pasta made by local food makers"
                    fill
                    priority
                    className="object-cover object-[58%_center] sm:object-center"
                    sizes="100vw"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#fbf0e5]/95 via-[#fbf0e5]/80 to-transparent xl:bg-[linear-gradient(90deg,#fbf0e5_0%,rgba(251,240,229,0.94)_34%,rgba(251,240,229,0.18)_56%,transparent_70%)]" />
                <div className="relative z-10 mx-auto flex min-h-[610px] w-full max-w-[1350px] flex-col justify-between gap-8 px-6 py-9 md:min-h-[570px] md:px-12 md:py-12">
                    <div className="max-w-[590px]">
                        <p className="text-[0.6875rem] font-medium uppercase tracking-[0.22em] text-[#4b2e20]">The food edit <span className="ml-2 inline-block h-px w-10 align-middle bg-[#a76447]" /></p>
                        <h1 id="food-hero-title" className="mt-4 font-display text-[3.15rem] font-semibold leading-[0.98] tracking-[-0.02em] text-[#3f261a] sm:text-[4rem] lg:text-[4.65rem]">
                            <span className="block">Good food. <Heart aria-hidden="true" className="ml-2 inline-block size-9 -rotate-12 fill-transparent stroke-[1.7] text-[#e6905b] sm:size-12" /></span>
                            <span className="block">Made close to home.</span>
                        </h1>
                        <p className="mt-5 max-w-[470px] text-base leading-relaxed text-[#49392f] md:text-[1.08rem]">Discover homemade favourites, neighbourhood bakers, comfort meals and homegrown food brands.</p>
                        <form role="search" action="/shop" className="mt-5 flex h-12 w-full max-w-[470px] items-center rounded-full border border-[#e2cab3] bg-white/95 p-1 pl-4 shadow-[0_8px_22px_rgba(84,46,25,0.14)] sm:h-14">
                            <Search aria-hidden="true" className="size-5 shrink-0 text-[#5d4638]" />
                            <label htmlFor="food-search" className="sr-only">Search food</label>
                            <CatalogSearchInput id="food-search" name="q" placeholder="What are you craving today?" className="min-w-0 flex-1 bg-transparent px-3 text-sm text-[#3f261a] outline-none placeholder:text-[#75655b]" />
                            <input type="hidden" name="type" value="perishable" />
                            <button type="submit" className="h-10 shrink-0 rounded-full bg-[#4a2616] px-5 text-sm font-semibold text-white transition hover:bg-[#673822] sm:h-11 sm:px-7">Search</button>
                        </form>
                        <div className="mt-3"><LocationSelector variant="food-hero" /></div>
                    </div>
                    <div className="flex flex-wrap gap-2" aria-label="The food edit highlights">
                        {foodEditNotes.map(({ icon: Icon, label }) => <span key={label} className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium leading-5 text-[#49362b] shadow-sm backdrop-blur-sm"><Icon aria-hidden="true" className="size-3.5 text-[#a85e3d]" />{label}</span>)}
                    </div>
                </div>
                <div className="absolute right-[6%] top-5 z-10 hidden size-28 rotate-6 items-center justify-center rounded-[44%_56%_48%_52%/53%_47%_55%_45%] bg-[#fbebca] p-4 text-center text-xs font-bold leading-[1.05] text-[#3d291e] shadow-sm sm:flex lg:right-[8%] lg:top-8 lg:size-32">
                    <span>From<br />local<br />kitchens<br />to your<br />doorstep</span>
                </div>
            </section>

            {visibleCategoryCards.length ? <section className="bg-[#fffaf5] py-8 md:py-10" aria-labelledby="food-categories-title">
                <div className="mx-auto w-full max-w-[1350px] px-6 md:px-12">
                    <h2 id="food-categories-title" className="sr-only">Shop food by category</h2>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8 lg:gap-4">
                        {visibleCategoryCards.map(card => <Link key={card.code} href={`/shop?type=perishable&category=${encodeURIComponent(card.code)}#products`} className="group flex min-h-[180px] flex-col items-center overflow-hidden rounded-[1.8rem] bg-[#fbf1e9] text-center text-[#34281f] transition duration-200 hover:-translate-y-1 hover:bg-[#f6e6d8] hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#9b482b]">
                            <Image src={card.image} alt="" width={215} height={190} className="h-[120px] w-full object-cover object-center transition duration-300 group-hover:scale-[1.04]" sizes="(max-width: 640px) 45vw, (max-width: 1024px) 22vw, 12vw" />
                            <span className="flex flex-1 items-center justify-center whitespace-pre-line px-2 pb-3 text-sm font-medium leading-5">{card.label}</span>
                        </Link>)}
                    </div>
                    <div className="mt-8 grid gap-y-5 rounded-[1.8rem] bg-[#fbf1e9] px-5 py-6 sm:grid-cols-2 sm:gap-x-4 lg:grid-cols-5 lg:gap-0 lg:px-7" aria-label="Why shop food from local makers">
                        {foodPromises.map(({ icon: Icon, label }, index) => <div key={label} className={`flex items-center gap-3 text-[#4b3023] lg:justify-center lg:px-4 ${index ? 'lg:border-l lg:border-[#e2cdbb]' : ''}`}>
                            <Icon aria-hidden="true" className="size-9 shrink-0 stroke-[1.7] text-[#875036]" />
                            <span className="whitespace-pre-line text-sm font-medium leading-5">{label}</span>
                        </div>)}
                    </div>
                </div>
            </section> : null}

            <div className="bg-[#fffaf5] pb-8">
                <FoodCarousel id="popular-food-makers" title="Popular Near You" subtitle="Home bakers and kitchens loved by our community." location={location?.city ? `In ${location.city}` : 'Across Pakistan'} actionLabel="View all brands" actionHref="/food/brands">
                    {foodBrands.map(({ name, featured }) => <FoodBrandCard key={name} brand={name} product={catalogProductSummary(featured)} />)}
                    {!foodBrands.length ? <p className="rounded-2xl border border-[#e9d8c8] bg-white p-6 text-sm text-[#68584e]">No food makers are serving this location yet. Choose another delivery location to explore more shops.</p> : null}
                </FoodCarousel>
                <FoodCarousel id="trending-food-picks" title="Trending Food Picks" subtitle="Bestsellers and community favourites, all homegrown." actionLabel="View all food" actionHref="/shop?type=perishable#products">
                    {catalog.map(product => <FoodProductCard key={product.id} product={catalogProductSummary(product)} brand={product.metadata.brand} isNew={Date.now() - new Date(product.createdAt).getTime() < 14 * 24 * 60 * 60 * 1000} />)}
                    {!catalog.length ? <p className="rounded-2xl border border-[#e9d8c8] bg-white p-6 text-sm text-[#68584e]">No food listings are available for this delivery location yet. Try another location or check back soon.</p> : null}
                </FoodCarousel>
            </div>
            <FoodDiscoverySections />
        </div>
    </StorefrontShell>;
}
