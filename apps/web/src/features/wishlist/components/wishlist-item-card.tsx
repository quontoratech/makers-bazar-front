import { ArrowUpRight, Store, Trash2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { resolveCatalogAssetUrl } from '@/lib/catalog-asset-url';
import { formatMoney } from '@/lib/format';
import { MarketplaceWishlistItem } from '../types';

export function wishlistItemHref(item: MarketplaceWishlistItem) {
    return item.itemType === 'VENDOR' ? `/vendors/${item.slug}` : `/products/${item.slug}`;
}

export function WishlistItemCard({ item, onRemove }: { item: MarketplaceWishlistItem; onRemove?: () => void }) {
    const image = item.image ? resolveCatalogAssetUrl(item.image) : undefined;
    const priceDropped = item.price != null && item.compareAtPrice != null && item.compareAtPrice > item.price;

    return (
        <article className="group min-w-0 overflow-hidden rounded-lg border border-[#dce5dd] bg-canvas shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
            <div className="relative aspect-[4/5] overflow-hidden bg-[#f1f3ee]">
                <Link href={wishlistItemHref(item)} className="relative grid size-full place-items-center" aria-label={`View ${item.name}`}>
                    {image ? <Image src={image} alt={item.name} fill unoptimized={/^https?:\/\//i.test(image)} className="object-cover transition duration-300 group-hover:scale-[1.03]" sizes="(max-width: 640px) 45vw, (max-width: 1280px) 28vw, 18vw" /> : <Store className="size-10 text-[#8b9b95]" />}
                </Link>
                {priceDropped ? <span className="absolute left-2 top-2 rounded bg-[#b65336] px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white">Price drop</span> : null}
                {onRemove ? <button type="button" onClick={onRemove} className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-canvas/95 text-[#8c3a18] shadow-sm hover:bg-[#fff0ed]" aria-label={`Remove ${item.name}`} title="Remove from this list"><Trash2 className="size-4" /></button> : null}
            </div>
            <div className="p-3">
                <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-[#718079]">{item.vendorName || item.category || item.itemType.toLowerCase()}</p>
                <Link href={wishlistItemHref(item)} className="mt-1 block min-h-10 line-clamp-2 text-sm font-semibold leading-5 text-[#263830] group-hover:text-[#8c3a18]">{item.name}</Link>
                {item.price != null ? <div className="mt-2 flex flex-wrap items-baseline gap-1.5"><span className="text-base font-bold text-[#b65336]">{formatMoney(item.price / 100)}</span>{priceDropped ? <span className="text-xs text-[#819087] line-through">{formatMoney(item.compareAtPrice! / 100)}</span> : null}</div> : <p className="mt-2 text-xs font-medium text-[#718079]">{item.itemType === 'VENDOR' ? 'Vendor shop' : item.itemType.toLowerCase()}</p>}
                <Link href={wishlistItemHref(item)} className="mt-3 flex h-8 items-center justify-center gap-1 rounded-md border border-[#bfcfc3] text-xs font-bold text-[#255038] transition hover:bg-[#255038] hover:text-white">View item <ArrowUpRight className="size-3.5" /></Link>
            </div>
        </article>
    );
}
