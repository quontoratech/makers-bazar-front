'use client';

import { ArrowDown, ArrowUp, Check, LoaderCircle, RefreshCw, Search, Trash2, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Button, Panel, PanelHeader } from '@marketplace/ui';
import { ServiceProviderCard } from '../types';

export function AdminFeaturedProviders() {
    const [providers, setProviders] = useState<ServiceProviderCard[]>([]);
    const [selected, setSelected] = useState<ServiceProviderCard[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [term, setTerm] = useState('');
    const [dirty, setDirty] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const load = useCallback(async () => {
        setLoading(true); setError('');
        try {
            const response = await fetch('/api/admin/storefront-providers?pageKey=services', { cache: 'no-store' });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Unable to load providers');
            setProviders(data.providers); setSelected(data.selected); setDirty(false);
        } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to load providers'); }
        finally { setLoading(false); }
    }, []);
    useEffect(() => { void load(); }, [load]);
    function update(next: ServiceProviderCard[]) { setSelected(next); setDirty(true); setMessage(''); setError(''); }
    function toggle(provider: ServiceProviderCard) {
        if (selected.some(item => item.vendorId === provider.vendorId)) update(selected.filter(item => item.vendorId !== provider.vendorId));
        else if (selected.length >= 24) setError('Choose up to 24 providers');
        else update([...selected, provider]);
    }
    function move(index: number, direction: number) {
        const target = index + direction;
        if (target < 0 || target >= selected.length) return;
        const next = [...selected]; [next[index], next[target]] = [next[target]!, next[index]!]; update(next);
    }
    async function save() {
        setSaving(true); setError(''); setMessage('');
        try {
            const response = await fetch('/api/admin/storefront-providers', { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pageKey: 'services', vendorIds: selected.map(item => item.vendorId) }) });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Unable to save providers');
            setSelected(data.selected); setDirty(false); setMessage('Featured service providers saved. The Services page now uses this selection.');
        } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to save providers'); }
        finally { setSaving(false); }
    }
    const matches = providers.filter(provider => `${provider.shopName} ${provider.subtitle}`.toLowerCase().includes(term.trim().toLowerCase()));
    return <section id="featured-providers-management" aria-labelledby="featured-providers-management-title" className="mx-auto w-full max-w-[1500px] px-4 pb-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-t border-[#dce5df] pt-7"><div><h2 id="featured-providers-management-title" className="font-sans text-xl font-bold text-[#26392f]">Featured service providers</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#63716c]">Choose approved service vendors and arrange their cards. Names, banners and reviews follow each vendor profile. Unavailable providers are hidden from visitors.</p></div><div className="flex gap-2"><Button variant="secondary" disabled={loading || saving} onClick={() => { if (!dirty || window.confirm('Discard unsaved provider changes?')) void load(); }}><RefreshCw className="size-4" />Reload providers</Button><Button disabled={loading || saving || !dirty} onClick={() => void save()}>{saving ? <LoaderCircle className="size-4 animate-spin" /> : <Check className="size-4" />}Save providers</Button></div></div>
        {error ? <p role="alert" className="mt-4 rounded-md bg-[#fff0ed] px-4 py-3 text-sm text-[#9d3f31]">{error}</p> : null}
        {message ? <p role="status" className="mt-4 rounded-md bg-[#edf8f2] px-4 py-3 text-sm text-[#236347]">{message}</p> : null}
        {dirty ? <p className="mt-4 text-sm font-medium text-[#8a632a]">Unsaved provider changes</p> : null}
        {loading ? <div className="grid min-h-40 place-items-center"><LoaderCircle aria-label="Loading providers" className="size-7 animate-spin text-[#255038]" /></div> : <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(280px,0.85fr)_minmax(0,1.5fr)]">
            <Panel className="overflow-hidden"><PanelHeader title="Available service providers" description={`${providers.length} approved service vendors`} /><label className="relative m-4 block"><Search className="absolute left-3 top-3 size-4 text-[#718079]" /><input aria-label="Search providers" placeholder="Search provider or service" value={term} onChange={event => setTerm(event.target.value)} className="h-10 w-full rounded-md border border-[#cdd8d3] pl-9 pr-3 text-sm outline-none focus:border-[#255038]" /></label><div className="max-h-96 overflow-y-auto border-t border-[#e4eae7] p-2">{matches.map(provider => <label key={provider.vendorId} className="flex items-start gap-3 rounded-md px-3 py-3 hover:bg-[#f1f7f3]"><input type="checkbox" disabled={saving} checked={selected.some(item => item.vendorId === provider.vendorId)} onChange={() => toggle(provider)} className="mt-1 size-4 accent-[#255038]" /><span><span className="block text-sm font-semibold text-[#34483f]">{provider.shopName}</span><span className="mt-1 block text-xs text-[#718079]">{provider.subtitle}</span></span></label>)}{!matches.length ? <p className="p-4 text-sm text-[#718079]">No matching approved service providers.</p> : null}</div></Panel>
            <Panel className="overflow-hidden"><PanelHeader title={`Selected providers (${selected.length}/24)`} description="Cards appear in this order. Saving an empty selection hides this section." /><div className="divide-y divide-[#e4eae7]">{selected.map((provider, index) => <div key={provider.vendorId} className="flex flex-wrap items-center gap-3 p-4"><div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#f5e9ee]">{provider.imageUrl ? <img src={provider.imageUrl} alt="" className="size-full object-cover" /> : <Users className="size-7 text-[#8c5674]" />}</div><div className="min-w-0 flex-1"><p className="text-sm font-bold text-[#34483f]">{index + 1}. {provider.shopName}</p><p className="mt-1 text-xs text-[#718079]">{provider.subtitle}</p>{!provider.isActive ? <p className="mt-1 text-xs font-semibold text-[#9d3f31]">Unavailable. Remove this provider before saving.</p> : null}</div><div className="flex gap-1"><button type="button" aria-label={`Move provider ${provider.shopName} up`} disabled={saving || index === 0} onClick={() => move(index, -1)} className="grid size-9 place-items-center rounded-md border border-[#cdd8d3] disabled:opacity-30"><ArrowUp className="size-4" /></button><button type="button" aria-label={`Move provider ${provider.shopName} down`} disabled={saving || index === selected.length - 1} onClick={() => move(index, 1)} className="grid size-9 place-items-center rounded-md border border-[#cdd8d3] disabled:opacity-30"><ArrowDown className="size-4" /></button><button type="button" aria-label={`Remove provider ${provider.shopName}`} disabled={saving} onClick={() => update(selected.filter(item => item.vendorId !== provider.vendorId))} className="grid size-9 place-items-center rounded-md border border-[#e8c8c1] text-[#9d3f31]"><Trash2 className="size-4" /></button></div></div>)}{!selected.length ? <p className="p-8 text-center text-sm text-[#718079]">Select service providers to feature on the Services page.</p> : null}</div></Panel>
        </div>}
    </section>;
}
