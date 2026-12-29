'use client';

import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import { useCartCount } from '../use-cart-count';

export function CartLink() {
    const count = useCartCount();
    const label = `Shopping cart, ${count} ${count === 1 ? 'item' : 'items'}`;
    return <>
        <Link data-shopping-cart href="/cart" aria-label={label} title={label} className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-[#255038] bg-[#255038] px-3 text-white shadow-sm transition hover:bg-[#193d29] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#255038]">
            <ShoppingCart aria-hidden="true" className="size-5 shrink-0 stroke-[1.8]" />
            <span aria-hidden="true" className="hidden text-xs font-semibold sm:inline">Cart</span>
            <span data-cart-count={count} aria-hidden="true" className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#fdf9ea] px-1.5 text-[11px] font-bold leading-none text-[#255038]">{count > 99 ? '99+' : count}</span>
        </Link>
        <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">{count} {count === 1 ? 'item' : 'items'} in your cart</span>
    </>;
}
