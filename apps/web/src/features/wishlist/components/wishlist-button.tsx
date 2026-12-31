'use client';

import { Check, Heart, Loader2, Plus, X } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { FormEvent, useEffect, useId, useRef, useState } from 'react';
import { cn } from '@marketplace/ui';
import { MarketplaceWishlist, WishlistTarget } from '../types';
import { addWishlistItem, createWishlist, loadWishlists, removeWishlistItem, subscribeToWishlists } from '../wishlist-client';

export function WishlistButton({ item, className, label }: { item: WishlistTarget; className?: string; label?: string }) {
    const pathname = usePathname();
    const headingId = useId();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const [lists, setLists] = useState<MarketplaceWishlist[]>([]);
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [newName, setNewName] = useState('');
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    useEffect(() => {
        const unsubscribe = subscribeToWishlists(setLists);
        void loadWishlists().catch(() => undefined);
        return unsubscribe;
    }, []);
    useEffect(() => { setOpen(false); }, [pathname]);
    useEffect(() => {
        if (!open || !dialogRef.current) return;
        const dialog = dialogRef.current;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        if (!dialog.open) dialog.showModal();
        dialog.querySelector<HTMLButtonElement>('[data-wishlist-list]')?.focus();
        return () => { if (dialog.open) dialog.close(); document.body.style.overflow = previousOverflow; triggerRef.current?.focus({ preventScroll: true }); };
    }, [open]);

    const saved = lists.some(list => list.items.some(savedItem => savedItem.itemType === item.itemType && savedItem.referenceId === item.referenceId));

    async function openPicker() {
        if (loading) return;
        setLoading(true); setError(''); setNotice('');
        try {
            const result = await loadWishlists(true);
            if (result.status === 403) { window.location.href = `/login?returnTo=${encodeURIComponent(window.location.pathname + window.location.search + window.location.hash)}`; return; }
            setOpen(true);
        } catch (requestError) { setError(requestError instanceof Error ? requestError.message : 'Unable to load wishlists'); setOpen(true); }
        finally { setLoading(false); }
    }

    async function toggleList(list: MarketplaceWishlist) {
        setLoading(true); setError(''); setNotice('');
        try {
            const existing = list.items.find(savedItem => savedItem.itemType === item.itemType && savedItem.referenceId === item.referenceId);
            if (existing) { await removeWishlistItem(list.id, existing.id); setNotice(`Removed from ${list.name}`); }
            else if (list.itemCount >= 5) throw new Error('This list is full. Remove an item before saving another.');
            else { await addWishlistItem(list.id, item.itemType, item.referenceId); setNotice(`Saved to ${list.name}`); }
        } catch (requestError) { setError(requestError instanceof Error ? requestError.message : 'Unable to update wishlist'); }
        finally { setLoading(false); }
    }

    async function createAndSave(event: FormEvent) {
        event.preventDefault(); if (!newName.trim()) return;
        setCreating(true); setError(''); setNotice('');
        try { const list = await createWishlist({ name: newName }); await addWishlistItem(list.id, item.itemType, item.referenceId); setNewName(''); setNotice(`Saved to ${list.name}`); }
        catch (requestError) { setError(requestError instanceof Error ? requestError.message : 'Unable to create wishlist'); }
        finally { setCreating(false); }
    }

    return <>
        <button ref={triggerRef} type="button" onClick={openPicker} disabled={loading && !open} className={cn(label ? 'inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-6 text-sm font-semibold text-white shadow-sm hover:bg-forest-deep' : 'grid size-9 place-items-center rounded-full bg-canvas/95 text-[#31463f] shadow-sm hover:text-[#8c3a18]', className)} aria-label={`Save ${item.name} to a list`} aria-pressed={saved} aria-haspopup="dialog" title={saved ? 'Saved to wishlist' : 'Add to wishlist'}>
            {loading && !open ? <Loader2 className="size-4 animate-spin" /> : <Heart className={cn('size-4', saved && 'fill-current')} />}{label ? (saved ? 'Following' : label) : null}
        </button>
        <dialog ref={dialogRef} aria-labelledby={headingId} onCancel={event => { event.preventDefault(); setOpen(false); }} onClose={() => setOpen(false)} onClick={event => { if (event.target === event.currentTarget) { const rect=event.currentTarget.getBoundingClientRect(); if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom) setOpen(false); } }} className="makers-theme fixed inset-0 m-auto max-h-[85dvh] w-[calc(100vw-32px)] max-w-md overflow-hidden rounded-2xl border border-primary/15 bg-card p-0 text-foreground shadow-2xl backdrop:bg-black/45">
            {open ? <div className="flex max-h-[85dvh] flex-col">
                <header className="flex shrink-0 items-start justify-between gap-4 border-b border-primary/15 px-5 py-4"><div className="min-w-0"><h2 id={headingId} className="font-display text-2xl font-semibold text-primary">Save to a wishlist</h2><p className="mt-1 truncate text-sm text-muted-foreground">{item.name}</p></div><button type="button" onClick={() => setOpen(false)} className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-secondary" aria-label="Close wishlist picker"><X className="size-5" /></button></header>
                <div className="min-h-0 overflow-y-auto overscroll-contain p-3">{lists.map(list => {
                    const selected = list.items.some(savedItem => savedItem.itemType === item.itemType && savedItem.referenceId === item.referenceId);
                    return <button key={list.id} data-wishlist-list={list.id} type="button" aria-pressed={selected} disabled={loading || creating || (!selected && list.itemCount >= 5)} onClick={() => void toggleList(list)} className="flex min-h-14 w-full items-center gap-3 rounded-lg px-3 text-left hover:bg-secondary disabled:opacity-60"><span aria-hidden="true" className={cn('grid size-5 shrink-0 place-items-center rounded border', selected ? 'border-primary bg-primary text-ivory' : 'border-primary/35')}><Check className={cn('size-3.5', !selected && 'invisible')} /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{list.name}</span><span className="text-xs text-muted-foreground">{list.itemCount}/5 items{!selected && list.itemCount >= 5 ? ' · Full' : ''}</span></span>{loading ? <Loader2 aria-hidden="true" className="size-3.5 animate-spin" /> : null}</button>;
                })}</div>
                <form method="post" onSubmit={createAndSave} className="shrink-0 border-t border-primary/15 p-4"><label htmlFor={`wishlist-name-${headingId}`} className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">New wishlist</label><div className="mt-2 flex gap-2"><input id={`wishlist-name-${headingId}`} value={newName} onChange={event => setNewName(event.target.value)} maxLength={80} placeholder="Gifts, Home, Food, Later" className="h-11 min-w-0 flex-1 rounded-lg border border-primary/25 bg-card px-3 text-sm normal-case outline-none focus:ring-2 focus:ring-primary/20" /><button type="submit" disabled={creating || loading || !newName.trim()} className="grid size-11 shrink-0 place-items-center rounded-lg bg-primary text-ivory disabled:opacity-50" aria-label="Create wishlist and save">{creating ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}</button></div>{error ? <p role="alert" className="mt-2 text-sm font-semibold text-clay">{error}</p> : null}<p role="status" aria-live="polite" className="mt-2 text-sm text-primary">{notice}</p></form>
            </div> : null}
        </dialog>
    </>;
}
