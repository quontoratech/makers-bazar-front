'use client';

import { ArrowRight, Clock3, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { ProductSummary } from '@marketplace/contracts';
import { readRecentlyViewedProductIds, RECENT_PRODUCTS_EVENT, RECENT_PRODUCTS_KEY } from '../recent-products';

export function DigitalRecentProducts({ products, mode, fallbackProducts }: { products: ProductSummary[]; mode: 'RECENTLY_VIEWED' | 'CURATED'; fallbackProducts?: ProductSummary[] }) {
    const [viewedIds, setViewedIds] = useState<string[]>([]);
    useEffect(() => {
        const update = () => setViewedIds(readRecentlyViewedProductIds());
        const storage = (event: StorageEvent) => { if (event.key === RECENT_PRODUCTS_KEY || event.key === null) update(); };
        update(); window.addEventListener(RECENT_PRODUCTS_EVENT, update); window.addEventListener('storage', storage);
        return () => { window.removeEventListener(RECENT_PRODUCTS_EVENT, update); window.removeEventListener('storage', storage); };
    }, []);
    const byId = new Map(products.map(product => [product.id.replace(/^live-/, ''), product]));
    const history = mode === 'RECENTLY_VIEWED' ? viewedIds.flatMap(id => byId.has(id) ? [byId.get(id)!] : []).slice(0, 3) : [];
    const displayed = history.length ? history : (fallbackProducts ?? products).slice(0, 3);
    if (!displayed.length) return null;
    const label = history.length ? 'Recently viewed' : 'Selected for you';
    const Icon = history.length ? Clock3 : Sparkles;

    return <section aria-label={label} className="digital-recent-products mb-6 rounded-[1.5rem] border border-[#efdfd2] bg-[#fff8f1] px-5 py-4 shadow-[0_3px_8px_rgba(95,63,40,0.06)] md:flex md:items-center md:gap-5 md:px-6">
        <h2 style={{ fontFamily: '"DM Sans", Arial, sans-serif' }} className="flex shrink-0 items-center gap-3 text-sm font-bold leading-6 text-[#2e3331] md:mr-1 md:w-[195px] md:text-base"><Icon aria-hidden="true" className="size-6 shrink-0 stroke-[1.8]" />{label}</h2>
        <div className="mt-3 flex min-w-0 flex-1 gap-5 overflow-x-auto pb-1 md:mt-0 md:border-l md:border-[#e9c9b7] md:pl-5">
            {displayed.map(product => <Link key={product.id} href={`/products/${product.slug}`} className="group flex min-w-[240px] flex-1 items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c7715b] lg:min-w-0"><img src={product.image} alt="" loading="lazy" className="h-[66px] w-[88px] shrink-0 rounded-lg object-cover lg:h-[70px] lg:w-[108px]" /><span className="min-w-0"><span className="line-clamp-2 text-xs font-semibold leading-5 text-[#343936] group-hover:text-[#bd6e58] lg:text-sm">{product.name}</span><span className="mt-0.5 block text-sm font-bold text-[#272e2d]">PKR {new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(product.price)}</span></span></Link>)}
        </div>
        <Link href="/shop?type=digital#products" aria-label="Browse all digital products" className="mt-3 inline-grid size-10 shrink-0 place-items-center rounded-full border border-[#eee0d4] bg-[#fffbf6] text-[#343936] shadow-sm transition hover:bg-[#f6e8dc] md:mt-0"><ArrowRight aria-hidden="true" className="size-5" /></Link>
    </section>;
}
