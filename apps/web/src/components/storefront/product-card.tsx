import { ArrowUpRight, Star } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { ProductSummary } from '@marketplace/contracts';
import { WishlistButton } from '@/features/wishlist/components/wishlist-button';
import { ProductCardQuickAdd } from './product-card-quick-add';

function formatProductPrice(amount: number) {
    return `PKR ${new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(amount)}`;
}

export function ProductCard({ product, showQuickAdd = true, mediaClassName = 'aspect-[4/5]', compactContent = false }: { product: ProductSummary; showQuickAdd?: boolean; mediaClassName?: string; compactContent?: boolean }) {
    const referenceId = product.id.startsWith('live-') ? product.id.slice(5) : undefined;
    const wishlistType = product.type === 'SERVICE' ? 'SERVICE' : ['WORKSHOP', 'EXPERIENCE', 'EVENT', 'TICKET'].includes(product.type) ? 'WORKSHOP' : 'PRODUCT';
    const shippable = ['PHYSICAL', 'PERISHABLE'].includes(product.type);
    const discount = product.compareAtPrice && product.compareAtPrice > product.price
        ? Math.round((1 - product.price / product.compareAtPrice) * 100) : 0;
    return <article className="product-card group flex min-w-0 snap-start flex-col overflow-hidden rounded-2xl border border-primary/10 bg-card p-2 shadow-[0_2px_9px_rgba(30,72,49,0.04)] transition duration-300 hover:-translate-y-1 hover:border-gold/50 hover:shadow-[0_12px_30px_rgba(30,72,49,0.14)] focus-within:shadow-[0_12px_30px_rgba(30,72,49,0.14)] sm:p-2.5">
        <div className={`relative overflow-hidden rounded-xl bg-muted ${mediaClassName}`}>
            <Link href={`/products/${product.slug}`} aria-label={`View ${product.name}`} className="relative block size-full">
                <Image src={product.image} alt={product.name} fill unoptimized={/^https?:\/\//i.test(product.image)} className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 22vw" />
            </Link>
            {discount ? <span className="absolute left-2 top-2 rounded-md bg-clay px-2 py-1 text-xs font-bold text-ivory">−{discount}%</span> : product.badge ? <span className="absolute left-2 top-2 max-w-[70%] truncate rounded-full bg-clay px-2.5 py-1.5 text-[0.6rem] font-semibold uppercase leading-none tracking-wide text-ivory">{product.badge}</span> : null}
            {referenceId ? <WishlistButton item={{ itemType: wishlistType, referenceId, name: product.name }} className="absolute right-2 top-2 rounded-full bg-background/90 text-primary" /> : null}
        </div>
        <div className={`flex flex-1 flex-col px-1 pb-1 sm:px-2 sm:pb-2 ${compactContent ? 'pt-2' : 'pt-3'}`}>
            <Link href={`/vendors/${product.vendorSlug}`} className="truncate text-[0.62rem] font-semibold uppercase tracking-[0.1em] text-clay hover:underline">By {product.vendor}</Link>
            <Link href={`/products/${product.slug}`} className={`mt-1 line-clamp-2 font-display text-[1.05rem] font-semibold leading-5 text-foreground hover:text-primary ${compactContent ? '' : 'min-h-[2.5rem]'}`}>{product.name}</Link>
            <div className={`flex flex-wrap items-center gap-2 text-xs text-muted-foreground ${compactContent ? 'mt-1.5' : 'mt-2'}`}>
                <span className="max-w-full truncate rounded-md bg-sand/70 px-2 py-1">{product.category}</span>
                {product.reviewCount ? <span className="inline-flex items-center gap-1"><Star aria-hidden="true" className="size-3.5 fill-gold text-gold" />{product.rating.toFixed(1)} ({product.reviewCount})</span> : null}
            </div>
            <div className={`mt-auto flex flex-wrap items-end justify-between gap-2 ${compactContent ? 'pt-2' : 'pt-3'}`}>
                <div><span className="block text-sm font-bold text-primary sm:text-base">{formatProductPrice(product.price)}</span>{discount ? <span className="block text-xs text-muted-foreground line-through">{formatProductPrice(product.compareAtPrice!)}</span> : null}</div>
                {showQuickAdd && shippable ? <ProductCardQuickAdd product={product} variant="compact" /> : <Link href={`/products/${product.slug}`} aria-label={`Explore ${product.name}`} className="grid size-9 place-items-center rounded-full border border-primary/20 text-primary hover:bg-primary hover:text-ivory"><ArrowUpRight className="size-4" /></Link>}
            </div>
        </div>
    </article>;
}
