import { catalogBehaviorProductType, matchesCatalogProductType } from '@/features/catalog/product-type-filter';
import { shopperProductTypeLabel } from '@/features/catalog/category-labels';
import { alternativeCatalogProducts } from '@/features/search/catalog-search';
import {
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    Sparkles,
    Store,
    X,
} from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';

import { CatalogFilterDrawer } from '@/features/catalog/components/catalog-filter-drawer';
import { catalogDeals } from '@/features/catalog/services/catalog-deals';
import { shopCategoryLinks } from '@/features/catalog/shop-category-links';
import { ShopCategoryNavigation } from '@/components/storefront/shop-category-navigation';
import { getMarketplaceLocation } from '@/features/location/services/location.server';
import { RecentlyViewedProducts } from '@/features/catalog/components/recently-viewed-products';
import { ProductCard } from '@/components/storefront/product-card';
import { StorefrontShell } from '@/components/storefront/storefront-shell';
import { locationPromptScopeForListingType, locationPromptScopeForProductType } from '@/features/location/location-prompt-policy';
import { getMarketplaceArticles } from '@/features/content/services/marketplace-articles.service';
import {
    MarketplaceCatalogFilter,
    MarketplaceCatalogSort,
    MarketplaceCategoryMenuNode,
    catalogProductSummary,
    getMarketplaceCategoryTree,
    getMarketplaceCategoryListingType,
    getMarketplaceProductCategories,
    getMarketplaceProducts,
    getMarketplaceVendors,
} from '@/features/catalog/services/marketplace-products.service';
import { CatalogCategoryDefinition, CatalogProduct } from '@/features/vendor-catalog/types';

type ShopSearchParams = Record<string, string | string[] | undefined>;

const sortOptions: Array<{ value: MarketplaceCatalogSort; label: string }> = [
    { value: 'RELEVANCE', label: 'Relevance' },
    { value: 'POPULARITY', label: 'Popularity' },
    { value: 'NEWEST', label: 'Newest' },
    { value: 'PRICE_ASC', label: 'Price: low to high' },
    { value: 'PRICE_DESC', label: 'Price: high to low' },
    { value: 'RATING', label: 'Rating' },
    { value: 'FASTEST_DELIVERY', label: 'Fastest delivery' },
];

const availabilityOptions = [
    { value: '', label: 'Any availability' },
    { value: 'AVAILABLE', label: 'Available' },
    { value: 'OPEN_NOW', label: 'Vendor open now' },
    { value: 'LOW_STOCK', label: 'Low stock' },
    { value: 'OUT_OF_STOCK', label: 'Out of stock' },
    { value: 'BACKORDER', label: 'Backorder allowed' },
];

const dietarySeeds = ['Halal', 'Vegetarian', 'Vegan', 'Gluten-free', 'Dairy-free', 'Nut-free', 'Sugar-free'];
const productsPerPage = 30;

