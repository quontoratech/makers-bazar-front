import { ArrowRight, Sparkles, Star, Store } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { catalogProductSummary, getMarketplaceVendors } from '@/features/catalog/services/marketplace-products.service';
import { WishlistButton } from '@/features/wishlist/components/wishlist-button';
import { resolveCatalogAssetUrl } from '@/lib/catalog-asset-url';
import { DigitalProductActions } from './digital-product-actions';
import { getDigitalHomepageData } from '../digital-homepage.server';

export async function TrendingDigitalProducts() {
    const [{ products, settings }, vendors] = await Promise.all([
        getDigitalHomepageData(), getMarketplaceVendors(),
    ]);
    if (!settings.trendingEnabled) return null;
    const byId = new Map(products.map(product => [product.id, product]));
    const featured = settings.trendingProductIds.flatMap(id => { const product = byId.get(id); return product ? [product] : []; });
    if (!featured.length) return null;
    const vendorById = new Map(vendors.map(vendor => [vendor.id, vendor]));

    return <section id="trending-digital-products" aria-labelledby="trending-digital-title" className="mx-auto w-full max-w-[1440px] px-5 pb-10 pt-3 sm:px-6 md:pb-14 md:pt-5">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div><div className="relative inline-block"><h2 id="trending-digital-title" className="font-display text-[2.25rem] font-semibold leading-tight tracking-[-0.025em] text-[#272c2a] md:text-[2.75rem]">Trending this week</h2><svg aria-hidden="true" viewBox="0 0 38 37" fill="none" className="absolute -right-10 -top-2 size-9 text-[#ee8c75]"><path d="m8 16 5-12M18 22 31 11M23 32l12-1" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg></div><p className="mt-2 text-sm leading-6 text-[#343936] md:text-base">Fresh digital downloads from our creative community.</p></div>
            <Link href="/shop?type=digital#products" className="inline-flex items-center gap-3 text-sm font-semibold text-[#c96d57] hover:underline">View all digital products <ArrowRight aria-hidden="true" className="size-5" /></Link>
        </div>

        {featured.length ? <div aria-label="Trending digital downloads" className="grid auto-cols-[88%] grid-flow-col gap-4 overflow-x-auto pb-3 snap-x snap-mandatory sm:auto-cols-auto sm:grid-flow-row sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4">
            {featured.map(product => {
                const summary = catalogProductSummary(product);
                const vendor = vendorById.get(product.vendorProfileId);
                const previewImage = resolveCatalogAssetUrl(product.assets.find(asset => asset.id !== product.featuredAsset?.id)?.preview ?? product.featuredAsset?.preview);
                const ebook = product.categoryCode.endsWith('/e-books');
                const badge = ebook ? 'E-book' : product.categoryCode.endsWith('/business-templates') ? 'Toolkit' : product.categoryCode.endsWith('/social-media-templates') ? 'Template' : 'New';
                return <article key={product.id} className="digital-download-card group min-w-0 snap-start overflow-hidden rounded-[1.25rem] border border-[#ebdcd0] bg-[#fff9f3] shadow-[0_3px_8px_rgba(95,63,40,0.07)] transition-shadow hover:shadow-[0_8px_24px_rgba(95,63,40,0.13)]">
                    <div className="relative aspect-[1.55] overflow-hidden bg-[#ebd9cf]">
                        <Link href={`/products/${product.slug}`} aria-label={`View ${product.name}`} className="relative block size-full"><Image src={summary.image} alt={product.name} fill unoptimized={/^https?:/.test(summary.image)} sizes="(max-width: 639px) 88vw, (max-width: 1023px) 48vw, 25vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.035] motion-reduce:transform-none" /></Link>
                        <span className={`absolute left-3 top-3 rounded-full px-3 py-1.5 text-xs font-semibold text-white ${badge === 'E-book' || badge === 'Template' ? 'bg-[#a487bf]' : 'bg-[#ee8c75]'}`}>{badge}</span>
                        <WishlistButton item={{ itemType: 'PRODUCT', referenceId: product.id, name: product.name }} className="absolute right-3 top-3 bg-[#fffaf4]/90 text-[#263d46] shadow-none" />
                    </div>
                    <div className="p-3.5 sm:p-4">
                        <h3 style={{ fontFamily: '"DM Sans", Arial, sans-serif' }} className="min-h-10 text-base font-bold leading-5 text-[#282d2c]"><Link href={`/products/${product.slug}`} className="line-clamp-2 hover:text-[#c96d57]">{product.name}</Link></h3>
                        <div className="mt-2 flex items-center gap-2.5"><Link href={`/vendors/${product.vendorSlug}`} aria-label={`Visit ${product.vendorName}`} className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full border border-[#e1d4c6] bg-[#efe3d8] text-[#6b6c56]">{vendor?.logoUrl ? <Image src={vendor.logoUrl} alt="" fill unoptimized className="object-cover" /> : <Store aria-hidden="true" className="size-4" />}</Link><div className="min-w-0"><Link href={`/vendors/${product.vendorSlug}`} className="block truncate text-xs text-[#776f64] hover:underline">By {product.vendorName}</Link>{product.ratingCount && product.ratingAverage ? <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-[#343936]"><Star aria-hidden="true" className="size-3.5 fill-[#edab39] text-[#edab39]" />{product.ratingAverage.toFixed(1)}<span className="font-normal text-[#776f64]">({product.ratingCount})</span></p> : <p className="mt-1 flex items-center gap-1 text-[0.6875rem] text-[#827362]"><Sparkles aria-hidden="true" className="size-3" />New download</p>}</div></div>
                        <p className="mb-3 mt-4 text-xl font-bold leading-6 tracking-tight text-[#292f2e]">PKR {new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(summary.price)}</p>
                        <DigitalProductActions product={summary} previewImage={previewImage} />
                    </div>
                </article>;
            })}
        </div> : <p className="rounded-2xl border border-[#ebdcd0] bg-[#fff9f3] p-6 text-sm text-[#776f64]">New digital downloads will appear here when published.</p>}
        <p className="mt-3 text-[0.6875rem] leading-5 text-[#82776b]">Add to library places the product in your basket. Paid downloads unlock in your account after payment confirmation.</p>
    </section>;
}
