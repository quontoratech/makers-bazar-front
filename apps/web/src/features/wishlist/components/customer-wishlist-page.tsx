'use client';

import { Copy, Eye, EyeOff, FolderHeart, Heart, Link2, Loader2, Pencil, Plus, Share2, ShoppingBag, Trash2, X } from 'lucide-react';
import Link from 'next/link';
import { FormEvent, useEffect, useMemo, useState } from 'react';

import { cn } from '@marketplace/ui';
import { resolveCatalogAssetUrl } from '@/lib/catalog-asset-url';
import { MarketplaceWishlist, WishlistVisibility } from '../types';
import {
    createWishlist,
    deleteWishlist,
    disableWishlistShare,
    enableWishlistShare,
    loadWishlists,
    removeWishlistItem,
    subscribeToWishlists,
    updateWishlist,
} from '../wishlist-client';
import { WishlistItemCard } from './wishlist-item-card';

export function CustomerWishlistPage() {
    const [lists, setLists] = useState<MarketplaceWishlist[]>([]);
    const [activeId, setActiveId] = useState('');
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [showCreate, setShowCreate] = useState(false);
    const [newName, setNewName] = useState('');
    const [newDescription, setNewDescription] = useState('');
    const [editing, setEditing] = useState(false);
    const [editName, setEditName] = useState('');
    const [editDescription, setEditDescription] = useState('');
    const [view, setView] = useState<'items' | 'boards'>('items');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [priceDropsOnly, setPriceDropsOnly] = useState(false);
    const [sort, setSort] = useState<'recent' | 'oldest' | 'price-low' | 'price-high'>('recent');

    useEffect(() => {
        const unsubscribe = subscribeToWishlists(next => {
            setLists(next);
            setActiveId(current => next.some(list => list.id === current) ? current : next[0]?.id ?? '');
        });
        void loadWishlists(true).catch(requestError => {
            setError(requestError instanceof Error ? requestError.message : 'Unable to load wishlists');
        }).finally(() => setLoading(false));
        return unsubscribe;
    }, []);

    const activeList = lists.find(list => list.id === activeId) ?? lists[0];
    const totalSaved = useMemo(() => lists.reduce((total, list) => total + list.itemCount, 0), [lists]);
    const categories = useMemo(() => [...new Set((activeList?.items ?? []).map(item => item.category).filter((value): value is string => Boolean(value)))].sort(), [activeList]);
    const visibleItems = useMemo(() => {
        const items = (activeList?.items ?? []).filter(item =>
            (categoryFilter === 'all' || item.category === categoryFilter)
            && (!priceDropsOnly || (item.compareAtPrice != null && item.price != null && item.compareAtPrice > item.price)));
        return [...items].sort((left, right) => {
            if (sort === 'price-low') return (left.price ?? Number.MAX_SAFE_INTEGER) - (right.price ?? Number.MAX_SAFE_INTEGER);
            if (sort === 'price-high') return (right.price ?? -1) - (left.price ?? -1);
            return sort === 'oldest'
                ? new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime()
                : new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
        });
    }, [activeList, categoryFilter, priceDropsOnly, sort]);

    function setActive(list: MarketplaceWishlist) {
        setActiveId(list.id);
        setEditing(false);
        setError('');
        setNotice('');
        setCategoryFilter('all');
        setPriceDropsOnly(false);
    }

    async function create(event: FormEvent) {
        event.preventDefault();
        if (!newName.trim()) return;
        await run(async () => {
            const created = await createWishlist({ name: newName, description: newDescription });
            setActiveId(created.id);
            setNewName('');
            setNewDescription('');
            setShowCreate(false);
            setNotice('Wishlist created');
        });
    }

    function startEdit() {
        if (!activeList) return;
        setEditName(activeList.name);
        setEditDescription(activeList.description ?? '');
        setEditing(true);
    }

    async function saveEdit(event: FormEvent) {
        event.preventDefault();
        if (!activeList || !editName.trim()) return;
        await run(async () => {
            await updateWishlist(activeList.id, { name: editName, description: editDescription });
            setEditing(false);
            setNotice('Wishlist updated');
        });
    }

    async function removeList() {
        if (!activeList || !window.confirm(`Delete "${activeList.name}" and all items saved in it?`)) return;
        await run(async () => {
            await deleteWishlist(activeList.id);
            setNotice('Wishlist deleted');
        });
    }

    async function removeItem(itemId: string) {
        if (!activeList) return;
        await run(async () => { await removeWishlistItem(activeList.id, itemId); });
    }

    async function changeSharing(visibility: WishlistVisibility) {
        if (!activeList) return;
        await run(async () => {
            await enableWishlistShare(activeList.id, visibility);
            setNotice(visibility === 'PUBLIC' ? 'Public share link is ready' : 'Private share link is ready');
        });
    }

    async function stopSharing() {
        if (!activeList) return;
        await run(async () => {
            await disableWishlistShare(activeList.id);
            setNotice('Sharing disabled');
        });
    }

    async function copyShareLink() {
        if (!activeList?.shareToken) return;
        const access = activeList.visibility === 'PRIVATE' && activeList.shareAccessKey
            ? `?key=${encodeURIComponent(activeList.shareAccessKey)}`
            : '';
        await navigator.clipboard.writeText(`${window.location.origin}/wishlists/shared/${activeList.shareToken}${access}`);
        setNotice('Share link copied');
    }

    async function run(action: () => Promise<void>) {
        setBusy(true);
        setError('');
        setNotice('');
        try { await action(); }
        catch (requestError) { setError(requestError instanceof Error ? requestError.message : 'Unable to update wishlists'); }
        finally { setBusy(false); }
    }

    return (
        <main className="mx-auto max-w-[1500px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div><p className="text-xs font-bold uppercase text-[#8c3a18]">Customer account</p><div className="mt-2 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-md bg-[#e8f3ee] text-[#255038]"><Heart className="size-5" /></span><h1 className="font-display text-3xl font-semibold text-[#255038] sm:text-4xl">My wishlist</h1></div><p className="mt-3 text-sm text-[#63716c]">Save your favourite finds in themed wishlists. Each wishlist holds up to five items.</p></div><div className="flex flex-wrap gap-2"><button type="button" onClick={() => setShowCreate(true)} className="inline-flex h-10 items-center gap-2 rounded-md border border-[#cdd8d3] px-4 text-sm font-bold text-[#255038]"><Plus className="size-4" />New wishlist</button><Link href="/shop" className="inline-flex h-10 items-center gap-2 rounded-md bg-[#255038] px-4 text-sm font-bold text-white"><ShoppingBag className="size-4" />Continue shopping</Link></div></div>

            <div className="mt-7 flex gap-8 border-b border-[#dbe3df]" role="tablist" aria-label="Wishlist views">
                <button type="button" role="tab" aria-selected={view === 'items'} onClick={() => setView('items')} className={cn('border-b-[3px] pb-3 text-sm font-bold uppercase tracking-[0.12em] transition', view === 'items' ? 'border-[#255038] text-[#255038]' : 'border-transparent text-[#718079] hover:text-[#255038]')}>Items ({totalSaved})</button>
                <button type="button" role="tab" aria-selected={view === 'boards'} onClick={() => setView('boards')} className={cn('border-b-[3px] pb-3 text-sm font-bold uppercase tracking-[0.12em] transition', view === 'boards' ? 'border-[#255038] text-[#255038]' : 'border-transparent text-[#718079] hover:text-[#255038]')}>Boards ({lists.length})</button>
            </div>

            {error ? <div className="mt-5 rounded-md border border-[#edc1b8] bg-[#fff2ef] px-4 py-3 text-sm font-semibold text-[#8c3a18]">{error}</div> : null}
            {notice ? <div className="mt-5 rounded-md border border-[#bddbce] bg-[#eef8f3] px-4 py-3 text-sm font-semibold text-[#255038]">{notice}</div> : null}

            {loading ? <div className="grid min-h-72 place-items-center"><Loader2 className="size-7 animate-spin text-[#255038]" /></div> : view === 'boards' ? (
                <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {lists.map(list => <button key={list.id} type="button" onClick={() => { setActive(list); setView('items'); }} className="group overflow-hidden rounded-xl border border-[#dbe3df] bg-white text-left shadow-sm transition hover:-translate-y-1 hover:border-[#b78f58] hover:shadow-lg">
                        <div className="grid h-36 grid-cols-3 gap-1 overflow-hidden bg-[#f2eee4]">{list.items.slice(0, 3).map(item => item.image ? <img key={item.id} src={resolveCatalogAssetUrl(item.image)} alt="" className="h-full w-full object-cover" /> : <span key={item.id} className="grid place-items-center text-[#718079]"><Heart className="size-6" /></span>)}{!list.items.length ? <Heart className="col-span-3 m-auto size-9 text-[#9cad9f]" /> : null}</div>
                        <div className="p-4"><h2 className="font-display text-xl font-semibold text-[#255038] group-hover:text-[#8c3a18]">{list.name}</h2><p className="mt-1 text-xs text-[#718079]">{list.itemCount}/5 items · {list.shareEnabled ? list.visibility.toLowerCase() : 'private'}</p></div>
                    </button>)}
                    <button type="button" onClick={() => setShowCreate(true)} className="grid min-h-56 place-items-center rounded-xl border border-dashed border-[#b9c9bf] bg-[#f7faf8] text-sm font-bold text-[#255038] hover:bg-[#eef5f0]"><span className="flex items-center gap-2"><Plus className="size-5" />Create a board</span></button>
                </div>
            ) : (
                <div className="mt-7 grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
                    <aside className="self-start overflow-hidden rounded-md border border-[#dbe3df] bg-white"><div className="border-b border-[#e4eae7] px-4 py-4"><div className="flex items-center gap-2"><FolderHeart className="size-4 text-[#255038]"/><h2 className="font-black">Your wishlists</h2></div><p className="mt-1 text-xs text-[#718079]">{lists.length} wishlist{lists.length === 1 ? '' : 's'} | {totalSaved} wishlist item{totalSaved === 1 ? '' : 's'}</p></div><nav className="p-2" aria-label="Wishlists">{lists.map(list => <button key={list.id} type="button" onClick={() => setActive(list)} className={cn('flex min-h-12 w-full items-center justify-between gap-3 rounded-md px-3 text-left', activeList?.id === list.id ? 'bg-[#e7f3ed] text-[#255038]' : 'hover:bg-[#f4f7f5]')}><span className="min-w-0"><span className="block truncate text-sm font-bold">{list.name}</span><span className="text-xs text-[#718079]">{list.itemCount} item{list.itemCount === 1 ? '' : 's'}</span></span>{list.shareEnabled ? <Share2 className="size-4 shrink-0"/> : null}</button>)}</nav><button type="button" onClick={() => setShowCreate(true)} className="flex min-h-11 w-full items-center gap-2 border-t border-[#e4eae7] px-4 text-sm font-bold text-[#255038]"><Plus className="size-4"/>Create another wishlist</button></aside>

                    {activeList ? <section className="min-w-0"><header className="border-b border-[#dbe3df] pb-5">{editing ? <form method="post" onSubmit={saveEdit} className="grid gap-3"><input value={editName} onChange={event => setEditName(event.target.value)} maxLength={80} className="h-11 rounded-md border border-[#cdd8d3] px-3 text-lg font-black"/><textarea value={editDescription} onChange={event => setEditDescription(event.target.value)} maxLength={500} rows={2} placeholder="Optional description" className="rounded-md border border-[#cdd8d3] px-3 py-2 text-sm"/><div className="flex gap-2"><button disabled={busy} className="h-9 rounded-md bg-[#255038] px-4 text-sm font-bold text-white">Save</button><button type="button" onClick={() => setEditing(false)} className="h-9 rounded-md border border-[#cdd8d3] px-4 text-sm font-bold">Cancel</button></div></form> : <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div><div className="flex flex-wrap items-center gap-2"><h2 className="text-2xl font-black">{activeList.name}</h2>{activeList.shareEnabled ? <span className="inline-flex items-center gap-1 rounded bg-[#edf4f1] px-2 py-1 text-xs font-bold uppercase text-[#255038]">{activeList.visibility === 'PUBLIC' ? <Eye className="size-3.5"/> : <EyeOff className="size-3.5"/>}{activeList.visibility.toLowerCase()}</span> : null}</div><p className="mt-2 text-sm text-[#687770]">{activeList.description || `${activeList.itemCount} of 5 wishlist items`}</p><div className="mt-3 h-1.5 w-40 overflow-hidden rounded-full bg-[#e6ece8]"><div className="h-full rounded-full bg-[#255038]" style={{ width: `${Math.min(100, activeList.itemCount / 5 * 100)}%` }} /></div></div><div className="flex gap-2"><button type="button" onClick={startEdit} className="grid size-9 place-items-center rounded-md border border-[#cdd8d3]" title="Edit wishlist" aria-label="Edit wishlist"><Pencil className="size-4"/></button><button type="button" onClick={removeList} className="grid size-9 place-items-center rounded-md border border-[#e1bdb5] text-[#8c3a18]" title="Delete wishlist" aria-label="Delete wishlist"><Trash2 className="size-4"/></button></div></div>}</header>

                        <div className="mt-5 rounded-md border border-[#dbe3df] bg-[#f7f9f8] p-4"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><div className="flex items-center gap-2"><Link2 className="size-4 text-[#255038]"/><h3 className="text-sm font-black">Share this wishlist</h3></div><p className="mt-1 text-xs leading-5 text-[#687770]">Public links open directly. Private links include a protected access key.</p></div><div className="flex flex-wrap gap-2">{activeList.shareEnabled ? <><button type="button" disabled={busy} onClick={copyShareLink} className="inline-flex h-9 items-center gap-2 rounded-md bg-[#255038] px-3 text-xs font-bold text-white"><Copy className="size-4"/>Copy link</button><button type="button" disabled={busy} onClick={stopSharing} className="h-9 rounded-md border border-[#cdd8d3] px-3 text-xs font-bold">Stop sharing</button></> : <><button type="button" disabled={busy} onClick={() => changeSharing('PUBLIC')} className="inline-flex h-9 items-center gap-2 rounded-md bg-[#255038] px-3 text-xs font-bold text-white"><Eye className="size-4"/>Public link</button><button type="button" disabled={busy} onClick={() => changeSharing('PRIVATE')} className="inline-flex h-9 items-center gap-2 rounded-md border border-[#cdd8d3] px-3 text-xs font-bold"><EyeOff className="size-4"/>Private link</button></>}</div></div></div>

                        {activeList.items.length ? <>
                            <div className="mt-6 flex flex-wrap items-center gap-2 rounded-lg bg-[#f3f6f3] p-3">
                                <label className="sr-only" htmlFor="wishlist-category">Category</label>
                                <select id="wishlist-category" value={categoryFilter} onChange={event => setCategoryFilter(event.target.value)} className="h-10 rounded-md border border-[#d2ddd6] bg-white px-3 text-sm font-semibold text-[#34483f]"><option value="all">All categories</option>{categories.map(category => <option key={category} value={category}>{category}</option>)}</select>
                                <button type="button" aria-pressed={priceDropsOnly} onClick={() => setPriceDropsOnly(value => !value)} className={cn('h-10 rounded-md border px-3 text-sm font-semibold', priceDropsOnly ? 'border-[#255038] bg-[#255038] text-white' : 'border-[#d2ddd6] bg-white text-[#34483f]')}>Price drops</button>
                                <label className="ml-auto flex items-center gap-2 text-xs font-semibold text-[#63716c]">Sort by<select value={sort} onChange={event => setSort(event.target.value as typeof sort)} className="h-10 rounded-md border border-[#d2ddd6] bg-white px-3 text-sm font-semibold text-[#34483f]"><option value="recent">Recently added</option><option value="oldest">Oldest first</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label>
                            </div>
                            <p className="mt-4 text-xs font-medium text-[#718079]">Showing {visibleItems.length} of {activeList.itemCount} items</p>
                            {visibleItems.length ? <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">{visibleItems.map(item => <WishlistItemCard key={item.id} item={item} onRemove={() => removeItem(item.id)} />)}</div> : <div className="mt-6 rounded-lg border border-dashed border-[#d2ddd6] p-10 text-center text-sm text-[#718079]">No items match these filters.</div>}
                        </> : <div className="mt-7 border-y border-[#dce4e0] py-16 text-center"><Heart className="mx-auto size-9 text-[#91a099]"/><h3 className="mt-4 font-black">This list is empty</h3><p className="mt-2 text-sm text-[#687770]">Use a heart button anywhere in the marketplace and choose this list.</p><Link href="/shop" className="mt-5 inline-flex h-10 items-center rounded-md border border-[#cdd8d3] px-4 text-sm font-bold text-[#255038]">Browse marketplace</Link></div>}
                    </section> : null}
                </div>
            )}

            {showCreate ? <div className="fixed inset-0 z-[80] grid place-items-center bg-black/45 p-4" onMouseDown={event => { if (event.currentTarget === event.target) setShowCreate(false); }}><form method="post" onSubmit={create} role="dialog" aria-modal="true" aria-labelledby="new-list-title" className="w-full max-w-md rounded-md bg-white p-5 shadow-2xl"><div className="flex items-start justify-between gap-4"><div><h2 id="new-list-title" className="text-lg font-black">Create wishlist</h2><p className="mt-1 text-sm text-[#687770]">Organize items around an occasion or idea.</p></div><button type="button" onClick={() => setShowCreate(false)} className="grid size-9 place-items-center rounded-full hover:bg-[#f0f4f2]" aria-label="Close"><X className="size-5"/></button></div><label className="mt-5 block text-sm font-bold">Wishlist name<input autoFocus value={newName} onChange={event => setNewName(event.target.value)} maxLength={80} placeholder="Gifts, Home, Food, Later" className="mt-2 h-11 w-full rounded-md border border-[#cdd8d3] px-3"/></label><label className="mt-4 block text-sm font-bold">Description <span className="font-normal text-[#718079]">(optional)</span><textarea value={newDescription} onChange={event => setNewDescription(event.target.value)} maxLength={500} rows={3} className="mt-2 w-full rounded-md border border-[#cdd8d3] px-3 py-2"/></label><button disabled={busy || !newName.trim()} className="mt-5 h-11 w-full rounded-md bg-[#255038] text-sm font-bold text-white disabled:opacity-50">Create wishlist</button></form></div> : null}
        </main>
    );
}
