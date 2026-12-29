import {
    BadgeCheck,
    Gift,
    Mail,
    MapPin,
    PackageCheck,
    PackageSearch,
    RefreshCcw,
    Search,
    ShieldCheck,
    Star,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { SectionLink } from '@/components/storefront/section-link';
import { ProductCard } from '@/components/storefront/product-card';
import { StorefrontShell } from '@/components/storefront/storefront-shell';
import {
    catalogProductSummary,
    getMarketplaceProducts,
    getMarketplaceVendor,
    vendorCoverageLabel,
} from '@/features/catalog/services/marketplace-products.service';
import { getMarketplaceReviews } from '@/features/reviews/services/marketplace-reviews.server';
import { VendorShopReviews } from '@/features/vendor-storefront/components/vendor-shop-reviews';
import { SHOP_REVIEW_PAGE_SIZE, shopReviewPage, vendorShopUrl, type VendorShopFilters } from '@/features/vendor-storefront/vendor-shop';
import { WishlistButton } from '@/features/wishlist/components/wishlist-button';
import { resolveCatalogAssetUrl } from '@/lib/catalog-asset-url';



export default async function VendorPage({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>;
    searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
    const [{ slug }, rawFilters] = await Promise.all([params, searchParams]);
    const filters: VendorShopFilters = Object.fromEntries(Object.entries(rawFilters).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]));
    const vendor = await getMarketplaceVendor(slug);
    if (!vendor) notFound();

    let reviewPage = shopReviewPage(filters.reviewPage);
    const [catalog, initialReviews] = await Promise.all([
        getMarketplaceProducts({ filter: { vendorId: vendor.id, vendorSlug: vendor.slug } }),
        getMarketplaceReviews({ vendorProfileId: vendor.id }, SHOP_REVIEW_PAGE_SIZE, (reviewPage - 1) * SHOP_REVIEW_PAGE_SIZE),
    ]);
    let vendorReviews = initialReviews;
    const lastReviewPage = Math.max(1, Math.ceil(vendorReviews.totalItems / SHOP_REVIEW_PAGE_SIZE));
    if (reviewPage > lastReviewPage) {
        reviewPage = lastReviewPage;
        vendorReviews = await getMarketplaceReviews({ vendorProfileId: vendor.id }, SHOP_REVIEW_PAGE_SIZE, (reviewPage - 1) * SHOP_REVIEW_PAGE_SIZE);
    }
    const shopLink = (changes: Partial<VendorShopFilters> = {}, anchor = 'products') => vendorShopUrl(slug, filters, changes, anchor);
    const allProducts = catalog.filter(product => product.vendorProfileId === vendor.id);
    const categories = [...new Map(allProducts.map(product => [product.categoryCode, product.categoryName])).entries()];
    const term = filters.q?.trim().toLowerCase();
    const minPrice = Number(filters.minPrice || 0);
    const maxPrice = Number(filters.maxPrice || 0);
    const filteredProducts = allProducts
        .filter(product => {
            if (filters.category && product.categoryCode !== filters.category) return false;
            if (filters.stock === '1' && product.totalStock <= 0 && !['DIGITAL', 'SERVICE'].includes(product.productType)) return false;
            if (minPrice > 0 && product.minPrice / 100 < minPrice) return false;
            if (maxPrice > 0 && product.minPrice / 100 > maxPrice) return false;
            if (term && !`${product.name} ${product.categoryName} ${product.description} ${product.variants.map(variant => variant.sku).join(' ')}`.toLowerCase().includes(term)) return false;
            return true;
        })
        .sort((a, b) => {
            if (filters.sort === 'price-asc') return a.minPrice - b.minPrice;
            if (filters.sort === 'price-desc') return b.minPrice - a.minPrice;
            if (filters.sort === 'name') return a.name.localeCompare(b.name);
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });

    const products = filteredProducts.map(catalogProductSummary);
    const selectedFeatured = allProducts.find(product => product.id === vendor.featuredProductId) ?? allProducts[0];
    const fallbackImage = selectedFeatured ? catalogProductSummary(selectedFeatured).image : '/images/product-placeholder.svg';
    const banner = resolveCatalogAssetUrl(vendor.bannerUrl || fallbackImage);
    const locations = vendorCoverageLabel(vendor);
    const categorySummary = [...new Set(allProducts.map(product => product.categoryName))].join(' · ') || vendor.categories?.join(' · ') || 'Independent maker';
    const ratingAverage = vendor.ratingAverage ?? 0;
    const ratingCount = vendor.ratingCount ?? 0;
    const ownerName = `${vendor.ownerFirstName || ''} ${vendor.ownerLastName || ''}`.trim() || `The maker behind ${vendor.shopName}`;
    const story = vendor.description || `${vendor.shopName} brings thoughtfully made pieces to the Bazar, created with care for everyday life.`;
    const unoptimizedBanner = /^https?:\/\//i.test(banner);
    const categorySearch = `${categorySummary} ${vendor.categories?.join(' ') || ''}`.toLowerCase();
    const storyImage = categorySearch.includes('textile') || categorySearch.includes('fashion') || categorySearch.includes('clothing')
        ? '/makers-assets/maker-2.jpg'
        : categorySearch.includes('food') || categorySearch.includes('bakery')
          ? '/makers-assets/maker-3.jpg'
          : '/makers-assets/maker-1.jpg';
    const trustItems = [
        { icon: ShieldCheck, title: 'Vendor application review', body: 'Learn what the Verified maker badge covers.', href: '/trust#vendor-verification' },
        { icon: PackageCheck, title: 'Listing information', body: 'Maker-provided details and required listing checks.', href: '/trust#listing-information' },
        { icon: RefreshCcw, title: 'Quality & customer feedback', body: 'Read published reviews and report a concern.', href: '/trust#quality-feedback' },
        { icon: Gift, title: 'Delivery & payment', body: 'Check shipping costs, arrival estimates and payment details.', href: '/trust#delivery-payment' },
    ];

    return (
        <StorefrontShell>
            <main className="bg-background">
                <nav className="mx-auto max-w-[1350px] px-6 py-5 text-xs tracking-wide text-muted-foreground md:px-12" aria-label="Breadcrumb">
                    <Link href="/">Home</Link><span className="px-2">/</span><Link href="/vendors">Makers</Link><span className="px-2">/</span><span className="font-semibold text-primary">{vendor.shopName}</span>
                </nav>

                <section className="mx-auto max-w-[1250px] overflow-hidden rounded-[1.75rem] border border-[#e1d5b9] bg-[#fffdf7] shadow-[0_16px_45px_rgba(73,55,24,0.08)]">
                    <div className="relative min-h-[330px] overflow-hidden md:min-h-[390px]">
                        <Image src={banner} alt={`${vendor.shopName} storefront banner`} fill priority unoptimized={unoptimizedBanner} className="object-cover" sizes="(max-width: 1280px) 100vw, 1250px" />
                        <div className="absolute inset-0 bg-gradient-to-r from-[#173f30]/90 via-[#173f30]/58 to-[#173f30]/10" />
                        <div className="relative flex min-h-[330px] items-end px-7 py-10 text-white md:min-h-[390px] md:px-12 md:py-12">
                            <div className="max-w-3xl">
                                <div className="flex flex-wrap items-center gap-3 text-[0.67rem] font-bold uppercase tracking-[0.13em]">
                                    <span className="rounded bg-white/15 px-3 py-1.5 backdrop-blur-sm">{vendor.verified ? 'Verified maker' : 'Marketplace shop'}</span>
                                    <span className="flex items-center gap-1.5 normal-case tracking-normal text-white/85"><MapPin className="size-3.5" />{locations}</span>
                                </div>
                                <h1 className="mt-5 text-5xl leading-none text-white sm:text-6xl lg:text-7xl">{vendor.shopName}</h1>
                                <p className="mt-5 max-w-2xl line-clamp-2 text-base leading-7 text-white/85">{story}</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex min-h-[132px] flex-col gap-5 px-7 pb-6 pt-8 md:flex-row md:items-center md:justify-between md:px-12 md:pb-7 md:pt-5">
                        <div className="flex min-w-0 items-center gap-5">
                            <div className="relative -mt-14 size-24 shrink-0 overflow-hidden rounded-full border-4 border-[#fffdf7] bg-white shadow-[0_8px_24px_rgba(50,42,25,0.2)] md:size-28">
                                <Image src={storyImage} alt={ownerName} fill className="object-cover" sizes="112px" />
                            </div>
                            <div className="min-w-0">
                                <p className="flex flex-wrap items-center gap-2 font-semibold text-primary">{ownerName}{vendor.verified ? <BadgeCheck className="size-4 fill-[#dbece4] text-primary" /> : null}<span className="text-xs font-normal text-muted-foreground">Maker at {vendor.shopName}</span></p>
                                <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted-foreground">
                                    <SectionLink href="#reviews" className="flex min-h-8 items-center gap-1 underline-offset-4 hover:underline"><Star aria-hidden="true" className="size-3.5 fill-gold text-gold" />{ratingCount ? `${ratingAverage.toFixed(1)} (${ratingCount} reviews)` : 'New shop · No reviews yet'}</SectionLink>
                                    <span>{allProducts.length} product{allProducts.length === 1 ? '' : 's'}</span>
                                    <span>{vendor.availability.label}</span><Link href="/trust#vendor-verification" className="font-semibold text-primary underline underline-offset-4">How verification works</Link>
                                </div>
                            </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                            <WishlistButton item={{ itemType: 'VENDOR', referenceId: vendor.id, name: vendor.shopName }} label="Follow shop" className="shadow-none" />
                            {vendor.contactEmail ? <a href={`mailto:${vendor.contactEmail}`} className="grid size-11 place-items-center rounded-md border border-[#d8ccb0] bg-[#fffdf7] text-primary" aria-label="Message shop"><Mail className="size-4" /></a> : null}
                        </div>
                    </div>
                </section>

                <nav className="mx-auto mt-5 max-w-[1250px] border-b border-[#dfd5be]" aria-label="Shop sections">
                    <div className="flex items-center gap-8 overflow-x-auto text-sm text-muted-foreground">
                        <SectionLink href="#products" className="shrink-0 border-b-2 border-primary py-4 font-semibold text-primary">Products</SectionLink>
                        <SectionLink href="#story" className="shrink-0 py-4">Our story</SectionLink><SectionLink href="#reviews" className="shrink-0 py-4">Reviews</SectionLink><SectionLink href="#policies" className="shrink-0 py-4">Shop policies</SectionLink>
                    </div>
                </nav>

                <section id="products" className="mx-auto max-w-[1350px] scroll-mt-[260px] lg:scroll-mt-40 px-6 py-16 md:px-12 md:py-20">
                    <div className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
                        <div><p className="eyebrow">Only from {vendor.shopName}</p><h2 className="mt-3 text-4xl leading-none text-primary sm:text-5xl">Shop the collection</h2></div>
                        <form className="flex w-full max-w-xl flex-col gap-3 sm:flex-row" action={`/vendors/${slug}#products`}>
                            <label className="relative min-w-0 flex-1"><span className="sr-only">Search this shop</span><Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><input type="search" name="q" defaultValue={filters.q} placeholder="Search this shop" className="h-12 w-full rounded-full border border-[#ddcda9] bg-[#fffdf7] pl-11 pr-4 text-sm outline-none focus:border-primary" /></label>
                            <select name="sort" defaultValue={filters.sort ?? ''} aria-label="Sort products" className="h-12 rounded-full border border-[#ddcda9] bg-[#fffdf7] px-5 text-sm text-muted-foreground outline-none focus:border-primary"><option value="">Sort: Newest</option><option value="name">Name</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option></select>
                            {(['category', 'stock', 'minPrice', 'maxPrice'] as const).map(key => filters[key] ? <input key={key} type="hidden" name={key} value={filters[key]} /> : null)}
                            <button type="submit" className="min-h-12 shrink-0 rounded-full bg-primary px-5 text-sm font-semibold text-white">Apply</button>
                        </form>
                    </div>
                    <div className="mt-8 flex gap-2 overflow-x-auto pb-2">
                        <Link href={`/vendors/${slug}#products`} className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold ${!filters.category ? 'bg-primary text-white' : 'border border-[#dfd3b8] bg-[#fffdf7] text-primary'}`}>All products ({allProducts.length})</Link>
                        {categories.map(([code, name]) => <Link key={code} href={shopLink({ category: code })} className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold ${filters.category === code ? 'bg-primary text-white' : 'border border-[#dfd3b8] bg-[#fffdf7] text-primary'}`}>{name}</Link>)}
                    </div>
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground"><p data-shop-product-count>Showing {products.length} of {allProducts.length} products from {vendor.shopName}</p>{filters.q || filters.category || filters.stock || filters.minPrice || filters.maxPrice ? <Link href={`/vendors/${slug}#products`} className="font-semibold text-primary underline underline-offset-4">Clear filters</Link> : null}</div>
                    {products.length ? <div data-vendor-products className="mt-7 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">{products.map(product => <ProductCard key={product.id} product={product} />)}</div> : <div className="mt-9 grid min-h-64 place-items-center rounded-2xl border border-[#dfd3b8] bg-[#fffdf7] text-center"><div><PackageSearch className="mx-auto size-9 text-[#8a9b94]" /><h3 className="mt-4 text-xl text-primary">No matching products</h3><p className="mt-2 text-sm text-muted-foreground">Try another search or browse the whole collection.</p><Link href={`/vendors/${slug}`} className="mt-5 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white">Clear search</Link></div></div>}
                </section>

                <section id="story" className="scroll-mt-[260px] lg:scroll-mt-40 bg-sand/55 py-16 md:py-24">
                    <div className="mx-auto grid max-w-[1350px] items-center gap-16 px-6 md:grid-cols-2 md:px-12">
                        <div className="relative min-h-[520px] overflow-visible rounded-[1.5rem] lg:min-h-[590px]">
                            <Image src={storyImage} alt={`${ownerName}, maker behind ${vendor.shopName}`} fill className="rounded-[1.5rem] object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
                            <div className="absolute -bottom-5 right-5 rounded-xl border border-[#dfd3b8] bg-[#fffdf7] px-6 py-4 shadow-xl"><p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-clay">Made in</p><p className="mt-1 font-display text-lg text-primary">{locations}</p></div>
                        </div>
                        <div className="md:pl-5"><p className="eyebrow">Our story</p><h2 className="mt-5 max-w-2xl text-5xl leading-[1.08] text-primary sm:text-6xl">Meet the hands behind {vendor.shopName}.</h2><p className="mt-7 max-w-2xl whitespace-pre-line text-lg leading-8 text-muted-foreground">{story}</p><div className="mt-8 flex flex-wrap gap-3">{categories.slice(0, 4).map(([code, name]) => <Link key={code} href={`/vendors/${slug}?category=${encodeURIComponent(code)}#products`} className="rounded-full border border-[#dfd3b8] bg-[#fffdf7] px-5 py-2.5 text-sm font-semibold text-primary">{name}</Link>)}</div></div>
                    </div>
                </section>

                <VendorShopReviews shopName={vendor.shopName} average={ratingAverage} count={ratingCount} breakdown={vendor.ratingBreakdown ?? {}} reviews={vendorReviews} page={reviewPage} pageHref={page => shopLink({ reviewPage: String(page) }, 'reviews')} />

                <section id="policies" className="mx-auto max-w-[1350px] scroll-mt-[260px] lg:scroll-mt-40 px-6 pb-20 md:px-12">
                    <div className="grid gap-3 rounded-[1.5rem] bg-sand/70 p-5 sm:grid-cols-2 lg:grid-cols-4">{trustItems.map(({ icon: Icon, title, body, href }) => <Link href={href} key={title} className="flex items-start gap-4 rounded-xl bg-[#fffdf7] p-5"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-clay shadow-sm"><Icon className="size-4" /></span><div><h3 className="text-sm font-semibold text-primary">{title}</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">{body}</p></div></Link>)}</div>
                </section>
            </main>
        </StorefrontShell>
    );
}
