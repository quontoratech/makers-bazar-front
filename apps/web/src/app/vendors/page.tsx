import { ArrowRight, BadgeCheck, MapPin, Star, Store } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { DiscoveryLocationSummary } from '@/components/storefront/discovery-location-summary';
import { StorefrontShell } from '@/components/storefront/storefront-shell';
import {
    catalogProductSummary,
    getMarketplaceProducts,
    getMarketplaceVendors,
    vendorCoverageLabel,
} from '@/features/catalog/services/marketplace-products.service';
import { WishlistButton } from '@/features/wishlist/components/wishlist-button';
import { formatMoney } from '@/lib/format';
import { resolveCatalogAssetUrl } from '@/lib/catalog-asset-url';

export default async function VendorsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
    const [{ category }, vendors, products] = await Promise.all([
        searchParams,
        getMarketplaceVendors(),
        getMarketplaceProducts(),
    ]);
    const categories = [...new Map(products.map(product => [product.categoryCode, product.categoryName])).entries()]
        .sort((left, right) => left[1].localeCompare(right[1]));
    const vendorCards = vendors.flatMap(vendor => {
        const vendorProducts = products.filter(product => product.vendorProfileId === vendor.id);
        const featured = vendorProducts.find(product => product.id === vendor.featuredProductId) ?? vendorProducts[0];
        if (!featured) return [];
        return [{ vendor, vendorProducts, featured, summary: catalogProductSummary(featured) }];
    });
    const visibleVendors = category
        ? vendorCards.filter(({ vendorProducts }) => vendorProducts.some(product => matchesCategory(product.categoryCode, category)))
        : vendorCards;
    const selectedCategoryName = category === 'food-and-beverages'
        ? 'Food makers'
        : categories.find(([code]) => code === category)?.[1];
    const verifiedCount = vendorCards.filter(({ vendor }) => vendor.verified).length;
    const operatingLocations = new Set(vendorCards.flatMap(({ vendor }) => vendor.operatingLocations ?? []).filter(Boolean));

    return (
        <StorefrontShell>
            <section aria-labelledby="makers-title" className="border-b border-primary/10 bg-background">
                <div className="mx-auto flex max-w-[1440px] flex-col gap-5 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-12 lg:px-12 lg:py-14">
                    <div className="min-w-0">
                        <h1 id="makers-title" className="font-display text-[2.75rem] font-semibold leading-tight text-primary sm:text-[3.5rem] lg:text-[4rem]">Meet the makers</h1>
                        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-lg">Discover independent Pakistani shops and buy directly from the people behind them.</p>
                    </div>
                    <div aria-label="Marketplace shops summary" className="grid shrink-0 grid-cols-3 overflow-hidden rounded-xl border border-primary/15 bg-card sm:min-w-80 lg:min-w-96">
                        <VendorStat value={vendorCards.length} label="Live shops" />
                        <VendorStat value={verifiedCount} label="Verified" />
                        <VendorStat value={operatingLocations.size || 'PK'} label="Locations" />
                    </div>
                </div>
            </section>

            <section className="border-b border-primary/10 bg-background" aria-labelledby="vendor-category-title">
                <div className="mx-auto flex max-w-[1440px] items-center gap-4 px-5 py-3 sm:px-8 lg:px-12">
                    <h2 id="vendor-category-title" className="hidden shrink-0 text-xs font-semibold text-muted-foreground md:block">Categories</h2>
                    <nav className="vendor-category-scroll flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1.5" aria-label="Vendor categories">
                        <VendorCategoryLink href="/vendors#vendor-shops" active={!category}>All vendors</VendorCategoryLink>
                        {categories.map(([code, name]) => <VendorCategoryLink key={code} href={`/vendors?category=${encodeURIComponent(code)}#vendor-shops`} active={category === code}>{name}</VendorCategoryLink>)}
                    </nav>
                </div>
            </section>

            <section id="vendor-shops" aria-labelledby="vendor-shops-title" className="scroll-mt-64 bg-sand/25 lg:scroll-mt-40">
                <div className="mx-auto max-w-[1440px] px-5 pb-12 pt-5 sm:px-8 sm:pt-6 lg:px-12">
                    <DiscoveryLocationSummary />
                    <div className="mb-4 flex items-center justify-between gap-3">
                        <h2 id="vendor-shops-title" className="min-w-0 font-display text-2xl font-semibold leading-tight text-primary sm:text-[1.75rem]">{selectedCategoryName ?? 'All vendor shops'}</h2>
                        <span className="shrink-0 text-xs font-semibold text-muted-foreground">{visibleVendors.length} shop{visibleVendors.length === 1 ? '' : 's'}</span>
                    </div>

                    {visibleVendors.length ? (
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {visibleVendors.map(({ vendor, vendorProducts, featured, summary }) => {
                                const vendorCategories = [...new Set(vendorProducts.map(product => product.categoryName))];
                                return (
                                    <article key={vendor.id} className="vendor-shop-card group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-primary/15 bg-card shadow-[0_3px_14px_rgba(30,72,49,0.05)] transition duration-300 hover:-translate-y-1 hover:border-gold/60 hover:shadow-[0_12px_30px_rgba(30,72,49,0.12)]">
                                        <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                                            <Link href={`/vendors/${vendor.slug}`} className="flex min-w-0 flex-1 items-center gap-3 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
                                                <span className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-full border border-primary/10 bg-secondary text-primary">
                                                    {vendor.logoUrl ? <Image src={resolveCatalogAssetUrl(vendor.logoUrl)} alt="" fill unoptimized className="object-cover" sizes="44px" /> : <Store aria-hidden="true" className="size-5 stroke-[1.6]" />}
                                                </span>
                                                <div className="min-w-0"><h3 className="truncate font-display text-2xl font-semibold leading-tight text-primary group-hover:text-clay">{vendor.shopName}</h3><span className="mt-0.5 block truncate text-[0.6875rem] text-muted-foreground">{vendorCategories[0] || 'Independent maker'}</span></div>
                                            </Link>
                                            {vendor.verified ? <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#e8f4ed] px-2 py-1 text-[0.625rem] font-semibold text-primary"><BadgeCheck aria-hidden="true" className="size-3.5" />Verified</span> : null}
                                        </div>

                                        <div className="relative aspect-[2/1] overflow-hidden bg-secondary">
                                            <Link href={`/vendors/${vendor.slug}`} aria-label={`Visit ${vendor.shopName}`} className="relative block size-full">
                                                <Image src={summary.image} alt={`${featured.name} by ${vendor.shopName}`} fill unoptimized={/^https?:\/\//i.test(summary.image)} className="object-cover transition duration-500 group-hover:scale-105" sizes="(max-width:639px) 90vw, (max-width:1023px) 46vw, 31vw" />
                                                <span className="absolute inset-0 bg-gradient-to-t from-forest-deep/80 via-transparent to-transparent" />
                                                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 px-4 pb-3 text-ivory"><span className="min-w-0"><span className="block text-[0.6rem] font-semibold uppercase tracking-wide text-ivory/75">Featured find</span><span className="mt-0.5 block truncate text-sm font-medium">{featured.name}</span></span><span className="shrink-0 text-xs font-bold">{formatMoney(summary.price)}</span></span>
                                            </Link>
                                            <WishlistButton item={{ itemType: 'VENDOR', referenceId: vendor.id, name: vendor.shopName }} className="absolute right-3 top-3" />
                                        </div>

                                        <div className="flex flex-1 flex-col p-4">
                                            <p className="line-clamp-2 min-h-10 text-[0.8125rem] leading-5 text-muted-foreground">{vendor.description || `Discover ${vendor.shopName}'s original work, made and shared with care.`}</p>
                                            <div className="mt-3 flex flex-wrap gap-1.5">{vendorCategories.slice(0, 2).map(name => <span key={name} className="max-w-full truncate rounded-full bg-secondary px-2.5 py-1 text-[0.625rem] font-semibold text-primary">{name}</span>)}{vendorCategories.length > 2 ? <span className="rounded-full bg-secondary px-2.5 py-1 text-[0.625rem] font-semibold text-primary">+{vendorCategories.length - 2}</span> : null}</div>
                                            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-border pt-3 text-[0.6875rem] text-muted-foreground">
                                                <span className="inline-flex items-center gap-1"><Star aria-hidden="true" className="size-3 fill-gold text-gold" />{vendor.ratingCount ? `${vendor.ratingAverage?.toFixed(1) ?? '—'} (${vendor.ratingCount})` : 'New shop'}</span>
                                                <span>{vendorProducts.length} listing{vendorProducts.length === 1 ? '' : 's'}</span>
                                                <span className="inline-flex min-w-0 items-center gap-1"><MapPin aria-hidden="true" className="size-3 shrink-0" /><span className="truncate">{vendorCoverageLabel(vendor)}</span></span>
                                            </div>
                                            <div className="mt-auto pt-3"><Link href={`/vendors/${vendor.slug}`} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-ivory transition hover:bg-forest-deep">Visit shop <ArrowRight aria-hidden="true" className="size-4" /></Link></div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="grid min-h-80 place-items-center rounded-[1.5rem] border border-dashed border-gold/50 bg-background text-center">
                            <div className="max-w-md px-6">
                                <Store className="mx-auto size-10 text-primary/45" />
                                <h2 className="mt-4 text-2xl text-primary">No shops in this category yet</h2>
                                <p className="mt-2 text-sm leading-6 text-muted-foreground">Explore another category or browse every approved maker in the Bazar.</p>
                                <Link href="/vendors#vendor-shops" className="mt-5 inline-flex rounded-full bg-primary px-5 py-3 text-sm font-bold text-ivory">View all vendors</Link>
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </StorefrontShell>
    );
}

function VendorStat({ value, label }: { value: number | string; label: string }) {
    return (
        <div className="border-r border-border px-3 py-3 text-center last:border-r-0 sm:px-5 sm:py-4">
            <p className="font-display text-[2rem] font-semibold leading-none text-primary sm:text-4xl">{value}</p>
            <p className="mt-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{label}</p>
        </div>
    );
}

function VendorCategoryLink({ href, active, children }: { href: string; active: boolean; children: ReactNode }) {
    return (
        <Link
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`inline-flex min-h-10 shrink-0 items-center rounded-full border px-3 py-2 text-xs font-semibold transition sm:text-sm ${active ? 'border-primary bg-primary text-ivory' : 'border-border bg-[#FDF9E9] text-primary hover:border-gold hover:bg-gold/10'}`}
        >
            {children}
        </Link>
    );
}

function matchesCategory(productCode: string, selectedCode: string) {
    const product = productCode.trim().toLowerCase();
    const selected = selectedCode.trim().toLowerCase();
    return product === selected || product.startsWith(`${selected}/`);
}