export default async function ShopPage({
    searchParams,
}: {
    searchParams: Promise<ShopSearchParams>;
}) {
    const params = await searchParams;
    const query = paramValue(params, 'q');
    const sort = parseSort(params);
    const handmade = paramValue(params, 'type').toLowerCase() === 'handmade';
    const filter = buildCatalogFilter(params);
    const [allCatalog, vendors, definitions, stories, categoryTree, deliveryLocation] = await Promise.all([
        getMarketplaceProducts({ sort: 'POPULARITY' }),
        getMarketplaceVendors(),
        getMarketplaceProductCategories(),
        getMarketplaceArticles(),
        getMarketplaceCategoryTree(),
        getMarketplaceLocation(),
    ]);
    const categoryDefinitions = definitions;
    const selectedCategory = categoryDefinitions.find(category => category.code === filter.categoryCode);
    const selectedTreeCategory = flattenCategoryTree(categoryTree).find(category => category.code === filter.categoryCode);
    const selectedCategoryType = selectedCategory?.productType
        ?? categoryDefinitions.find(category => filter.categoryCode === category.code || filter.categoryCode?.startsWith(`${category.code}/`))?.productType;
    if (filter.categoryCode && (!selectedCategory && !selectedTreeCategory || (filter.productType && selectedCategoryType && normalizeCode(selectedCategoryType) !== catalogBehaviorProductType(filter.productType)))) {
        redirect(shopHrefWithout(params, ['category', 'page']));
    }
    // Nested categories can override their parent, such as custom digital design services.
    // Use the actual category template for the location prompt.
    const locationPromptScope = selectedTreeCategory && !filter.productType
        ? locationPromptScopeForListingType(await getMarketplaceCategoryListingType(selectedTreeCategory.id))
        : locationPromptScopeForProductType(filter.productType ?? selectedCategoryType);
    const filteredCatalog = filterAndSortCatalogProducts(paramValue(params, 'sale') === '1' ? catalogDeals(allCatalog) : allCatalog, filter, query, sort);
    const allResultProducts = filteredCatalog.map(catalogProductSummary);
    const collectionCards = shopCategoryLinks(categoryTree.length ? categoryTree : categoryDefinitions.map(category => ({ ...category, slug: category.code })));
    const productTypes = buildProductTypeOptions(categoryDefinitions, allCatalog);
    const selectedProductType = productTypes.find(type => normalizeCode(type.value) === normalizeCode(filter.productType));
    const vendorOptions = buildVendorOptions(vendors, allCatalog);
    const dietaryOptions = buildDietaryOptions(allCatalog);
    const activeFilterCount = countActiveFilters(params);
    const filterKey = buildFilterKey(params);
    const filterCategories = categoryTree.length
        ? flattenCategoryTree(categoryTree).map(category => ({ code: category.code, name: `${'— '.repeat(category.level ?? 0)}${category.name}` }))
        : categoryDefinitions.map(category => ({ code: category.code, name: category.name }));
    const catalogTitle = selectedCategory?.name ?? selectedTreeCategory?.name
        ?? (query ? `Results for “${query}”` : selectedProductType ? `${selectedProductType.label} from local makers` : 'Products across the Bazar');
    const categoryDescription = selectedTreeCategory?.description ?? selectedCategory?.description;
    const chips = buildActiveFilterChips(params, {
        category: selectedCategory?.name ?? selectedTreeCategory?.name,
        type: selectedProductType?.label,
        vendor: vendorOptions.find(vendor => vendor.slug === filter.vendorSlug)?.name,
    });

    const totalResults = allResultProducts.length;
    const totalPages = Math.max(1, Math.ceil(totalResults / productsPerPage));
    const requestedPage = Math.max(1, integerParam(params, 'page') ?? 1);
    const currentPage = Math.min(requestedPage, totalPages);
    const pageStart = totalResults ? (currentPage - 1) * productsPerPage + 1 : 0;
    const pageEnd = Math.min(currentPage * productsPerPage, totalResults);
    const resultProducts = allResultProducts.slice(pageStart ? pageStart - 1 : 0, pageEnd);
    const paginationPages = buildPaginationPages(currentPage, totalPages);

    // Keep location, product type, category, vendor and dietary requirements for every recommendation.
    let alternativePool = totalResults ? [] : filterAndSortCatalogProducts(paramValue(params, 'sale') === '1' ? catalogDeals(allCatalog) : allCatalog, filter, '', sort).filter(catalogProductHasSaleableStock);
    let broadenedAlternatives = false;
    const optionalFilterKeys = ['minPrice', 'maxPrice', 'rating', 'deliveryTime', 'dateFrom', 'dateTo', 'availability', 'sale'];
    if (!totalResults && !alternativePool.length) {
        const { minPrice, maxPrice, ratingMin, deliveryTimeMaxDays, dateFrom, dateTo, availability, ...requiredFilters } = filter;
        alternativePool = filterAndSortCatalogProducts(allCatalog, requiredFilters, '', sort).filter(catalogProductHasSaleableStock);
        broadenedAlternatives = alternativePool.length > 0 && optionalFilterKeys.some(key => Boolean(paramValue(params, key)));
    }
    const alternatives = alternativeCatalogProducts(alternativePool, query, 8);
    const ResultsHeading = query ? 'h1' : 'h2';


    return (
        <StorefrontShell locationPromptScope={locationPromptScope}>
            {!query ? <section aria-labelledby="shop-categories-title" className="bg-background pb-8 md:pb-12">
                <div className={`bg-primary px-6 pt-8 text-center text-ivory sm:pt-10 ${collectionCards.length ? 'pb-24 md:pb-28' : 'pb-10'}`}>
                    <h1 id="shop-categories-title" className="font-display text-[2.5rem] font-semibold leading-tight sm:text-5xl md:text-6xl">{handmade ? 'Handmade from local makers' : 'Explore the Bazar'}</h1>
                    <p className="mx-auto mt-3 max-w-3xl text-sm leading-6 text-ivory/90 sm:text-base">{handmade ? 'Explore artisan listings and products marked handmade or hand-finished by their makers.' : 'Discover original finds, thoughtful gifts and everyday favourites from independent makers.'}</p>
                </div>
                {collectionCards.length ? <ShopCategoryNavigation categories={collectionCards} selectedCategory={filter.categoryCode} /> : null}
            </section> : null}

            <section id="products" aria-labelledby="catalog-results-title" className={`scroll-mt-40 bg-background pb-12 md:pb-16 ${query ? 'pt-6 sm:pt-9' : 'pt-3'}`}>
                <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
                    <ResultsHeading id="catalog-results-title" className="mb-5 break-words text-center font-display text-2xl font-semibold leading-tight text-primary sm:text-4xl">{catalogTitle}</ResultsHeading>
                    {categoryDescription ? <p className="mx-auto -mt-3 mb-6 max-w-2xl text-center text-sm leading-6 text-muted-foreground">{categoryDescription}</p> : null}
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                        <CatalogFilterDrawer key={`${filterKey}:${JSON.stringify(deliveryLocation)}`} deliveryLocation={deliveryLocation} params={params} categories={filterCategories} productTypes={productTypes} dietaryOptions={dietaryOptions} availabilityOptions={availabilityOptions} activeFilterCount={activeFilterCount} />
                        <div className="flex flex-wrap items-center gap-3 sm:gap-5"><p aria-live="polite" className="text-xs text-muted-foreground sm:text-sm">{totalResults ? <>Showing <strong className="text-foreground">{pageStart}–{pageEnd}</strong> of <strong className="text-foreground">{totalResults}</strong> results</> : 'No matching results'}</p></div>
                    </div>
                    {chips.length ? <div aria-label="Applied filters" className="mb-6 flex flex-wrap items-center gap-2">{chips.map(chip => <Link key={chip.key} href={chip.href} aria-label={`Remove ${chip.label} filter`} className="inline-flex max-w-full items-center gap-2 rounded-full border border-primary/15 bg-secondary px-3 py-1.5 text-xs font-semibold text-primary hover:border-primary/40"><span className="truncate">{chip.label}</span><X aria-hidden="true" className="size-3.5 shrink-0" /></Link>)}<Link href="/shop#products" className="px-2 py-1.5 text-xs font-semibold text-primary underline">Clear all</Link></div> : null}
                    <div aria-label="Catalog results">
                    {resultProducts.length ? (
                        <>
                            <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
                                {resultProducts.map(product => <ProductCard key={product.id} product={product} />)}
                            </div>
                            {totalPages > 1 ? (
                                <nav className="mt-14 flex flex-wrap items-center justify-center gap-2 border-t border-border pt-8" aria-label="Product result pages">
                                    {currentPage > 1 ? (
                                        <Link href={shopPageHref(params, currentPage - 1)} className="inline-flex h-11 items-center gap-2 rounded-full border border-[#ddcda9] bg-[#fffdf5] px-4 text-sm font-semibold text-primary transition hover:border-gold hover:bg-gold/10">
                                            <ChevronLeft className="size-4" /> Previous
                                        </Link>
                                    ) : (
                                        <span className="inline-flex h-11 cursor-not-allowed items-center gap-2 rounded-full border border-border bg-background/60 px-4 text-sm font-semibold text-muted-foreground/50">
                                            <ChevronLeft className="size-4" /> Previous
                                        </span>
                                    )}
                                    {paginationPages.map((page, index) => page === 'ellipsis' ? (
                                        <span key={`ellipsis-${index}`} className="grid h-11 w-8 place-items-center text-muted-foreground">…</span>
                                    ) : (
                                        <Link
                                            key={page}
                                            href={shopPageHref(params, page)}
                                            aria-current={page === currentPage ? 'page' : undefined}
                                            className={`grid size-11 place-items-center rounded-full border text-sm font-bold transition ${page === currentPage ? 'border-primary bg-primary text-ivory' : 'border-[#ddcda9] bg-[#fffdf5] text-primary hover:border-gold hover:bg-gold/10'}`}
                                        >
                                            {page}
                                        </Link>
                                    ))}
                                    {currentPage < totalPages ? (
                                        <Link href={shopPageHref(params, currentPage + 1)} className="inline-flex h-11 items-center gap-2 rounded-full border border-[#ddcda9] bg-[#fffdf5] px-4 text-sm font-semibold text-primary transition hover:border-gold hover:bg-gold/10">
                                            Next <ChevronRight className="size-4" />
                                        </Link>
                                    ) : (
                                        <span className="inline-flex h-11 cursor-not-allowed items-center gap-2 rounded-full border border-border bg-background/60 px-4 text-sm font-semibold text-muted-foreground/50">
                                            Next <ChevronRight className="size-4" />
                                        </span>
                                    )}
                                </nav>
                            ) : null}
                        </>
                    ) : (
                        <>
                            <div role="status" className="flex flex-wrap items-center gap-3 rounded-2xl border border-primary/15 bg-card px-4 py-4 sm:gap-4 sm:px-5">
                                <Store aria-hidden="true" className="hidden size-6 shrink-0 text-primary/60 sm:block" />
                                <div className="min-w-0 flex-1 basis-48">
                                    <h2 className="text-base font-semibold text-primary">No exact matches yet</h2>
                                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{alternatives.products.length ? 'Explore these alternatives or try another keyword.' : 'Try a different keyword or adjust your filters to discover more from our makers.'}</p>
                                </div>
                                <Link href={shopHrefWithout(params, ['q', 'page'])} className="hidden min-h-10 shrink-0 items-center gap-2 rounded-full border border-primary/20 px-4 text-sm font-semibold text-primary hover:bg-primary/5 sm:inline-flex">{query ? 'Browse without keyword' : 'Browse products'}<ArrowRight aria-hidden="true" className="size-4" /></Link>
                            </div>
                            {alternatives.products.length ? <section aria-labelledby="alternative-products-title" className="mt-6 sm:mt-7">
                                <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                                    <div><h2 id="alternative-products-title" className="font-display text-2xl font-semibold text-primary sm:text-3xl">{alternatives.related ? 'Related finds & more' : 'You might also like'}</h2>
                                        {broadenedAlternatives ? <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">These alternatives use a wider price, offer and availability range. Your category, item type, maker, delivery area and dietary selections still apply.</p> : null}
                                    </div>
                                    <Link href={shopHrefWithout(params, ['q', 'page', ...(broadenedAlternatives ? optionalFilterKeys : [])])} className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-primary hover:underline">View more<ArrowRight aria-hidden="true" className="size-4" /></Link>
                                </div>
                                <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">{alternatives.products.map(product => <ProductCard key={product.id} product={catalogProductSummary(product)} />)}</div>
                            </section> : null}
                        </>
                    )}
                    </div>
                </div>
            </section>

            <RecentlyViewedProducts products={allCatalog.map(catalogProductSummary)} />

            {stories.length ? <section className="border-t border-border bg-sand/45 py-10 sm:py-14">
                <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
                    <SectionTitle eyebrow="Curated stories" title="Guides and ideas from The Makers Bazar" icon={<Sparkles className="size-5" />} href="/stories" />
                    <div className="grid gap-5 md:grid-cols-3">
                        {stories.slice(0, 3).map(story => (
                            <article key={story.id} className="group rounded-2xl border border-border bg-card p-6">
                                <p className="eyebrow">{story.tags?.[0] ?? 'Story'}</p>
                                <h3 className="mt-2 text-2xl text-primary">{story.title}</h3>
                                <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">{story.excerpt}</p>
                                <Link href={`/stories/${story.slug}`} className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary hover:text-clay">
                                    Read story <ArrowRight className="size-4" />
                                </Link>
                            </article>
                        ))}
                    </div>
                </div>
            </section> : null}
        </StorefrontShell>
    );
}

function SectionTitle({
    eyebrow,
    title,
    icon,
    href,
}: {
    eyebrow: string;
    title: string;
    icon: ReactNode;
    href: string;
}) {
    return (
        <div className="mb-7 flex items-end justify-between gap-4">
            <div>
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-clay">{icon}{eyebrow}</p>
                <h2 className="mt-2 text-3xl text-primary">{title}</h2>
            </div>
            <Link href={href} className="hidden items-center gap-2 text-sm font-bold text-primary hover:text-clay sm:inline-flex">
                View all <ArrowRight className="size-4" />
            </Link>
        </div>
    );
}

function buildCatalogFilter(params: ShopSearchParams): MarketplaceCatalogFilter {
    const categoryCode = paramValue(params, 'category');
    const productType = paramValue(params, 'type');
    const vendorSlug = paramValue(params, 'vendor');
    const location = paramValue(params, 'location');
    const availability = paramValue(params, 'availability');
    const minPrice = moneyParamToCents(params, 'minPrice');
    const maxPrice = moneyParamToCents(params, 'maxPrice');
    const ratingMin = numberParam(params, 'rating');
    const deliveryTimeMaxDays = integerParam(params, 'deliveryTime');
    const dateFrom = paramValue(params, 'dateFrom');
    const dateTo = paramValue(params, 'dateTo');
    const dietaryTags = paramValues(params, 'dietary');
    return {
        ...(categoryCode ? { categoryCode } : {}),
        ...(productType ? { productType } : {}),
        ...(vendorSlug ? { vendorSlug } : {}),
        ...(location ? { location } : {}),
        ...(availability ? { availability } : {}),
        ...(minPrice != null ? { minPrice } : {}),
        ...(maxPrice != null ? { maxPrice } : {}),
        ...(ratingMin != null ? { ratingMin } : {}),
        ...(deliveryTimeMaxDays != null ? { deliveryTimeMaxDays } : {}),
        ...(dateFrom ? { dateFrom } : {}),
        ...(dateTo ? { dateTo } : {}),
        ...(dietaryTags.length ? { dietaryTags } : {}),
    };
}

function filterAndSortCatalogProducts(
    products: CatalogProduct[],
    filter: MarketplaceCatalogFilter,
    query: string,
    sort: MarketplaceCatalogSort,
) {
    const terms = searchTerms(query);
    const filtered = products
        .filter(product => matchesCatalogProductFilters(product, filter))
        .filter(product => matchesCatalogProductSearch(product, terms));
    return sortCatalogProducts(filtered, sort, terms).sort((left, right) =>
        (left.promotionRank ?? Number.MAX_SAFE_INTEGER) - (right.promotionRank ?? Number.MAX_SAFE_INTEGER),
    );
}

function matchesCatalogProductFilters(product: CatalogProduct, filter: MarketplaceCatalogFilter) {
    if (filter.categoryCode && !matchesCategoryFilter(product, filter.categoryCode)) return false;
    if (filter.productType && !matchesCatalogProductType(product, filter.productType)) return false;
    if (filter.vendorId && String(product.vendorProfileId) !== filter.vendorId) return false;
    if (filter.vendorSlug) {
        const selectedVendor = slugValue(filter.vendorSlug);
        const vendorSlug = slugValue(product.vendorSlug);
        const vendorName = slugValue(product.vendorName);
        if (vendorSlug !== selectedVendor && vendorName !== selectedVendor) return false;
    }
    if (filter.vendor && !product.vendorName.toLowerCase().includes(filter.vendor.toLowerCase())) return false;
    if (filter.location && !catalogProductLocationText(product).includes(filter.location.toLowerCase())) return false;
    if (filter.minPrice != null && product.minPrice < filter.minPrice) return false;
    if (filter.maxPrice != null && product.minPrice > filter.maxPrice) return false;
    if (filter.ratingMin != null && (product.ratingAverage ?? 0) < filter.ratingMin) return false;
    if (filter.deliveryTimeMaxDays != null && (product.deliveryMaxDays ?? Number.MAX_SAFE_INTEGER) > filter.deliveryTimeMaxDays) return false;
    if (filter.dateFrom || filter.dateTo) {
        const date = new Date(product.eventStartsAt ?? product.createdAt);
        const time = date.getTime();
        if (filter.dateFrom && time < new Date(filter.dateFrom).getTime()) return false;
        if (filter.dateTo && time > endOfDay(filter.dateTo).getTime()) return false;
    }
    if (filter.availability && !matchesAvailabilityFilter(product, filter.availability)) return false;
    if (filter.dietaryTags?.length) {
        const tagText = catalogProductTagText(product);
        if (!filter.dietaryTags.every(tag => tagText.includes(tag.toLowerCase()))) return false;
    }
    return true;
}

function matchesCategoryFilter(product: CatalogProduct, categoryCode: string) {
    const selectedCode = categoryCode.trim().toLowerCase();
    const productCode = product.categoryCode.trim().toLowerCase();
    return productCode === selectedCode
        || productCode.startsWith(`${selectedCode}/`)
        || slugValue(product.categoryName) === slugValue(categoryCode);
}

function matchesAvailabilityFilter(product: CatalogProduct, availability: string) {
    const normalized = normalizeCode(availability);
    const hasSaleableStock = catalogProductHasSaleableStock(product);
    const hasLowStock = product.variants.some(variant => {
        const availableStock = Math.max(0, variant.stockOnHand - variant.stockAllocated);
        return availableStock > 0 && availableStock <= variant.lowStockThreshold;
    });
    if (normalized === 'AVAILABLE' || normalized === 'IN_STOCK') return hasSaleableStock;
    if (normalized === 'LOW_STOCK') return hasLowStock;
    if (normalized === 'OUT_OF_STOCK') return !hasSaleableStock;
    if (normalized === 'OPEN_NOW') return Boolean(product.vendorAvailability?.isOpen);
    if (normalized === 'BACKORDER') return product.variants.some(variant => variant.allowBackorders);
    return true;
}

function catalogProductHasSaleableStock(product: CatalogProduct) {
    if (['DIGITAL', 'SERVICE'].includes(normalizeCode(product.productType))) return true;
    return product.variants.some(variant => variant.saleableStock > 0);
}

function matchesCatalogProductSearch(product: CatalogProduct, terms: string[]) {
    if (!terms.length) return true;
    const text = catalogProductSearchText(product);
    return terms.every(term => text.includes(term));
}

function sortCatalogProducts(
    products: CatalogProduct[],
    sort: MarketplaceCatalogSort,
    terms: string[],
) {
    const sorted = [...products];
    if (sort === 'POPULARITY') return sorted.sort(comparePopularity);
    if (sort === 'NEWEST') return sorted.sort(compareNewest);
    if (sort === 'PRICE_ASC') return sorted.sort((left, right) => left.minPrice - right.minPrice || comparePopularity(left, right));
    if (sort === 'PRICE_DESC') return sorted.sort((left, right) => right.minPrice - left.minPrice || comparePopularity(left, right));
    if (sort === 'RATING') return sorted.sort(compareRating);
    if (sort === 'FASTEST_DELIVERY') {
        return sorted.sort((left, right) => {
            const leftDays = left.deliveryMinDays ?? Number.MAX_SAFE_INTEGER;
            const rightDays = right.deliveryMinDays ?? Number.MAX_SAFE_INTEGER;
            return leftDays - rightDays
                || (left.deliveryMaxDays ?? Number.MAX_SAFE_INTEGER) - (right.deliveryMaxDays ?? Number.MAX_SAFE_INTEGER)
                || comparePopularity(left, right);
        });
    }
    return sorted.sort((left, right) => (
        searchScore(right, terms) - searchScore(left, terms)
        || comparePopularity(left, right)
        || compareNewest(left, right)
    ));
}

function comparePopularity(left: CatalogProduct, right: CatalogProduct) {
    return (right.ratingCount ?? 0) - (left.ratingCount ?? 0)
        || (right.ratingAverage ?? 0) - (left.ratingAverage ?? 0)
        || compareNewest(left, right);
}

function compareRating(left: CatalogProduct, right: CatalogProduct) {
    return (right.ratingAverage ?? 0) - (left.ratingAverage ?? 0)
        || (right.ratingCount ?? 0) - (left.ratingCount ?? 0)
        || compareNewest(left, right);
}

function compareNewest(left: CatalogProduct, right: CatalogProduct) {
    return new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
}

function searchScore(product: CatalogProduct, terms: string[]) {
    if (!terms.length) return 0;
    const weightedFields = [
        { value: product.name, weight: 50 },
        { value: product.vendorName, weight: 35 },
        { value: product.categoryName, weight: 30 },
        { value: product.location, weight: 20 },
        { value: product.productType, weight: 18 },
        { value: catalogProductTagText(product), weight: 15 },
        { value: product.description, weight: 8 },
    ];
    return terms.reduce((score, term) => (
        score + weightedFields.reduce((fieldScore, field) => (
            fieldScore + (field.value.toLowerCase().includes(term) ? field.weight : 0)
        ), 0)
    ), 0);
}

function searchTerms(query: string) {
    return query
        .toLowerCase()
        .split(/\s+/)
        .map(term => term.trim())
        .filter(Boolean);
}

function catalogProductSearchText(product: CatalogProduct) {
    return [
        product.name,
        product.slug,
        product.description,
        product.vendorName,
        product.vendorSlug,
        product.categoryCode,
        product.categoryName,
        product.productType,
        product.location,
        ...(product.vendorLocations ?? []),
        product.deliveryProfileName,
        catalogProductTagText(product),
        catalogProductAttributeText(product.metadata.attributes),
    ].filter(Boolean).join(' ').toLowerCase();
}

function catalogProductLocationText(product: CatalogProduct) {
    return [
        product.location,
        ...(product.vendorLocations ?? []),
        product.metadata.attributes?.serviceArea,
        product.metadata.attributes?.venue,
        product.metadata.attributes?.deliveryMode,
    ].filter(Boolean).join(' ').toLowerCase();
}

function catalogProductTagText(product: CatalogProduct) {
    return [
        ...(product.metadata.tags ?? []),
        catalogProductAttributeText(product.metadata.attributes),
    ].join(' ').toLowerCase();
}

function catalogProductAttributeText(attributes?: Record<string, unknown>) {
    return Object.entries(attributes ?? {})
        .flatMap(([key, value]) => [key, attributeValueText(value)])
        .join(' ');
}

function attributeValueText(value: unknown): string {
    if (value == null) return '';
    if (Array.isArray(value)) return value.map(attributeValueText).join(' ');
    if (typeof value === 'object') return Object.values(value).map(attributeValueText).join(' ');
    return String(value);
}

function normalizeCode(value?: string | null) {
    return (value ?? '').trim().toUpperCase().replace(/[\s-]+/g, '_');
}

function flattenCategoryTree(categories: MarketplaceCategoryMenuNode[]): MarketplaceCategoryMenuNode[] {
    return categories.flatMap(category => [category, ...flattenCategoryTree(category.children ?? [])]);
}

function slugValue(value?: string | null) {
    return (value ?? '')
        .trim()
        .toLowerCase()
        .replace(/&/g, 'and')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function endOfDay(value: string) {
    const date = new Date(value);
    date.setHours(23, 59, 59, 999);
    return date;
}

function parseSort(params: ShopSearchParams): MarketplaceCatalogSort {
    const sort = paramValue(params, 'sort').toUpperCase().replace(/[\s-]+/g, '_');
    return sortOptions.some(option => option.value === sort) ? sort as MarketplaceCatalogSort : 'RELEVANCE';
}

function shopHrefWithout(params: ShopSearchParams, excludedKeys: string[]) {
    const nextParams = new URLSearchParams();
    for (const [key, rawValue] of Object.entries(params)) {
        if (excludedKeys.includes(key)) continue;
        const values = Array.isArray(rawValue) ? rawValue : rawValue ? [rawValue] : [];
        for (const value of values) {
            if (value) nextParams.append(key, value);
        }
    }
    const queryString = nextParams.toString();
    return `/shop${queryString ? `?${queryString}` : ''}#products`;
}

function buildProductTypeOptions(categories: CatalogCategoryDefinition[], products: CatalogProduct[]) {
    const types = new Set<string>(['HANDMADE']);
    for (const category of categories) types.add(category.productType);
    for (const product of products) types.add(product.productType);
    return [...types]
        .filter(Boolean)
        .sort()
        .map(type => ({ value: type, label: productTypeLabel(type) }));
}

function buildVendorOptions(vendors: Awaited<ReturnType<typeof getMarketplaceVendors>>, products: CatalogProduct[]) {
    const productVendorIds = new Set(products.map(product => product.vendorProfileId));
    const fromVendors = vendors
        .filter(vendor => !productVendorIds.size || productVendorIds.has(vendor.id))
        .map(vendor => ({ id: vendor.id, slug: vendor.slug, name: vendor.shopName }));
    const seen = new Set(fromVendors.map(vendor => vendor.id));
    const fromProducts = products
        .filter(product => !seen.has(product.vendorProfileId))
        .map(product => ({ id: product.vendorProfileId, slug: product.vendorSlug, name: product.vendorName }));
    return [...fromVendors, ...fromProducts].sort((left, right) => left.name.localeCompare(right.name));
}

function buildDietaryOptions(products: CatalogProduct[]) {
    const productTags = products.flatMap(product => product.metadata.tags ?? []);
    return uniqueValues(productTags.filter(tag => dietarySeeds.some(seed => seed.toLowerCase() === tag.toLowerCase()))).slice(0, 12);
}

function productTypeLabel(type: string) { return shopperProductTypeLabel(type); }

function paramValue(params: ShopSearchParams, key: string) {
    const value = params[key];
    if (Array.isArray(value)) return value[0] ?? '';
    return value ?? '';
}

function paramValues(params: ShopSearchParams, key: string) {
    const value = params[key];
    return (Array.isArray(value) ? value : value ? [value] : [])
        .map(item => item.trim())
        .filter(Boolean);
}

function moneyParamToCents(params: ShopSearchParams, key: string) {
    const value = numberParam(params, key);
    return value == null ? undefined : Math.round(value * 100);
}

function numberParam(params: ShopSearchParams, key: string) {
    const rawValue = paramValue(params, key).trim();
    if (!rawValue) return undefined;
    const value = Number(rawValue);
    return Number.isFinite(value) && value >= 0 ? value : undefined;
}

function integerParam(params: ShopSearchParams, key: string) {
    const value = numberParam(params, key);
    return value == null ? undefined : Math.round(value);
}

function shopPageHref(params: ShopSearchParams, page: number) {
    const nextParams = new URLSearchParams();
    for (const [key, rawValue] of Object.entries(params)) {
        if (key === 'page') continue;
        const values = Array.isArray(rawValue) ? rawValue : rawValue ? [rawValue] : [];
        for (const value of values) {
            if (value) nextParams.append(key, value);
        }
    }
    if (page > 1) nextParams.set('page', String(page));
    const queryString = nextParams.toString();
    return `/shop${queryString ? `?${queryString}` : ''}#products`;
}

function buildPaginationPages(currentPage: number, totalPages: number): Array<number | 'ellipsis'> {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1);
    const visiblePages = [...new Set([1, totalPages, currentPage - 1, currentPage, currentPage + 1])]
        .filter(page => page >= 1 && page <= totalPages)
        .sort((left, right) => left - right);
    const pages: Array<number | 'ellipsis'> = [];
    visiblePages.forEach((page, index) => {
        const previousPage = visiblePages[index - 1];
        if (previousPage && page - previousPage > 1) pages.push('ellipsis');
        pages.push(page);
    });
    return pages;
}

function countActiveFilters(params: ShopSearchParams) {
    const keys = ['q', 'category', 'type', 'vendor', 'location', 'availability', 'minPrice', 'maxPrice', 'rating', 'deliveryTime', 'dateFrom', 'dateTo', 'sale'];
    return keys.filter(key => Boolean(paramValue(params, key))).length + paramValues(params, 'dietary').length;
}

function buildFilterKey(params: ShopSearchParams) {
    const pairs = Object.entries(params)
        .flatMap(([key, value]) => (Array.isArray(value) ? value : [value]).map(item => [key, item ?? '']))
        .map(([key, value]) => `${key}:${value}`);
    return pairs.sort().join('|') || 'empty';
}

function uniqueValues(values: string[]) {
    return [...new Set(values.map(value => value.trim()).filter(Boolean))].sort((left, right) => left.localeCompare(right));
}

function buildActiveFilterChips(params: ShopSearchParams, names: { category?: string; type?: string; vendor?: string }) {
    const chips: Array<{ key: string; label: string; href: string }> = [];
    const labels: Record<string, string> = { q: 'Search', category: 'Category', type: 'Type', vendor: 'Vendor', location: 'Location', availability: 'Availability', rating: 'Minimum rating', deliveryTime: 'Delivery days', dateFrom: 'From', dateTo: 'To' };
    for (const [key, label] of Object.entries(labels)) {
        const selected = paramValue(params, key);
        if (!selected) continue;
        const name = key === 'category' ? names.category : key === 'type' ? names.type : key === 'vendor' ? names.vendor : undefined;
        chips.push({ key, label: `${label}: ${name || selected.replace(/_/g, ' ')}`, href: shopHrefWithout(params, [key, 'page']) });
    }
    if (paramValue(params, 'sale') === '1') chips.push({ key: 'sale', label: 'On sale', href: shopHrefWithout(params, ['sale', 'page']) });
    if (paramValue(params, 'minPrice') || paramValue(params, 'maxPrice')) {
        const min = paramValue(params, 'minPrice'), max = paramValue(params, 'maxPrice');
        chips.push({ key: 'price', label: `Price: PKR ${min || '0'}${max ? `–${max}` : '+'}`, href: shopHrefWithout(params, ['minPrice', 'maxPrice', 'page']) });
    }
    for (const tag of [...new Set(paramValues(params, 'dietary'))]) {
        const next = new URLSearchParams();
        for (const [key, raw] of Object.entries(params)) {
            if (key === 'page') continue;
            for (const item of Array.isArray(raw) ? raw : raw ? [raw] : []) if (item && !(key === 'dietary' && item === tag)) next.append(key, item);
        }
        chips.push({ key: `dietary-${tag}`, label: tag, href: `/shop${next.size ? `?${next}` : ''}#products` });
    }
    return chips;
}
