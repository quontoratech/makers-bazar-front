'use client';

import { ArrowLeft, ArrowRight, Package } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { atlasByRoot } from '@/features/catalog/category-artwork';
import type { ShopCategoryLink } from '@/features/catalog/shop-category-links';

export function ShopCategoryNavigation({ categories, selectedCategory }: { categories: ShopCategoryLink[]; selectedCategory?: string }) {
    const navRef = useRef<HTMLElement>(null);
    const [edges, setEdges] = useState({ start: true, end: categories.length <= 1 });
    useEffect(() => {
        const nav = navRef.current;
        if (!nav) return;
        const update = () => setEdges({ start: nav.scrollLeft <= 1, end: nav.scrollLeft + nav.clientWidth >= nav.scrollWidth - 2 });
        update();
        const observer = new ResizeObserver(update);
        observer.observe(nav);
        nav.addEventListener('scroll', update, { passive: true });
        return () => { observer.disconnect(); nav.removeEventListener('scroll', update); };
    }, [categories.length]);
    function move(direction: number) {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        navRef.current?.scrollBy({ left: direction * navRef.current.clientWidth, behavior: reducedMotion ? 'instant' : 'smooth' });
    }
    return <div className="relative mx-auto -mt-16 w-full max-w-[1440px] px-6 md:-mt-20 md:px-12">
        <nav ref={navRef} aria-label="Shop categories" aria-describedby="shop-category-hint" className="scrollbar-none grid snap-x snap-mandatory grid-flow-col auto-cols-[calc((100%-1.5rem)/2)] gap-6 overflow-x-auto overscroll-x-contain pb-2 pt-1 sm:auto-cols-[calc((100%-3rem)/3)] lg:auto-cols-[calc((100%-8.75rem)/6)] lg:gap-7">
            {categories.map(category => {
                const artwork = atlasByRoot[category.slug];
                const cell = (artwork?.coverCell ?? artwork?.offset ?? 0) % 64;
                const selected = selectedCategory === category.code || selectedCategory?.startsWith(`${category.code}/`);
                return <Link key={category.code} href={category.href} aria-current={selected ? 'page' : undefined} className="group min-w-0 snap-start px-1 text-center focus-visible:outline-none">
                    <span aria-hidden="true" className={`relative mx-auto grid aspect-square w-full max-w-[168px] place-items-center overflow-hidden rounded-full bg-card ring-1 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-lg group-focus-visible:ring-2 group-focus-visible:ring-primary group-focus-visible:ring-offset-4 ${selected ? 'ring-2 ring-primary ring-offset-4 ring-offset-background' : 'ring-primary/10'}`} style={artwork ? { backgroundImage: `url(${artwork.src})`, backgroundPosition: `${(cell % 8) / 7 * 100}% ${Math.floor(cell / 8) / 7 * 100}%`, backgroundSize: '800% 800%' } : undefined}>
                        {!artwork ? <Package className="size-12 text-primary/60" /> : null}
                    </span>
                    <span className="mx-auto mt-3 inline-flex max-w-52 items-start justify-center gap-2 text-sm font-semibold leading-5 text-foreground group-hover:underline sm:text-[0.9375rem]"><span>{category.name}</span><ArrowRight aria-hidden="true" className="mt-0.5 size-4 shrink-0" /></span>
                </Link>;
            })}
        </nav>
        <div className="mt-3 flex items-center justify-between gap-4">
            <p id="shop-category-hint" className="text-xs leading-5 text-muted-foreground">Browse all {categories.length} categories <span className="hidden sm:inline">· Swipe or use the arrows</span></p>
            <div className="flex shrink-0 gap-2"><button type="button" onClick={() => move(-1)} disabled={edges.start} aria-label="Previous categories" className="grid size-10 place-items-center rounded-full border border-primary/20 bg-card text-primary transition hover:bg-secondary disabled:opacity-35"><ArrowLeft aria-hidden="true" className="size-4" /></button><button type="button" onClick={() => move(1)} disabled={edges.end} aria-label="Next categories" className="grid size-10 place-items-center rounded-full border border-primary/20 bg-card text-primary transition hover:bg-secondary disabled:opacity-35"><ArrowRight aria-hidden="true" className="size-4" /></button></div>
        </div>
    </div>;
}
