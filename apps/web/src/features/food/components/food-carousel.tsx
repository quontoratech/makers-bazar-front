'use client';

import { ChevronLeft, ChevronRight, MapPin, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';

export function FoodCarousel({
    id,
    title,
    subtitle,
    location,
    actionLabel,
    actionHref,
    children,
}: {
    id: string;
    title: string;
    subtitle: string;
    location?: string;
    actionLabel: string;
    actionHref: string;
    children: ReactNode;
}) {
    const trackRef = useRef<HTMLDivElement>(null);
    const [canPrevious, setCanPrevious] = useState(false);
    const [canNext, setCanNext] = useState(false);

    const updateControls = useCallback(() => {
        const track = trackRef.current;
        if (!track) return;
        setCanPrevious(track.scrollLeft > 2);
        setCanNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 2);
    }, []);

    useEffect(() => {
        updateControls();
        const track = trackRef.current;
        if (!track) return;
        const observer = new ResizeObserver(updateControls);
        observer.observe(track);
        const firstCard = track.firstElementChild;
        if (firstCard) observer.observe(firstCard);
        track.addEventListener('scroll', updateControls, { passive: true });
        return () => {
            observer.disconnect();
            track.removeEventListener('scroll', updateControls);
        };
    }, [updateControls, children]);

    function move(direction: -1 | 1) {
        const track = trackRef.current;
        const firstCard = track?.firstElementChild;
        if (!track || !firstCard) return;
        const cardWidth = firstCard.getBoundingClientRect().width;
        const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
        track.scrollBy({ left: direction * (cardWidth + gap), behavior: 'smooth' });
    }

    return <section id={id} className="mx-auto w-full max-w-[1350px] px-6 py-6 md:px-12 md:py-8" aria-labelledby={`${id}-title`}>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4 sm:mb-6">
            <div>
                <div className="flex flex-wrap items-center gap-3">
                    <h2 id={`${id}-title`} className="font-display text-[2.75rem] font-semibold leading-[0.98] tracking-[-0.025em] text-[#4a281b] md:text-[3.75rem]">{title}</h2>
                    {location ? <span className="inline-flex items-center gap-1 rounded-full bg-[#f8eee5] px-3 py-1 text-xs font-semibold text-[#6b3b28] sm:text-sm"><MapPin className="size-4 fill-[#8c4a2d] text-[#8c4a2d]" />{location}</span> : null}
                </div>
                <p className="mt-3 max-w-2xl text-[1.05rem] leading-relaxed text-[#55453b] md:text-[1.15rem]">{subtitle}</p>
            </div>
            <div className="flex items-center gap-2">
                {(canPrevious || canNext) ? <div className="flex gap-1.5" aria-label={`${title} carousel controls`}>
                    <button type="button" onClick={() => move(-1)} disabled={!canPrevious} aria-label={`Previous ${title}`} className="grid size-9 place-items-center rounded-full border border-[#e4d1c1] bg-canvas text-[#4a281b] disabled:opacity-40"><ChevronLeft className="size-4" /></button>
                    <button type="button" onClick={() => move(1)} disabled={!canNext} aria-label={`Next ${title}`} className="grid size-9 place-items-center rounded-full border border-[#e4d1c1] bg-canvas text-[#4a281b] disabled:opacity-40"><ChevronRight className="size-4" /></button>
                </div> : null}
                <Link href={actionHref} className="inline-flex items-center gap-2 whitespace-nowrap text-sm font-semibold text-[#4a281b] hover:underline md:text-base">{actionLabel}<ArrowRight className="size-4" /></Link>
            </div>
        </div>
        <div ref={trackRef} className="scrollbar-none flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-3" aria-label={`${title} items`}>
            {children}
        </div>
    </section>;
}
