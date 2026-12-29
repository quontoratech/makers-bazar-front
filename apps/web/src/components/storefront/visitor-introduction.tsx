'use client';

import { ArrowRight, Search, ShoppingBag, Store, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { dismissVisitorIntroduction, hasSeenVisitorIntroduction, visitorIntroductionEligible } from '@/features/storefront/visitor-introduction';

const steps = [
    { icon: Search, title: 'Discover your kind of find', description: 'Search or browse categories, and choose your city to see what’s available for you.' },
    { icon: Store, title: 'Meet the maker', description: 'Explore each maker’s shop, listing details and reviews to find your favourites.' },
    { icon: ShoppingBag, title: 'Make it yours', description: 'Add products to your cart and check out, or follow the listing to book a service, workshop or experience.' },
];

export function VisitorIntroduction() {
    const pathname = usePathname();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const [open, setOpen] = useState(false);

    useEffect(() => { setOpen(visitorIntroductionEligible(pathname) && !hasSeenVisitorIntroduction()); }, [pathname]);
    useEffect(() => {
        if (!open || !dialogRef.current) return;
        const dialog = dialogRef.current;
        const previousOverflow = document.body.style.overflow;
        const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        document.body.style.overflow = 'hidden';
        dialog.showModal();
        titleRef.current?.focus({ preventScroll: true });
        return () => {
            if (dialog.open) dialog.close();
            document.body.style.overflow = previousOverflow;
            if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
        };
    }, [open]);

    function dismiss() { dismissVisitorIntroduction(); setOpen(false); }
    function keepFocusInside(event: KeyboardEvent<HTMLDialogElement>) {
        if (event.key !== 'Tab') return;
        const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]'));
        const first = controls[0], last = controls.at(-1);
        if (event.shiftKey && (document.activeElement === first || !controls.includes(document.activeElement as HTMLElement))) {
            event.preventDefault(); last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault(); first?.focus();
        }
    }

    return <dialog ref={dialogRef} data-visitor-introduction onKeyDown={keepFocusInside} aria-labelledby="visitor-introduction-title" aria-describedby="visitor-introduction-description" onCancel={event => { event.preventDefault(); dismiss(); }} className="makers-theme fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-2xl border border-primary/15 bg-card p-0 text-foreground shadow-[0_24px_80px_rgba(20,40,31,0.25)] backdrop:bg-[#203a2b]/50 backdrop:backdrop-blur-[2px]">
        <div className="flex max-h-[calc(100dvh-2rem)] flex-col">
            <header className="flex shrink-0 items-start justify-between gap-3 px-6 pt-6 sm:px-8 sm:pt-8">
                <div className="min-w-0"><p className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-clay">Nice to meet you</p><h2 ref={titleRef} id="visitor-introduction-title" tabIndex={-1} className="mt-2 font-display text-3xl leading-tight text-primary outline-none sm:text-4xl">Welcome to<br />The Makers Bazar</h2></div>
                <button type="button" onClick={dismiss} aria-label="Close introduction" className="grid size-10 shrink-0 place-items-center rounded-full border border-primary/20 text-primary transition hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"><X aria-hidden="true" className="size-5" /></button>
            </header>
            <div className="min-h-0 space-y-5 overflow-y-auto overscroll-contain px-6 pb-6 pt-4 sm:px-8">
                <p id="visitor-introduction-description" className="text-sm leading-6 text-muted-foreground">Discover original products, food, digital finds, services and experiences from independent makers across Pakistan.</p>
                <ol className="space-y-4">{steps.map(({ icon: Icon, title, description }, index) => <li key={title} className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/[0.07] text-primary"><Icon aria-hidden="true" className="size-5" /></span><div className="min-w-0"><p className="text-sm font-bold text-primary"><span className="sr-only">Step {index + 1}: </span>{title}</p><p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p></div></li>)}</ol>
            </div>
            <footer className="grid shrink-0 gap-3 border-t border-primary/15 px-6 py-5 sm:grid-cols-2 sm:px-8">
                <button type="button" onClick={dismiss} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-ivory transition hover:bg-forest-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Start exploring<ArrowRight aria-hidden="true" className="size-4" /></button>
                <Link href="/vendors" onClick={dismiss} className="inline-flex min-h-11 items-center justify-center rounded-full border border-primary/25 px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Meet the makers</Link>
            </footer>
        </div>
    </dialog>;
}
