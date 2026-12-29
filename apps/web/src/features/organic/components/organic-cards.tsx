import { ArrowRight, Egg, Flower2, Leaf, Star } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { ProductCardQuickAdd } from '@/components/storefront/product-card-quick-add';
import { catalogProductSummary } from '@/features/catalog/services/marketplace-products.service';
import { WishlistButton } from '@/features/wishlist/components/wishlist-button';
import type { CatalogProduct } from '@/features/vendor-catalog/types';
import { resolveCatalogAssetUrl } from '@/lib/catalog-asset-url';
import type { OrganicBrand } from '../organic-catalog';


export function OrganicBrandCard({ brand }: { brand: OrganicBrand }) {
    const { vendor, featured } = brand;
    const image = resolveCatalogAssetUrl(vendor.bannerUrl || featured?.featuredAsset?.preview);
    const category = featured?.categoryCode.split('/').at(-1);
    const Icon = category === 'dairy-and-eggs' ? Egg : category === 'honey-and-natural-sweeteners' ? Flower2 : Leaf;
    const subtitle = vendor.description?.split('\n')[0] || vendor.categories?.join(' · ') || 'Independent organic maker';
    return <Link href={`/vendors/${vendor.slug}`} className="group block min-w-0 snap-start overflow-hidden rounded-2xl border border-[#e9dfd2] bg-[#fcf9f4] shadow-[0_3px_9px_rgba(72,50,26,0.08)] transition hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(72,50,26,0.13)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5c6e2d]">
        <div className="relative h-28 overflow-hidden bg-[#ede8da] sm:h-32"><Image src={image} alt={`${vendor.shopName} shop collection`} fill unoptimized={/^https?:\/\//.test(image)} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 48vw, 24vw" className="object-cover transition duration-300 group-hover:scale-105" /></div>
        <div className="relative flex min-h-20 items-center gap-3 px-4 pb-4 pt-3">
            <div className="absolute -top-7 left-3 grid size-14 place-items-center overflow-hidden rounded-full border-4 border-[#fcf9f4] bg-white text-[#7a9150]">
                {vendor.logoUrl ? <Image src={resolveCatalogAssetUrl(vendor.logoUrl)} alt="" fill unoptimized className="object-cover" /> : <Icon aria-hidden="true" className="size-7 stroke-[1.6]" />}
            </div>
            <div className="min-w-0 flex-1 pl-12"><p className="truncate text-sm font-bold text-[#343127] sm:text-base">{vendor.shopName}</p><p className="mt-1 line-clamp-2 text-xs leading-5 text-[#6c6253]">{subtitle}</p></div>
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-[#8b6b43]"><ArrowRight aria-hidden="true" className="size-4" /></span>
        </div>
    </Link>;
}

export function OrganicProductCard({ product }: { product: CatalogProduct }) {
    const summary = catalogProductSummary(product);
    const attributes = product.metadata.attributes ?? {};
    const unit = typeof attributes.serving_size === 'string' ? attributes.serving_size : undefined;
    const label = product.metadata.tags?.[0];
    return <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#e9dfd2] bg-[#fcf9f4] shadow-[0_3px_9px_rgba(72,50,26,0.08)] transition hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(72,50,26,0.13)]">
        <div className="relative h-32 overflow-hidden sm:h-40 bg-[#ede8da]">
            <Link href={`/products/${product.slug}`} aria-label={`View ${product.name}`} className="block size-full"><Image src={summary.image} alt={product.name} fill unoptimized={/^https?:\/\//.test(summary.image)} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 48vw, 24vw" className="object-cover transition duration-300 group-hover:scale-105" /></Link>
            {label ? <span className="absolute left-3 top-3 rounded-full bg-[#5c6e2d] px-2.5 py-1 text-xs font-semibold text-white">{label}</span> : null}
            <WishlistButton item={{ itemType: 'PRODUCT', referenceId: product.id, name: product.name }} className="absolute right-2 top-2" />
        </div>
        <div className="flex flex-1 flex-col p-3 sm:p-4">
            <Link href={`/products/${product.slug}`} className="line-clamp-2 text-sm font-semibold sm:text-base leading-5 text-[#343127] hover:text-[#5c6e2d]">{product.name}</Link>
            <Link href={`/vendors/${product.vendorSlug}`} className="mt-1 truncate text-xs sm:text-sm text-[#786b5b] hover:underline">By {product.vendorName}</Link>
            {summary.reviewCount ? <p className="mt-2 flex items-center gap-1 text-xs text-[#736655]"><Star aria-hidden="true" className="size-3.5 fill-[#e8a130] text-[#e8a130]" /><strong className="text-[#343127]">{summary.rating.toFixed(1)}</strong> ({summary.reviewCount})</p> : <p className="mt-2 text-xs text-[#867b68]">New arrival</p>}
            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3"><p className="text-sm font-bold text-[#343127]">{`PKR ${new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(summary.price)}`}{unit ? <span className="text-xs font-medium"> / {unit}</span> : null}</p><ProductCardQuickAdd product={summary} variant="organic-carousel" /></div>
        </div>
    </article>;
}
