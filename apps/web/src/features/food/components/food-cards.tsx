import type { ProductSummary } from '@marketplace/contracts';
import { Star } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { ProductCardQuickAdd } from '@/components/storefront/product-card-quick-add';
import { WishlistButton } from '@/features/wishlist/components/wishlist-button';

const cardWidth = 'w-[min(83vw,350px)] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-3rem)/4)]';

function money(amount: number) {
    return `PKR ${new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(amount)}`;
}

export function FoodBrandCard({ brand, product }: { brand: string; product: ProductSummary }) {
    const referenceId = product.id.startsWith('live-') ? product.id.slice(5) : undefined;
    return <article className={`${cardWidth} group overflow-hidden rounded-2xl border border-[#f0e2d8] bg-canvas shadow-[0_6px_20px_rgba(91,48,27,0.08)]`}>
        <div className="relative h-40 overflow-hidden bg-[#f4e9de]">
            <Link href={`/products/${product.slug}`} aria-label={`Explore ${brand}`} className="block size-full">
                <Image src={product.image} alt={`${product.name} from ${brand}`} fill unoptimized={/^https?:\/\//i.test(product.image)} className="object-cover transition duration-500 group-hover:scale-105" sizes="(max-width: 640px) 83vw, (max-width: 1024px) 48vw, 24vw" />
            </Link>
            {referenceId ? <WishlistButton item={{ itemType: 'PRODUCT', referenceId, name: product.name }} className="absolute right-3 top-3 bg-[#4a281b]/35 text-white hover:text-white" /> : null}
        </div>
        <div className="relative min-h-[128px] px-4 pb-4 pt-3">
            <div className="absolute -top-10 left-4 grid size-20 place-items-center overflow-hidden rounded-full border-4 border-white bg-[#fae8d9] px-2 text-center font-display text-base font-semibold leading-4 text-[#4a281b] shadow-sm">{brand}</div>
            <div className="pl-[5.5rem]">
                <Link href={`/products/${product.slug}`} className="block truncate font-display text-[1.2rem] font-semibold leading-tight text-[#30251f] hover:text-[#8c4a2d]">{brand}</Link>
                {product.reviewCount ? <p className="mt-1 flex items-center gap-1 text-sm text-[#5c4a3e]"><Star className="size-4 fill-[#f3a12b] text-[#f3a12b]" /><strong>{product.rating.toFixed(1)}</strong><span className="text-[#776d64]">({product.reviewCount})</span></p> : <p className="mt-1 text-xs text-[#8b7769]">New food brand</p>}
            </div>
            <p className="mt-4 truncate text-center text-sm text-[#594b42]">{[product.category, product.location].filter(Boolean).join(' · ')}</p>
        </div>
    </article>;
}

export function FoodProductCard({ product, brand, isNew = false }: { product: ProductSummary; brand?: string; isNew?: boolean }) {
    const referenceId = product.id.startsWith('live-') ? product.id.slice(5) : undefined;
    const badge = product.badge || (isNew ? 'New' : undefined);
    return <article className={`${cardWidth} group overflow-hidden rounded-2xl border border-[#f0e2d8] bg-canvas shadow-[0_6px_20px_rgba(91,48,27,0.08)]`}>
        <div className="relative h-40 overflow-hidden bg-[#f4e9de]">
            <Link href={`/products/${product.slug}`} aria-label={`View ${product.name}`} className="block size-full">
                <Image src={product.image} alt={product.name} fill unoptimized={/^https?:\/\//i.test(product.image)} className="object-cover transition duration-500 group-hover:scale-105" sizes="(max-width: 640px) 83vw, (max-width: 1024px) 48vw, 24vw" />
            </Link>
            {badge ? <span className="absolute left-3 top-3 rounded-full bg-[#f0a244] px-3 py-1 text-xs font-bold text-white">{badge}</span> : null}
            {referenceId ? <WishlistButton item={{ itemType: 'PRODUCT', referenceId, name: product.name }} className="absolute right-3 top-3 bg-[#4a281b]/35 text-white hover:text-white" /> : null}
        </div>
        <div className="flex min-h-[166px] flex-col px-4 pb-4 pt-3">
            <Link href={`/products/${product.slug}`} className="line-clamp-2 min-h-10 font-display text-[1.05rem] font-semibold leading-5 text-[#30251f] hover:text-[#8c4a2d]">{product.name}</Link>
            <Link href={`/vendors/${product.vendorSlug}`} className="mt-1 line-clamp-1 text-sm text-[#776960] hover:underline">By {brand || product.vendor}</Link>
            {product.reviewCount ? <p className="mt-2 flex items-center gap-1 text-sm text-[#55483e]"><Star className="size-4 fill-[#f3a12b] text-[#f3a12b]" /><strong>{product.rating.toFixed(1)}</strong><span className="text-[#8b7a70]">({product.reviewCount})</span></p> : <span className="mt-2 text-xs text-[#8b7a70]">New arrival</span>}
            <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                <span className="text-base font-bold text-[#30251f]">{money(product.price)}</span>
                <ProductCardQuickAdd product={product} variant="food-carousel" />
            </div>
        </div>
    </article>;
}
