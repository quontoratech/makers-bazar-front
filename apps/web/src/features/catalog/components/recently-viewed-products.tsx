'use client';

import { ArrowRight, Clock3, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { ProductSummary } from '@marketplace/contracts';
import { ProductCard } from '@/components/storefront/product-card';
import { clearRecentlyViewedProducts, readRecentlyViewedProductIds, RECENT_PRODUCTS_EVENT, RECENT_PRODUCTS_KEY, selectRecentlyViewedProducts } from '../recently-viewed';

export function RecentlyViewedProducts({ products, excludeProductId, fullPage = false, compact = false }: { products: ProductSummary[]; excludeProductId?: string; fullPage?: boolean; compact?: boolean }) {
    const [ids, setIds] = useState<string[]>([]);
    const [ready, setReady] = useState(false);
    const [notice, setNotice] = useState('');
    useEffect(() => {
        const update = () => { setIds(readRecentlyViewedProductIds()); setReady(true); };
        const storage = (event: StorageEvent) => { if (event.key === RECENT_PRODUCTS_KEY || event.key === null) update(); };
        update();
        window.addEventListener(RECENT_PRODUCTS_EVENT, update);
        window.addEventListener('storage', storage);
        window.addEventListener('pageshow', update);
        window.addEventListener('focus', update);
        return () => {
            window.removeEventListener(RECENT_PRODUCTS_EVENT, update);
            window.removeEventListener('storage', storage);
            window.removeEventListener('pageshow', update);
            window.removeEventListener('focus', update);
        };
    }, []);
    const displayed = selectRecentlyViewedProducts(products, ids, excludeProductId, fullPage ? 24 : 4);
    if (!fullPage && !displayed.length && !notice) return null;
    const Heading = fullPage ? 'h1' : 'h2';
    function clear() {
        if (clearRecentlyViewedProducts()) { setIds([]); setNotice('Your browsing history has been cleared.'); }
        else setNotice('Unable to clear history in this browser. Please try again.');
    }
    return <section aria-labelledby="recently-viewed-title" className={`scroll-mt-64 border-t border-primary/10 bg-sand/25 lg:scroll-mt-40 ${compact ? 'py-4 sm:py-5' : 'py-8 sm:py-10'}`} data-recently-viewed>
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <div className={`flex flex-wrap items-end justify-between ${compact ? 'mb-2.5 gap-2' : 'mb-5 gap-4'}`}>
                <div className="min-w-0"><p className={`inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-clay ${compact ? 'mb-1' : 'mb-2'}`}><Clock3 aria-hidden="true" className="size-4" />Pick up where you left off</p><Heading id="recently-viewed-title" className="font-display text-3xl font-semibold leading-tight text-primary sm:text-4xl">Recently viewed products</Heading><p className={`${compact ? 'mt-1' : 'mt-2'} text-sm leading-6 text-muted-foreground`}>Your latest finds, most recent first. Saved in this browser.</p></div>
                <div className="flex flex-wrap items-center gap-4">{ids.length ? <button type="button" onClick={clear} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-primary/20 px-4 text-sm font-semibold text-primary hover:bg-primary/5"><Trash2 aria-hidden="true" className="size-4" />Clear history</button> : null}{!fullPage && displayed.length ? <Link href="/recently-viewed" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline">View all<ArrowRight aria-hidden="true" className="size-4" /></Link> : null}</div>
            </div>
            {notice ? <p role="status" className="mb-4 text-sm leading-6 text-primary">{notice}</p> : null}
            {!ready && fullPage ? <p role="status" className="py-10 text-center text-sm text-muted-foreground">Loading your recently viewed products…</p> : displayed.length ? <div className={`grid grid-cols-2 gap-x-3 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 ${compact ? 'gap-y-3' : 'gap-y-6'}`}>{displayed.map(product => <ProductCard key={product.id} product={product} showQuickAdd={false} />)}</div> : fullPage ? <div className="rounded-2xl border border-dashed border-primary/20 bg-card px-5 py-10 text-center"><Clock3 aria-hidden="true" className="mx-auto size-9 text-primary/50" /><h2 className="mt-4 font-display text-2xl font-semibold text-primary">{ids.length ? 'Your viewed products are currently unavailable' : 'Nothing viewed yet'}</h2><p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">{ids.length ? 'Available products will appear here when they can be shown for your selected location.' : 'Open a product to explore its details. You can find it here when you come back.'}</p><Link href="/shop" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-ivory">Explore products<ArrowRight aria-hidden="true" className="size-4" /></Link></div> : null}
        </div>
    </section>;
}
