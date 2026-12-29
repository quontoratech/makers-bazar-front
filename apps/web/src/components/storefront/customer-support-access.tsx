'use client';

import { ArrowUpRight, CircleHelp, Headphones, LifeBuoy, PackageSearch, ShieldCheck, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { customerSupportOptions } from '@/features/help/support-options';

const icons = { order: LifeBuoy, tracking: PackageSearch, faq: CircleHelp, contact: Headphones };

/** Global help stays outside page content, drawers and transformed product cards. */
export function CustomerSupportAccess() {
    const pathname = usePathname();
    const [open, setOpen] = useState(false);
    const dialog = useRef<HTMLDialogElement>(null);
    // Dashboards have a support link in their sticky header, clear of message composers.
    const inDashboard = pathname.startsWith('/dashboard');

    useEffect(() => { setOpen(false); }, [pathname]);
    useEffect(() => {
        const element = dialog.current;
        if (!element) return;
        if (!open) { if (element.open) element.close(); return; }
        if (!element.open) element.showModal();
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = previousOverflow; if (element.open) element.close(); };
    }, [open]);

    return <>
        {!inDashboard ? <button type="button" data-customer-support-launcher onClick={() => setOpen(true)} aria-label="Customer support" aria-haspopup="dialog" aria-controls="customer-support-dialog" aria-expanded={open} className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#b78f58]/50 bg-[#255038] px-4 text-sm font-semibold text-[#fffdf7] shadow-[0_4px_20px_rgba(28,60,44,0.22)] transition hover:bg-[#326447] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b78f58] print:hidden sm:right-6 sm:px-5"><Headphones aria-hidden="true" className="size-5" /><span className="sm:hidden">Support</span><span className="hidden sm:inline">Customer support</span></button> : null}
        <dialog ref={dialog} id="customer-support-dialog" aria-labelledby="customer-support-title" aria-describedby="customer-support-description" onCancel={() => setOpen(false)} onClose={() => setOpen(false)} onClick={event => {
            if (event.target !== event.currentTarget) return;
            const rect = event.currentTarget.getBoundingClientRect();
            if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) setOpen(false);
        }} className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100vw-32px)] max-w-md overflow-hidden rounded-2xl border border-[#d9cbaa] bg-[#fffdf7] p-0 text-[#263a32] shadow-2xl backdrop:bg-black/45 print:hidden">
            {open ? <div className="flex max-h-[85dvh] flex-col">
                <header className="flex shrink-0 items-start justify-between gap-4 border-b border-[#e8dfc9] p-5"><div><p className="flex items-center gap-2 text-xs font-semibold text-[#8c6538]"><Headphones aria-hidden="true" className="size-4" />The Makers Bazar</p><h2 id="customer-support-title" className="mt-2 font-display text-3xl font-semibold leading-tight text-[#255038]">How can we help?</h2><p id="customer-support-description" className="mt-2 text-xs leading-5 text-[#687770]">Choose an option below. You can browse help and tracking without signing in.</p></div><button type="button" onClick={() => setOpen(false)} aria-label="Close customer support" className="grid size-11 shrink-0 place-items-center rounded-full border border-[#e8dfc9] text-[#255038] hover:bg-[#f2eddd] focus-visible:outline-2 focus-visible:outline-[#255038]"><X aria-hidden="true" className="size-5" /></button></header>
                <nav aria-label="Customer support options" className="min-h-0 overflow-y-auto overscroll-contain p-3">{customerSupportOptions.map(option => {
                    const Icon = icons[option.icon];
                    return <Link key={option.id} href={option.href} data-support-option={option.id} onClick={() => setOpen(false)} className="flex min-h-20 items-start gap-3 rounded-xl p-3 transition hover:bg-[#f3efdf] focus-visible:bg-[#f3efdf] focus-visible:outline-2 focus-visible:outline-[#255038]"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#edf1e5] text-[#255038]"><Icon aria-hidden="true" className="size-5" /></span><span className="min-w-0 flex-1"><span className="block text-sm font-bold text-[#255038]">{option.title}</span><span className="mt-1 block text-xs leading-5 text-[#687770]">{option.description}</span></span><ArrowUpRight aria-hidden="true" className="mt-1 size-4 shrink-0 text-[#9a895c]" /></Link>;
                })}</nav>
                <p className="flex shrink-0 items-start gap-2 border-t border-[#e8dfc9] px-5 py-4 text-[11px] leading-5 text-[#687770]"><ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#8d9e79]" />Keep your order ID handy when asking about a purchase.</p>
            </div> : null}
        </dialog>
    </>;
}
