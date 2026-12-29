'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { Children, type KeyboardEvent, type ReactNode, useCallback, useEffect, useRef, useState } from 'react';

export function DiscoveryCarousel({ id, eyebrow, title, copy, href, action, children }: {
    id: string; eyebrow: string; title: string; copy?: string; href: string; action: string; children: ReactNode;
}) {
    const trackRef = useRef<HTMLDivElement>(null);
    const [canPrevious, setCanPrevious] = useState(false);
    const [canNext, setCanNext] = useState(false);
    const updateControls = useCallback(() => {
        const track = trackRef.current;
        if (!track) return;
        setCanPrevious(track.scrollLeft > 3);
        setCanNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 3);
    }, []);
    useEffect(() => {
        const track = trackRef.current;
        if (!track) return;
        updateControls();
        const observer = new ResizeObserver(updateControls);
        observer.observe(track);
        if (track.firstElementChild) observer.observe(track.firstElementChild);
        track.addEventListener('scroll', updateControls, { passive: true });
        return () => { observer.disconnect(); track.removeEventListener('scroll', updateControls); };
    }, [children, updateControls]);
    function move(direction: -1 | 1) {
        const track = trackRef.current;
        const first = track?.firstElementChild;
        if (!track || !first) return;
        const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
        track.scrollBy({ left: direction * (first.getBoundingClientRect().width + gap), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    }
    function keyDown(event: KeyboardEvent<HTMLDivElement>) {
        if (event.target !== event.currentTarget || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault(); move(event.key === 'ArrowLeft' ? -1 : 1);
    }
    return <div data-discovery-carousel={id}>
        <div className="mb-6 flex flex-col gap-4 md:mb-8 md:flex-row md:items-end md:justify-between">
            <div className="max-w-3xl"><p className="eyebrow">{eyebrow}</p><h2 id={`${id}-title`} className="mt-2 text-[2.75rem] font-medium leading-[0.98] tracking-[-0.025em] text-primary md:text-[3.75rem]">{title}</h2>{copy ? <p className="mt-2.5 text-[1.05rem] text-muted-foreground md:text-[1.15rem]">{copy}</p> : null}</div>
            <div className="flex flex-wrap items-center gap-3"><Link href={href} className="mr-1 text-sm font-semibold text-primary hover:underline">{action} →</Link>{Children.count(children) > 1 ? <div className="flex gap-2"><button type="button" onClick={() => move(-1)} disabled={!canPrevious} aria-label={`Previous ${id}`} aria-controls={`${id}-track`} className="grid size-11 place-items-center rounded-full border border-primary/25 text-primary transition hover:bg-primary hover:text-ivory disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-primary"><ChevronLeft aria-hidden="true" className="size-4" /></button><button type="button" onClick={() => move(1)} disabled={!canNext} aria-label={`Next ${id}`} aria-controls={`${id}-track`} className="grid size-11 place-items-center rounded-full border border-primary/25 text-primary transition hover:bg-primary hover:text-ivory disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-primary"><ChevronRight aria-hidden="true" className="size-4" /></button></div> : null}</div>
        </div>
        <div ref={trackRef} id={`${id}-track`} role="region" aria-labelledby={`${id}-title`} aria-roledescription="carousel" tabIndex={0} onKeyDown={keyDown} className="[scrollbar-width:none] [&::-webkit-scrollbar]:hidden grid auto-cols-[86%] grid-flow-col gap-5 overflow-x-auto overscroll-x-contain scroll-smooth snap-x snap-mandatory pb-4 pt-1 outline-none focus-visible:ring-2 focus-visible:ring-primary/30 sm:auto-cols-[calc((100%-1.25rem)/2)] lg:auto-cols-[calc((100%-2.5rem)/3)]">
            {children}
        </div>
    </div>;
}
