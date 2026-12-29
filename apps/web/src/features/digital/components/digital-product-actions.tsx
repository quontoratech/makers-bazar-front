'use client';

import { Check, Download, Eye, LoaderCircle, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { ProductSummary } from '@marketplace/contracts';
import { addCartItem } from '@/features/cart/cart-storage';

export function DigitalProductActions({ product, previewImage }: { product: ProductSummary; previewImage: string }) {
    const [open, setOpen] = useState(false);
    const [status, setStatus] = useState<'idle' | 'adding' | 'added' | 'error'>('idle');
    const dialogRef = useRef<HTMLDialogElement>(null);
    const adding = useRef(false);
    const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
    const titleId = `digital-preview-${product.id}`;

    useEffect(() => {
        if (!open || !dialogRef.current) return;
        const dialog = dialogRef.current;
        const previousOverflow = document.body.style.overflow;
        if (!dialog.open) dialog.showModal();
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previousOverflow;
            if (dialog.open) dialog.close();
        };
    }, [open]);

    useEffect(() => () => { if (timeout.current) clearTimeout(timeout.current); }, []);

    async function addToLibrary() {
        if (adding.current || product.type !== 'DIGITAL' || !product.defaultVariantId) return;
        adding.current = true;
        setStatus('adding');
        try {
            await addCartItem({
                key: `${product.id}:${product.defaultVariantId}`,
                productId: product.id,
                variantId: product.defaultVariantId,
                slug: product.slug,
                name: product.name,
                variantName: product.defaultVariantName,
                sku: product.defaultVariantSku,
                vendor: product.vendor,
                vendorProfileId: product.vendorProfileId,
                vendorSlug: product.vendorSlug,
                category: product.category,
                type: 'DIGITAL',
                image: product.image,
                price: product.price,
                quantity: 1,
                stock: 1,
                requiresShipping: false,
            });
            setStatus('added');
        } catch {
            setStatus('error');
        } finally {
            adding.current = false;
            if (timeout.current) clearTimeout(timeout.current);
            timeout.current = setTimeout(() => setStatus('idle'), 3000);
        }
    }

    return <>
        <div className="grid grid-cols-[0.85fr_1.25fr] gap-2">
            <button type="button" onClick={() => setOpen(true)} aria-label={`Preview ${product.name}`} className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-[#bfae9f] px-2 py-2 text-xs font-semibold text-[#34342f] transition-colors hover:bg-[#f4e8de] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c7715e]"><Eye aria-hidden="true" className="size-4 shrink-0" />Preview</button>
            {product.defaultVariantId ? <button type="button" onClick={() => void addToLibrary()} disabled={status === 'adding' || status === 'added'} aria-label={`Add ${product.name} to library`} aria-busy={status === 'adding'} title="Purchase required. Downloads unlock after payment confirmation." className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-[#193946] px-2 py-2 text-[0.6875rem] font-semibold text-white transition-colors hover:bg-[#284f5d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#193946] disabled:cursor-default disabled:opacity-75 sm:text-xs">{status === 'adding' ? <LoaderCircle aria-hidden="true" className="size-4 shrink-0 animate-spin" /> : status === 'added' ? <Check aria-hidden="true" className="size-4 shrink-0" /> : <Download aria-hidden="true" className="size-4 shrink-0" />}<span aria-live="polite">{status === 'adding' ? 'Adding…' : status === 'added' ? 'Added to basket' : status === 'error' ? 'Try again' : 'Add to library'}</span></button> : <Link href={`/products/${product.slug}`} className="inline-flex min-h-10 items-center justify-center rounded-full bg-[#193946] px-3 text-xs font-semibold text-white">View product</Link>}
        </div>
        {status === 'added' ? <p className="mt-2 text-[0.6875rem] text-[#56645a]" role="status">Ready for checkout. <Link href="/cart" className="font-semibold underline underline-offset-2">View basket</Link></p> : status === 'error' ? <p className="mt-2 text-[0.6875rem] text-clay" role="alert">Couldn’t add this download. Please try again.</p> : null}

        <dialog ref={dialogRef} aria-labelledby={titleId} onCancel={() => setOpen(false)} onClose={() => setOpen(false)} onClick={event => { if (event.target === event.currentTarget) setOpen(false); }} className="m-auto max-h-[90dvh] w-[calc(100vw-2rem)] max-w-3xl overflow-hidden rounded-2xl border border-[#e6d8cb] bg-[#fffaf5] p-0 text-[#253842] shadow-2xl backdrop:bg-black/55">
            <div className="flex items-start justify-between gap-4 border-b border-[#e8dcd1] px-5 py-4"><div><p className="text-[0.625rem] font-semibold uppercase tracking-[0.15em] text-[#ba6d59]">Actual content preview</p><h3 id={titleId} className="mt-1 text-2xl leading-tight">{product.name}</h3></div><button type="button" onClick={() => setOpen(false)} aria-label="Close product preview" className="grid size-9 shrink-0 place-items-center rounded-full border border-[#d8cabe] hover:bg-[#f3e5da] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#193946]"><X aria-hidden="true" className="size-4" /></button></div>
            <div className="max-h-[61dvh] overflow-auto bg-[#eee4da] p-4 sm:p-6"><img src={previewImage} alt={`Sample page from ${product.name}`} className="mx-auto h-auto w-full max-w-[520px] shadow-md" /></div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e8dcd1] px-5 py-4"><p className="max-w-sm text-xs leading-5 text-[#6f6a61]">Sample page only. Full files are available through your account after purchase.</p><Link href={`/products/${product.slug}`} className="rounded-full bg-[#193946] px-5 py-2.5 text-xs font-semibold text-white">View product details</Link></div>
        </dialog>
    </>;
}
