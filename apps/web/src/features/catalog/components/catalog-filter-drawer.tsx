'use client';

import { CityCombobox } from '@/features/location/components/city-combobox';
import { findPakistanCity, pakistanProvinces } from '@/features/location/location-data';
import { MARKETPLACE_LOCATION_COOKIE, parseLocationPreference, serializeLocationPreference } from '@/features/location/location-cookie';
import type { MarketplaceLocationPreference } from '@/features/location/types';
import { CatalogSearchInput } from '@/features/search/catalog-search-input';

import { ChevronDown, MapPin, Search, SlidersHorizontal, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { FormEvent, ReactNode, useEffect, useRef, useState, useTransition } from 'react';

type SearchParams = Record<string, string | string[] | undefined>;
interface Option { value: string; label: string; }
interface Props {
    params: SearchParams;
    deliveryLocation: MarketplaceLocationPreference | null;
    categories: Array<{ code: string; name: string }>;
    productTypes: Option[];
    dietaryOptions: string[];
    availabilityOptions: Option[];
    activeFilterCount: number;
}
const fieldClass = 'mt-2 h-11 w-full min-w-0 rounded-md border border-primary/35 bg-card px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15';
const choiceClass = 'catalog-filter-choice size-5 shrink-0 cursor-pointer';
const filterKeys = ['q', 'category', 'type', 'vendor', 'location', 'minPrice', 'maxPrice', 'rating', 'availability', 'deliveryTime', 'dateFrom', 'dateTo', 'dietary', 'sort', 'sale'];
const prices = [
    { value: 'any', label: 'Any price', min: '', max: '' },
    { value: 'under1000', label: 'Under PKR 1,000', min: '', max: '999.99' },
    { value: '1000to5000', label: 'PKR 1,000 to PKR 5,000', min: '1000', max: '5000' },
    { value: '5000to10000', label: 'PKR 5,000 to PKR 10,000', min: '5000', max: '10000' },
    { value: 'over10000', label: 'PKR 10,000 and above', min: '10000', max: '' },
    { value: 'custom', label: 'Custom', min: '', max: '' },
];
function value(params: SearchParams, key: string) { const item = params[key]; return Array.isArray(item) ? item[0] ?? '' : item ?? ''; }
function searchParams(params: SearchParams) {
    const result = new URLSearchParams();
    Object.entries(params).forEach(([key, values]) => (Array.isArray(values) ? values : [values]).forEach(item => { if (item) result.append(key, item); }));
    return result;
}
function href(params: URLSearchParams) { return `/shop${params.size ? `?${params}` : ''}#products`; }

export function CatalogFilterDrawer(props: Props) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const activeFilterCount = props.activeFilterCount + Number(Boolean(props.deliveryLocation?.city || props.deliveryLocation?.province || props.deliveryLocation?.area));
    const dialogRef = useRef<HTMLDialogElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const formRef = useRef<HTMLFormElement>(null);
    const [open, setOpen] = useState(false);
    const initialMin = value(props.params, 'minPrice'), initialMax = value(props.params, 'maxPrice');
    const initialPrice = prices.find(option => option.value !== 'custom' && option.min === initialMin && option.max === initialMax)?.value ?? 'custom';
    const [priceRange, setPriceRange] = useState(initialPrice);
    const [minimum, setMinimum] = useState(initialMin), [maximum, setMaximum] = useState(initialMax);
    const [error, setError] = useState('');
    const [city, setCity] = useState(props.deliveryLocation?.city ?? '');
    const [province, setProvince] = useState(props.deliveryLocation?.province ?? '');
    const deliveryArea = city === props.deliveryLocation?.city && province === props.deliveryLocation?.province ? props.deliveryLocation?.area : undefined;
    const deliveryLabel = [deliveryArea, city.trim(), province].filter(Boolean).join(', ') || 'all Pakistan';
    const selectedDietary = new Set(Array.isArray(props.params.dietary) ? props.params.dietary : props.params.dietary ? [props.params.dietary] : []);
    const dietaryChoices = [...new Set([...props.dietaryOptions, ...selectedDietary])];
    const selectedPrice = prices.find(option => option.value === priceRange)!;

    useEffect(() => {
        if (!open) return;
        const dialog = dialogRef.current;
        if (!dialog) return;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        if (!dialog.open) dialog.showModal();
        dialog.querySelector('.catalog-filter-scroll')?.scrollTo({ top: 0 });
        return () => { if (dialog.open) dialog.close(); document.body.style.overflow = previousOverflow; triggerRef.current?.focus({ preventScroll: true }); };
    }, [open]);

    function openFilters() {
        formRef.current?.reset();
        setCity(props.deliveryLocation?.city ?? ''); setProvince(props.deliveryLocation?.province ?? '');
        setPriceRange(initialPrice); setMinimum(initialMin); setMaximum(initialMax); setError(''); setOpen(true);
    }
    function resetFilters() {
        for (const element of Array.from(formRef.current?.elements ?? [])) {
            if (element instanceof HTMLInputElement && element.type === 'radio' && element.name === 'type') element.checked = element.value === '';
            else if (element instanceof HTMLInputElement && element.type === 'checkbox') element.checked = false;
            else if (element instanceof HTMLInputElement && !['radio', 'hidden'].includes(element.type)) element.value = '';
            else if (element instanceof HTMLSelectElement) element.value = '';
        }
        setCity(''); setProvince('');
        setPriceRange('any'); setMinimum(''); setMaximum(''); setError('');
    }
    function applyFilters(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const min = String(data.get('minPrice') ?? ''), max = String(data.get('maxPrice') ?? '');
        if (min && max && Number(min) > Number(max)) { setError('The maximum price must be greater than or equal to the minimum price.'); return; }
        const recognizedCity = findPakistanCity(city);
        if (city.trim() && !recognizedCity && !province) { setError('Choose a province for this city.'); return; }
        if (!city.trim() && province) { setError('Choose a city or select All Pakistan.'); return; }
        const location: MarketplaceLocationPreference = {
            countryCode: 'PK', countryName: 'Pakistan',
            city: recognizedCity?.city ?? (city.trim() || undefined),
            province: recognizedCity?.province ?? (province || undefined),
            area: deliveryArea,
        };
        const serialized = serializeLocationPreference(location);
        const current = props.deliveryLocation;
        const locationChanged = !current || current.city !== location.city || current.province !== location.province || current.area !== location.area;
        if (locationChanged) {
            try {
                document.cookie = `${MARKETPLACE_LOCATION_COOKIE}=${serialized}; Path=/; Max-Age=15552000; SameSite=Lax`;
                const saved = parseLocationPreference(document.cookie.split('; ').find(item => item.startsWith(`${MARKETPLACE_LOCATION_COOKIE}=`))?.slice(MARKETPLACE_LOCATION_COOKIE.length + 1));
                if (!saved || saved.city !== location.city || saved.province !== location.province || saved.area !== location.area) throw new Error('Location was not saved');
            } catch { setError('Your delivery city could not be saved. Allow cookies and try again.'); return; }
            window.dispatchEvent(new Event('marketplace-location-updated'));
        }
        const next = searchParams(props.params);
        [...filterKeys, 'page'].forEach(key => next.delete(key));
        data.forEach((item, key) => { if (filterKeys.includes(key) && typeof item === 'string' && item.trim() && !(key === 'sort' && item === 'RELEVANCE')) next.append(key, item.trim()); });
        setOpen(false);
        startTransition(() => {
            router.push(href(next));
            if (locationChanged) router.refresh();
        });
    }

    return <>
        <button ref={triggerRef} type="button" onClick={openFilters} disabled={isPending} aria-busy={isPending} aria-expanded={open} aria-controls="catalog-filter-dialog" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-primary/20 bg-secondary px-5 py-2.5 text-sm font-semibold text-foreground transition hover:border-primary/50 hover:bg-primary/10">
            <SlidersHorizontal aria-hidden="true" className="size-4" />{isPending ? 'Updating…' : 'Filters'}{activeFilterCount ? <span className="grid size-5 place-items-center rounded-full bg-primary text-[0.65rem] text-ivory">{activeFilterCount}</span> : null}
        </button>
        <dialog ref={dialogRef} id="catalog-filter-dialog" aria-labelledby="catalog-filter-title" onCancel={event => { event.preventDefault(); setOpen(false); }} onClose={() => setOpen(false)} onClick={event => {
            if (event.target === event.currentTarget) {
                const bounds = event.currentTarget.getBoundingClientRect();
                if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) setOpen(false);
            }
        }} className="makers-theme fixed left-0 top-0 m-0 h-dvh max-h-none w-[calc(100vw-56px)] max-w-[580px] overflow-visible border-0 bg-transparent p-0 text-foreground backdrop:bg-[#30251c]/40">
            <div className="catalog-filter-panel flex h-full flex-col overflow-hidden rounded-r-xl bg-card shadow-[12px_0_60px_rgba(20,32,24,0.18)]">
                <header className="flex shrink-0 items-center justify-between gap-4 border-b border-primary/15 px-6 py-3 sm:px-10">
                    <h2 id="catalog-filter-title" className="font-display text-2xl font-semibold text-primary">Filters</h2>
                    <button type="button" onClick={() => setOpen(false)} aria-label="Close filters" className="grid size-10 shrink-0 place-items-center rounded-full border border-primary/20 text-primary transition hover:bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"><X className="size-5" /></button>
                </header>
                <form ref={formRef} action="/shop#products" onSubmit={applyFilters} className="flex min-h-0 flex-1 flex-col">
                    <div className="catalog-filter-scroll min-h-0 flex-1 space-y-7 overflow-y-auto overscroll-contain px-6 pb-8 pt-8 sm:px-10 sm:pt-10">
                        <label className="block text-sm font-bold">Search<span className="relative mt-2 flex h-11 w-full items-center"><Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground" /><CatalogSearchInput id="catalog-filter-search" anchor="input" name="q" defaultValue={value(props.params, 'q')} placeholder="Search products…" className={`${fieldClass} !mt-0 pl-10 pr-3 font-normal`} /></span></label>
                        <div role="group" aria-labelledby="catalog-filter-delivery-title" className="space-y-4 rounded-lg border border-primary/15 bg-primary/[0.03] p-4">
                            <h3 id="catalog-filter-delivery-title" style={{ fontFamily: 'inherit', fontWeight: 700 }} className="flex items-center gap-2 text-sm font-bold leading-5 text-primary"><MapPin aria-hidden="true" className="size-4 shrink-0" />Delivery location</h3>
                            <div><label htmlFor="catalog-filter-city" className="text-sm font-bold">City</label><CityCombobox id="catalog-filter-city" province={province} value={city} required={false} allCities onChange={next => { setCity(next); const known = findPakistanCity(next); if (known) setProvince(known.province); else if (!next.trim()) setProvince(''); setError(''); }} /></div>
                            <label htmlFor="catalog-filter-province" className="block text-sm font-bold">Province / territory<span className="relative mt-2 block"><select id="catalog-filter-province" name="deliveryProvince" value={province} onChange={event => { setProvince(event.target.value); setCity(''); setError(''); }} className={`${fieldClass} !mt-0 appearance-none pr-11`}><option value="">Choose a province</option>{pakistanProvinces.map(item => <option key={item} value={item}>{item}</option>)}</select><ChevronDown aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-primary/70" /></span></label>
                            <p data-filter-delivery-summary className="text-xs font-normal leading-5 text-muted-foreground">Available for <strong className="text-primary">{deliveryLabel}</strong>. Includes makers offering nationwide delivery.</p>
                            <button type="button" onClick={() => { setCity(''); setProvince(''); setError(''); }} className="text-xs font-semibold text-primary underline underline-offset-4">All Pakistan</button>
                        </div>
                        <fieldset><legend className="mb-2 text-sm font-bold">Special offers</legend><label className="flex items-center gap-2.5 text-sm"><input type="checkbox" name="sale" value="1" defaultChecked={value(props.params, 'sale') === '1'} className={choiceClass} />On sale</label></fieldset>
                        <fieldset><legend className="mb-2 text-sm font-bold">Item type</legend><div className="space-y-2"><label className="flex items-center gap-2.5 text-sm"><input type="radio" name="type" value="" defaultChecked={!value(props.params, 'type')} className={choiceClass} />All items</label>{props.productTypes.map(option => <label key={option.value} className="flex items-center gap-2.5 text-sm"><input type="radio" name="type" value={option.value.toLowerCase()} defaultChecked={value(props.params, 'type').toUpperCase() === option.value.toUpperCase()} className={choiceClass} />{option.label}</label>)}</div></fieldset>
                        <fieldset><legend className="mb-2 text-sm font-bold">Price (PKR)</legend><div className="space-y-2">{prices.map(option => <label key={option.value} className="flex items-center gap-2.5 text-sm"><input type="radio" name="pricePreset" value={option.value} checked={priceRange === option.value} onChange={() => { setPriceRange(option.value); setError(''); }} className={choiceClass} />{option.label}</label>)}</div>
                            <input type="hidden" name="minPrice" value={priceRange === 'custom' ? minimum : selectedPrice.min} /><input type="hidden" name="maxPrice" value={priceRange === 'custom' ? maximum : selectedPrice.max} />
                            <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 pl-7"><input type="number" step="0.01" min="0" aria-label="Minimum price" placeholder="Low" value={minimum} onChange={event => { setPriceRange('custom'); setMinimum(event.target.value); }} className={`${fieldClass} !mt-0`} /><span className="text-xs text-muted-foreground">to</span><input type="number" step="0.01" min="0" aria-label="Maximum price" placeholder="High" value={maximum} onChange={event => { setPriceRange('custom'); setMaximum(event.target.value); }} className={`${fieldClass} !mt-0`} /></div>
                        </fieldset>
                        <FilterSelect label="Category" name="category" selected={value(props.params, 'category')}><option value="">All categories</option>{props.categories.map(category => <option key={category.code} value={category.code}>{category.name}</option>)}</FilterSelect>
                        <FilterSelect label="Availability" name="availability" selected={value(props.params, 'availability')}>{props.availabilityOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</FilterSelect>
                        {dietaryChoices.length ? <fieldset><legend className="mb-2 text-sm font-bold">Dietary tags</legend><div className="space-y-2">{dietaryChoices.map(tag => <label key={tag} className="flex items-center gap-2.5 text-sm"><input type="checkbox" name="dietary" value={tag} defaultChecked={selectedDietary.has(tag)} className={choiceClass} />{tag}</label>)}</div></fieldset> : null}
                    </div>
                    {error ? <p role="alert" className="border-t border-border bg-[#fff0ec] px-6 py-3 text-sm text-[#963d2c] sm:px-10">{error}</p> : null}
                    <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-primary/15 bg-card px-6 py-4 sm:px-10"><button type="button" onClick={resetFilters} className="rounded-full border border-primary/30 px-5 py-2.5 text-sm font-semibold hover:bg-secondary">Reset</button><button type="submit" className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-ivory hover:bg-forest-deep">Show results</button></footer>
                </form>
            </div>
        </dialog>
        <style>{`#catalog-filter-dialog .catalog-filter-choice{-webkit-appearance:none;appearance:none;box-sizing:border-box;border:1.5px solid #9da99f;background-color:#fffdf6;background-position:center;background-repeat:no-repeat;color:#255038;color-scheme:light;transition:border-color .15s,background-color .15s}
#catalog-filter-dialog .catalog-filter-choice[type=radio]{border-radius:50%}
#catalog-filter-dialog .catalog-filter-choice[type=radio]:checked{border-color:#255038;background-image:radial-gradient(circle,#255038 0 4px,transparent 4.5px)}
#catalog-filter-dialog .catalog-filter-choice[type=checkbox]{border-radius:4px}
#catalog-filter-dialog .catalog-filter-choice[type=checkbox]:checked{border-color:#255038;background-color:#255038;background-size:15px 15px;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='m4 10 4 4 8-8' fill='none' stroke='%23fffdf6' stroke-width='2.3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")}
#catalog-filter-dialog .catalog-filter-choice:hover{border-color:#255038}
#catalog-filter-dialog .catalog-filter-choice:focus-visible{outline:2px solid #255038;outline-offset:3px}
@media(forced-colors:active){#catalog-filter-dialog .catalog-filter-choice{-webkit-appearance:auto;appearance:auto;background-image:none}}
@keyframes catalog-filter-enter{from{transform:translateX(-100%)}to{transform:translateX(0)}}#catalog-filter-dialog[open] .catalog-filter-panel{animation:catalog-filter-enter .25s ease-out}@media(prefers-reduced-motion:reduce){#catalog-filter-dialog[open] .catalog-filter-panel{animation:none}}`}</style>
    </>;
}

function FilterSelect({ label, name, selected, children }: { label: string; name: string; selected: string; children: ReactNode }) {
    return <label className="block text-sm font-bold">{label}<span className="relative mt-2 block"><select name={name} defaultValue={selected} className={`${fieldClass} !mt-0 appearance-none pr-11`}>{children}</select><ChevronDown aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-primary/70" /></span></label>;
}
