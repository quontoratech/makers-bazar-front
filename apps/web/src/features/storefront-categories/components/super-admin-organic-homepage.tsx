'use client';

import { ArrowDown, ArrowUp, BriefcaseBusiness, CalendarDays, Camera, ConciergeBell, Check, CookingPot, Flower2, House, Laptop, ExternalLink, ImagePlus, Leaf, LoaderCircle, Megaphone, Paintbrush, PartyPopper, Scissors, UsersRound, Plus, RefreshCw, Search, Trash2, Wrench, X } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, Panel, PanelHeader } from '@marketplace/ui';
import { CatalogCategoryNode } from '@/features/vendor-catalog/types';
import { resolveCatalogAssetUrl } from '@/lib/catalog-asset-url';
import { StorefrontCategoryCard } from '../types';

const serviceIcons = { BriefcaseBusiness, CalendarDays, ConciergeBell, Paintbrush, Scissors, UsersRound, CookingPot, Camera, PartyPopper, Flower2, Megaphone, Laptop, House, Wrench };
function ServiceIcon({ name }: { name?: string | null }) {
    const Icon = serviceIcons[name as keyof typeof serviceIcons] ?? Wrench;
    return <Icon aria-hidden="true" className="size-9 stroke-[1.5] text-[#723356]" />;
}

