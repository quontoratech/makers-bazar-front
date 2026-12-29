'use client';

import { ArrowRight, FolderSearch, LoaderCircle, Search } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CSSProperties, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import type { CatalogSuggestion } from './catalog-search';

interface Props {
    id: string;
    name?: string;
    defaultValue?: string;
    placeholder?: string;
    className?: string;
    productTypes?: string[];
    anchor?: 'form' | 'input';
}

/** Uses the surrounding GET form, so submitting a search still works without suggestions. */
export function CatalogSearchInput({ id, name = 'q', defaultValue = '', placeholder, className = '', productTypes, anchor = 'form' }: Props) {
    const inputRef = useRef<HTMLInputElement>(null);
    const popupRef = useRef<HTMLDivElement>(null);
    const [query, setQuery] = useState(defaultValue);
    const [open, setOpen] = useState(false);
    const [composing, setComposing] = useState(false);
    const [scope, setScope] = useState('');
    const [suggestions, setSuggestions] = useState<CatalogSuggestion[]>([]);
    const [loading, setLoading] = useState(false);
    const [unavailable, setUnavailable] = useState(false);
    const [active, setActive] = useState(-1);
    const [portal, setPortal] = useState<HTMLElement | null>(null);
    const [position, setPosition] = useState<CSSProperties>({ visibility: 'hidden' });
    const pathname = usePathname();
    const types = productTypes?.join(',') ?? '';
    const listId = `${id}-suggestions`;
    const visible = open && query.trim().length >= 2 && !composing;

    function updateScope() {
        const form = inputRef.current?.form;
        const data = form ? new FormData(form) : null;
        const params = new URLSearchParams();
        const selectedTypes = types || String(data?.get('type') ?? '');
        if (selectedTypes) params.set('types', selectedTypes);
        const category = String(data?.get('category') ?? '');
        if (category) params.set('category', category);
        for (const tag of data?.getAll('dietary') ?? []) if (typeof tag === 'string') params.append('dietary', tag);
        setScope(params.toString());
    }

    function resultsHref() {
        const form = inputRef.current?.form;
        const url = new URL(form?.getAttribute('action') || '/shop', window.location.origin);
        if (form) new FormData(form).forEach((value, key) => { if (typeof value === 'string' && value.trim()) url.searchParams.append(key, value.trim()); });
        url.searchParams.set(name, query.trim());
        return `${url.pathname}${url.search}${url.hash || (url.pathname === '/shop' ? '#products' : '')}`;
    }

    useEffect(() => { setOpen(false); setActive(-1); }, [pathname]);
    useEffect(() => {
        const input = inputRef.current;
        const form = input?.form;
        function reset() { queueMicrotask(() => { setQuery(input?.value ?? ''); setOpen(false); setSuggestions([]); updateScope(); }); }
        function locationChanged() { setSuggestions([]); setOpen(false); }
        form?.addEventListener('change', updateScope);
        form?.addEventListener('reset', reset);
        window.addEventListener('marketplace-location-updated', locationChanged);
        return () => { form?.removeEventListener('change', updateScope); form?.removeEventListener('reset', reset); window.removeEventListener('marketplace-location-updated', locationChanged); };
    }, [types]);

    useEffect(() => {
        setSuggestions([]); setActive(-1); setUnavailable(false);
        if (!visible) { setLoading(false); return; }
        const controller = new AbortController();
        setLoading(true);
        const timer = window.setTimeout(async () => {
            try {
                const params = new URLSearchParams(scope); params.set('q', query.trim());
                const response = await fetch(`/api/search/suggestions?${params}`, { signal: controller.signal });
                if (!response.ok) throw new Error('Suggestions unavailable');
                const data = await response.json() as { suggestions: CatalogSuggestion[] };
                if (!controller.signal.aborted) { setSuggestions(data.suggestions.map(item => {
                    if (item.kind !== 'category') return item;
                    const url = new URL(item.href, window.location.origin);
                    const context = new URLSearchParams(scope);
                    const selected = (context.get('types') ?? '').split(',').filter(Boolean);
                    if (selected.length === 1) url.searchParams.set('type', selected[0]!.toLowerCase());
                    for (const tag of context.getAll('dietary')) url.searchParams.append('dietary', tag);
                    return { ...item, href: `${url.pathname}${url.search}${url.hash}` };
                })); setLoading(false); }
            } catch { if (!controller.signal.aborted) { setUnavailable(true); setLoading(false); } }
        }, 200);
        return () => { window.clearTimeout(timer); controller.abort(); };
    }, [query, scope, visible]);

    useEffect(() => {
        if (!visible) return;
        const input = inputRef.current!;
        setPortal(input.closest('dialog') ?? document.body);
        function place() {
            const bounds = (anchor === 'form' ? input.form : input)?.getBoundingClientRect() ?? input.getBoundingClientRect();
            const viewport = window.visualViewport;
            const height = viewport?.height ?? window.innerHeight;
            const width = Math.min(560, Math.max(280, bounds.width), window.innerWidth - 24);
            const below = height - bounds.bottom - 20;
            const above = bounds.top - 20;
            const useAbove = below < 180 && above > below;
            const maxHeight = Math.max(100, Math.min(430, useAbove ? above : below));
            setPosition({ position: 'fixed', width, left: Math.max(12, Math.min(bounds.left, window.innerWidth - width - 12)), ...(useAbove ? { bottom: window.innerHeight - bounds.top + 8 } : { top: bounds.bottom + 8 }), maxHeight, visibility: bounds.bottom > 0 && bounds.top < height ? 'visible' : 'hidden' });
        }
        function outside(event: PointerEvent) { if (!input.contains(event.target as Node) && !popupRef.current?.contains(event.target as Node)) setOpen(false); }
        function close() { setOpen(false); }
        place();
        window.addEventListener('resize', place); window.addEventListener('scroll', place, true); window.visualViewport?.addEventListener('resize', place);
        document.addEventListener('pointerdown', outside); input.form?.addEventListener('submit', close); input.closest('dialog')?.addEventListener('close', close);
        return () => { window.removeEventListener('resize', place); window.removeEventListener('scroll', place, true); window.visualViewport?.removeEventListener('resize', place); document.removeEventListener('pointerdown', outside); input.form?.removeEventListener('submit', close); input.closest('dialog')?.removeEventListener('close', close); };
    }, [visible, anchor]);

    useEffect(() => { if (active >= 0) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: 'nearest' }); }, [active, listId]);

    const options: CatalogSuggestion[] = visible ? [...suggestions, { id: 'all-results', kind: 'category', label: `Search for “${query.trim()}”`, detail: 'View all results', href: resultsHref() }] : [];

    return <div className="relative flex min-w-0 flex-1 items-center self-stretch">
        <input ref={inputRef} id={id} name={name} type="search" defaultValue={defaultValue} maxLength={120} placeholder={placeholder} autoComplete="off" spellCheck={false} role="combobox" aria-autocomplete="list" aria-expanded={visible} aria-controls={visible ? listId : undefined} aria-activedescendant={visible && active >= 0 ? `${listId}-${active}` : undefined} className={`h-full w-full min-w-0 ${className}`}
            onChange={event => { setQuery(event.target.value); setOpen(true); setActive(-1); updateScope(); }}
            onFocus={() => { setQuery(inputRef.current?.value ?? ''); updateScope(); setOpen(true); }}
            onBlur={() => setOpen(false)}
            onCompositionStart={() => setComposing(true)} onCompositionEnd={event => { setComposing(false); setQuery(event.currentTarget.value); }}
            onKeyDown={event => {
                if (composing || event.nativeEvent.isComposing) return;
                if (event.key === 'Escape' && visible) { event.preventDefault(); event.stopPropagation(); setOpen(false); setActive(-1); }
                else if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && query.trim().length >= 2) { event.preventDefault(); setOpen(true); setActive(current => event.key === 'ArrowDown' ? (current + 1) % Math.max(1, options.length) : current <= 0 ? options.length - 1 : current - 1); }
                else if (event.key === 'Enter' && visible && active >= 0) { event.preventDefault(); document.getElementById(`${listId}-${active}`)?.click(); setOpen(false); }
            }} />
        {visible && portal ? createPortal(<div ref={popupRef} className="makers-theme z-[150] overflow-y-auto overscroll-contain rounded-2xl border border-primary/15 bg-card p-2 text-foreground shadow-[0_12px_40px_rgba(20,40,25,0.18)]" style={position} onMouseDown={event => event.preventDefault()}>
            <p role="status" aria-live="polite" className="flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground">{loading ? <><LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" />Finding matches…</> : unavailable ? 'Suggestions unavailable. You can still search below.' : suggestions.length ? 'Products and categories' : 'No suggestions yet. Try searching below.'}</p>
            <ul id={listId} role="listbox" aria-label="Search suggestions">
                {options.map((item, index) => <li key={item.id} role="presentation"><Link id={`${listId}-${index}`} role="option" aria-selected={active === index} tabIndex={-1} href={item.href} onMouseEnter={() => setActive(index)} onClick={() => setOpen(false)} className={`flex min-h-14 items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors ${active === index ? 'bg-primary/10' : 'hover:bg-primary/5'} ${item.id === 'all-results' ? 'mt-1 border-t border-primary/10 font-semibold' : ''}`}>
                    {item.image ? <img src={item.image} alt="" width={44} height={44} className="size-11 shrink-0 rounded-lg bg-secondary object-cover" /> : item.id === 'all-results' ? <Search aria-hidden="true" className="size-5 shrink-0 text-primary" /> : <FolderSearch aria-hidden="true" className="size-5 shrink-0 text-primary" />}
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold leading-5">{item.label}</span><span className="block truncate text-xs leading-5 text-muted-foreground">{item.kind === 'category' && item.id !== 'all-results' ? 'Category · ' : ''}{item.detail}{item.sponsored ? ' · Sponsored' : ''}</span></span>
                    {item.price != null ? <span className="shrink-0 text-xs font-semibold text-primary">PKR {item.price.toLocaleString('en-PK')}</span> : <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-primary" />}
                </Link></li>)}
            </ul>
        </div>, portal) : null}
    </div>;
}