export function SuperAdminOrganicHomepage({ pageKey = 'organic' }: { pageKey?: 'organic' | 'services' | 'events' }) {
    const pageName = pageKey === 'events' ? 'TMB Events' : pageKey === 'services' ? 'Services' : 'Organic';
    const [categories, setCategories] = useState<CatalogCategoryNode[]>([]);
    const [selected, setSelected] = useState<StorefrontCategoryCard[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingId, setUploadingId] = useState('');
    const [term, setTerm] = useState('');
    const [dirty, setDirty] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const load = useCallback(async () => {
        setLoading(true); setError('');
        try {
            const response = await fetch(`/api/admin/storefront-categories?pageKey=${pageKey}`, { cache: 'no-store' });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'Unable to load categories');
            setCategories(result.categories); setSelected(result.selected); setDirty(false);
        } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to load categories'); }
        finally { setLoading(false); }
    }, [pageKey]);
    useEffect(() => { void load(); }, [load]);

    const byId = useMemo(() => new Map(categories.map(category => [category.id, category])), [categories]);
    function isAvailable(category: CatalogCategoryNode) {
        let current: CatalogCategoryNode | undefined = category;
        const visited = new Set<string>();
        while (current) {
            if (!current.isActive || visited.has(current.id)) return false;
            visited.add(current.id);
            if (current.parentId && !byId.has(current.parentId)) return false;
            current = current.parentId ? byId.get(current.parentId) : undefined;
        }
        return true;
    }
    const matches = categories.filter(category => `${category.name} ${category.breadcrumb.join(' ')}`.toLowerCase().includes(term.toLowerCase().trim()));
    const selectedIds = new Set(selected.map(card => card.categoryId));
    const busy = saving || Boolean(uploadingId);

    function update(next: StorefrontCategoryCard[]) {
        setSelected(next); setDirty(true); setMessage(''); setError('');
    }
    function toggle(category: CatalogCategoryNode) {
        if (selectedIds.has(category.id)) { update(selected.filter(card => card.categoryId !== category.id)); return; }
        if (selected.length >= 24) { setError('Choose up to 24 categories'); return; }
        update([...selected, { categoryId: category.id, code: category.code, name: category.name, description: category.description,
            breadcrumb: category.breadcrumb, icon: category.icon, imageAssetId: null, imageUrl: null, isActive: true, sortOrder: selected.length }]);
    }
    function move(index: number, direction: number) {
        const target = index + direction;
        if (target < 0 || target >= selected.length) return;
        const next = [...selected]; [next[index], next[target]] = [next[target]!, next[index]!]; update(next);
    }
    async function upload(categoryId: string, file: File) {
        setUploadingId(categoryId); setError('');
        try {
            const form = new FormData(); form.append('files', file);
            const response = await fetch('/api/admin/storefront-categories/assets', { method: 'POST', body: form });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'Image upload failed');
            const image = result[0] as { id: string; preview: string };
            setSelected(current => current.map(card => card.categoryId === categoryId ? { ...card, imageAssetId: image.id, imageUrl: resolveCatalogAssetUrl(image.preview) } : card));
            setDirty(true); setMessage('');
        } catch (cause) { setError(cause instanceof Error ? cause.message : 'Image upload failed'); }
        finally { setUploadingId(''); }
    }
    async function save() {
        setSaving(true); setError(''); setMessage('');
        try {
            const response = await fetch('/api/admin/storefront-categories', {
                method: 'PATCH', headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ pageKey, categories: selected.map(card => ({ categoryId: card.categoryId, imageAssetId: card.imageAssetId })) }),
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'Unable to save categories');
            setSelected(result.selected); setDirty(false); setMessage(`${pageName} homepage categories saved. The storefront now uses this selection.`);
        } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to save categories'); }
        finally { setSaving(false); }
    }

    return <main className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-wrap items-start justify-between gap-4">
            <div><p className="text-xs font-bold uppercase text-[#8c3a18]">Storefront management</p><h1 className="mt-2 text-2xl font-bold text-[#222222] sm:text-3xl">{pageName} homepage</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[#63716c]">Choose existing marketplace categories for {pageKey === 'events' ? 'the event shortcuts' : pageKey === 'services' ? 'the service shortcuts' : 'Shop by Category'}. Category names and links follow your catalog.</p></div>
            <div className="flex flex-wrap gap-2"><Link href={`/${pageKey}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-md border border-[#cdd8d3] bg-white px-4 text-sm font-semibold text-[#255038]">View page <ExternalLink className="size-4" /></Link><Button variant="secondary" disabled={loading || busy} onClick={() => { if (!dirty || window.confirm('Discard unsaved homepage changes?')) void load(); }}><RefreshCw className="size-4" />Reload</Button><Button disabled={loading || busy || !dirty} onClick={() => void save()}>{saving ? <LoaderCircle className="size-4 animate-spin" /> : <Check className="size-4" />}Save changes</Button></div>
        </header>
        {error ? <div role="alert" className="mt-5 rounded-md border border-[#e8c8c1] bg-[#fff3f0] px-4 py-3 text-sm text-[#9d3f31]">{error}</div> : null}
        {message ? <div role="status" className="mt-5 rounded-md border border-[#bfddce] bg-[#edf8f2] px-4 py-3 text-sm text-[#236347]">{message}</div> : null}
        {dirty ? <p className="mt-4 text-sm font-medium text-[#8a632a]">Unsaved changes — save to update the public page.</p> : null}
        {loading ? <div className="grid min-h-80 place-items-center"><LoaderCircle aria-label="Loading categories" className="size-8 animate-spin text-[#255038]" /></div> : <>
            <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(280px,0.85fr)_minmax(0,1.5fr)]">
                <Panel className="overflow-hidden"><PanelHeader title="Available categories" description={`${categories.length} categories in your catalog`} />
                    <label className="relative m-4 block"><Search className="absolute left-3 top-3 size-4 text-[#718079]" /><input aria-label="Search categories" value={term} onChange={event => setTerm(event.target.value)} placeholder="Search by category name or path" className="h-10 w-full rounded-md border border-[#cdd8d3] bg-white pl-9 pr-3 text-sm outline-none focus:border-[#255038]" /></label>
                    <div className="max-h-[570px] overflow-y-auto border-t border-[#e4eae7] p-2">
                        {matches.map(category => { const active = isAvailable(category), checked = selectedIds.has(category.id); return <label key={category.id} className={`flex items-start gap-3 rounded-md px-3 py-3 ${checked ? 'bg-[#edf6f0]' : 'hover:bg-[#f5f8f6]'} ${!active ? 'opacity-60' : ''}`}>
                            <input type="checkbox" checked={checked} disabled={busy || (!active && !checked)} onChange={() => toggle(category)} className="mt-1 size-4 shrink-0 accent-[#255038]" />
                            <span className="min-w-0"><span className="block text-sm font-semibold text-[#34483f]">{category.name}{!active ? ' (Unavailable)' : ''}</span><span className="mt-1 block text-xs leading-5 text-[#718079]">{category.breadcrumb.join(' / ')}</span></span>
                        </label>; })}
                        {!matches.length ? <p className="p-5 text-sm text-[#718079]">No matching categories.</p> : null}
                    </div>
                    <Link href="/dashboard/super-admin/catalog" className="flex items-center gap-2 border-t border-[#e4eae7] p-4 text-sm font-semibold text-[#255038]"><Plus className="size-4" />Manage catalog categories</Link>
                </Panel>
                <Panel className="overflow-hidden"><PanelHeader title={`Selected categories (${selected.length}/24)`} description={pageKey === 'events' ? 'Displayed left to right in this order. Icons follow the catalog category icon.' : pageKey === 'services' ? 'Displayed left to right in this order, followed by More Services. Icons follow the catalog category icon.' : 'Displayed left to right in this order. Upload a JPG, PNG, or WebP thumbnail for each card.'} />
                    <div className="divide-y divide-[#e4eae7]">
                        {selected.map((card, index) => <div key={card.categoryId} className="flex flex-wrap items-center gap-3 p-4">
                            <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#e7e9da]">{pageKey !== 'organic' ? <ServiceIcon name={card.icon} /> : card.imageUrl ? <img src={card.imageUrl} alt="" className="size-full object-cover" /> : <Leaf className="size-7 text-[#77864c]" />}</div>
                            <div className="min-w-0 flex-1"><h2 className="text-sm font-bold text-[#34483f]">{index + 1}. {card.name}</h2><p className="mt-1 text-xs leading-5 text-[#718079]">{card.breadcrumb.join(' / ')}</p>{!card.isActive ? <p className="mt-1 text-xs font-semibold text-[#9d3f31]">Unavailable category. Remove it before saving.</p> : null}
                                {pageKey === 'organic' ? <div className="mt-2 flex flex-wrap items-center gap-3"><label className={`inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#255038] ${busy ? 'pointer-events-none opacity-50' : ''}`}>
                                    {uploadingId === card.categoryId ? <LoaderCircle className="size-3.5 animate-spin" /> : <ImagePlus className="size-3.5" />}Upload image
                                    <input type="file" accept="image/jpeg,image/png,image/webp" aria-label={`Upload image for ${card.name}`} disabled={busy} className="sr-only" onChange={event => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ''; if (file) void upload(card.categoryId, file); }} />
                                </label>{card.imageAssetId ? <button type="button" disabled={busy} onClick={() => update(selected.map(item => item.categoryId === card.categoryId ? { ...item, imageAssetId: null, imageUrl: null } : item))} className="inline-flex items-center gap-1 text-xs text-[#718079]"><X className="size-3" />Use category image</button> : null}</div> : null}
                            </div>
                            <div className="flex shrink-0 gap-1"><button type="button" aria-label={`Move ${card.name} up`} disabled={busy || index === 0} onClick={() => move(index, -1)} className="grid size-9 place-items-center rounded-md border border-[#cdd8d3] disabled:opacity-30"><ArrowUp className="size-4" /></button><button type="button" aria-label={`Move ${card.name} down`} disabled={busy || index === selected.length - 1} onClick={() => move(index, 1)} className="grid size-9 place-items-center rounded-md border border-[#cdd8d3] disabled:opacity-30"><ArrowDown className="size-4" /></button><button type="button" aria-label={`Remove ${card.name}`} disabled={busy} onClick={() => update(selected.filter(item => item.categoryId !== card.categoryId))} className="grid size-9 place-items-center rounded-md border border-[#e8c8c1] text-[#9d3f31]"><Trash2 className="size-4" /></button></div>
                        </div>)}
                        {!selected.length ? <div className="px-6 py-12 text-center"><Leaf className="mx-auto size-9 text-[#77864c]" /><p className="mt-3 text-sm text-[#63716c]">Select categories from your catalog to show them here.</p><p className="mt-2 text-xs text-[#718079]">Saving an empty selection hides the selected categories on the {pageName} page.</p></div> : null}
                    </div>
                </Panel>
            </div>
            <Panel className="mt-5 overflow-hidden"><PanelHeader title="Category card preview" description={`Names come directly from the catalog. The saved selection controls the live ${pageName} page.`} /><div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-4 lg:grid-cols-8">{selected.map(card => <div key={card.categoryId} className="overflow-hidden rounded-2xl bg-[#f1eee7]"><div className="grid aspect-[1.35] place-items-center overflow-hidden bg-[#e7e9da]">{pageKey !== 'organic' ? <ServiceIcon name={card.icon} /> : card.imageUrl ? <img src={card.imageUrl} alt="" className="size-full object-cover" /> : <Leaf className="size-9 text-[#77864c]" />}</div><p className="px-2 py-3 text-center text-sm font-semibold leading-5 text-[#39382a]">{card.name}</p></div>)}</div></Panel>
        </>}
    </main>;
}
