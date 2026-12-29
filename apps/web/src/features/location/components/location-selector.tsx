'use client';

import { ChevronDown, LocateFixed, MapPin, X } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { FormEvent, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { MARKETPLACE_LOCATION_COOKIE, parseLocationPreference, serializeLocationPreference } from '../location-cookie';
import { findPakistanCity, pakistanProvinces } from '../location-data';
import { hasSeenVisitorIntroduction, visitorIntroductionEligible, VISITOR_INTRODUCTION_DISMISSED } from '@/features/storefront/visitor-introduction';
import { CityCombobox } from './city-combobox';
import { MarketplaceLocationPreference } from '../types';
import { LocationPromptScope, locationPromptScopeForPath, locationPromptSessionKey } from '../location-prompt-policy';

const inputClass = 'h-12 w-full rounded-lg border border-[#ddcda9] bg-[#fffdf5] px-3 text-sm text-primary outline-none transition focus:border-[#b78f58] focus:ring-2 focus:ring-[#f0e3c6] disabled:cursor-not-allowed disabled:opacity-100';
const locationUpdatedEvent = 'marketplace-location-updated';

function readBrowserLocation() {
    const entry = document.cookie.split('; ').find(item => item.startsWith(`${MARKETPLACE_LOCATION_COOKIE}=`));
    return parseLocationPreference(entry?.slice(MARKETPLACE_LOCATION_COOKIE.length + 1));
}

export function LocationSelector({ placement = 'desktop', variant = 'header', autoPromptScope }: { placement?: 'desktop' | 'mobile'; variant?: 'header' | 'food-hero' | 'organic-hero'; autoPromptScope?: LocationPromptScope }) {
    const router = useRouter();
    const cityInputId = `${useId()}-city`;
    const pathname = usePathname();
    const [location, setLocation] = useState<MarketplaceLocationPreference | null>(null);
    const [open, setOpen] = useState(false);
    const [province, setProvince] = useState('');
    const [city, setCity] = useState('');
    const [area, setArea] = useState('');
    const [error, setError] = useState('');
    const promptRoute = useRef<string | null>(null);

    useEffect(() => {
        const saved = readBrowserLocation();
        setLocation(saved);
        setProvince(saved?.province ?? 'Punjab');
        setCity(saved?.city ?? 'Lahore');
        setArea(saved?.area ?? '');

        const placementMatches = placement === 'desktop'
            ? window.matchMedia('(min-width: 1024px)').matches
            : window.matchMedia('(max-width: 1023px)').matches;
        // Only the visible header selector owns the automatic prompt. Hero selectors
        // still open on click, without mounting an additional dialog.
        const promptScope = autoPromptScope ?? locationPromptScopeForPath(pathname);
        const routeKey = `${pathname}:${promptScope ?? ''}`;
        if (promptRoute.current !== routeKey) {
            setOpen(false);
            promptRoute.current = routeKey;
        }
        const promptForLocation = () => {
            if (readBrowserLocation() || variant !== 'header' || !placementMatches || !promptScope) return;
            if (visitorIntroductionEligible(pathname) && !hasSeenVisitorIntroduction()) return;
            try {
                const key = locationPromptSessionKey(promptScope);
                if (window.sessionStorage.getItem(key) !== '1') {
                    window.sessionStorage.setItem(key, '1');
                    setOpen(true);
                }
            } catch {
                // If browser storage is unavailable, keep the manual selector usable.
            }
        };
        promptForLocation();
        let introductionTimer: ReturnType<typeof setTimeout>;
        const introductionFinished = () => {
            // Let the introduction close (or its destination route mount) first.
            clearTimeout(introductionTimer);
            introductionTimer = setTimeout(promptForLocation, 300);
        };
        window.addEventListener(VISITOR_INTRODUCTION_DISMISSED, introductionFinished);

        const syncLocation = () => {
            const next = readBrowserLocation();
            setLocation(next);
            setProvince(next?.province ?? 'Punjab');
            setCity(next?.city ?? 'Lahore');
            setArea(next?.area ?? '');
            setOpen(false);
        };
        window.addEventListener(locationUpdatedEvent, syncLocation);
        return () => {
            clearTimeout(introductionTimer);
            window.removeEventListener(VISITOR_INTRODUCTION_DISMISSED, introductionFinished);
            window.removeEventListener(locationUpdatedEvent, syncLocation);
        };
    }, [placement, pathname, variant, autoPromptScope]);

    useEffect(() => {
        if (!open) return;
        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setOpen(false);
        };
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', closeOnEscape);
        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', closeOnEscape);
        };
    }, [open]);

    function persist(next: MarketplaceLocationPreference) {
        document.cookie = `${MARKETPLACE_LOCATION_COOKIE}=${serializeLocationPreference(next)}; Path=/; Max-Age=15552000; SameSite=Lax`;
        setLocation(next);
        setOpen(false);
        setError('');
        window.dispatchEvent(new Event(locationUpdatedEvent));
        router.refresh();
    }

    function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!province || !city.trim()) {
            setError('Choose a province and city.');
            return;
        }
        const recognizedCity = findPakistanCity(city);
        persist({
            countryCode: 'PK',
            countryName: 'Pakistan',
            province: recognizedCity?.province ?? province,
            city: recognizedCity?.city ?? city.trim(),
            area: area.trim() || undefined,
        });
    }

    const display = location?.area || location?.city || location?.province || 'Pakistan';
    return (
        <>
            <button type="button" onClick={() => setOpen(true)} className={variant === 'food-hero' ? 'inline-flex min-h-9 items-center gap-2 text-sm font-semibold text-[#4a2b1e] transition hover:text-[#9b482b]' : variant === 'organic-hero' ? 'inline-flex min-h-9 items-center gap-2 text-sm font-semibold text-[#423e30] transition hover:text-[#5c6e2d]' : 'flex h-10 min-w-10 shrink-0 items-center gap-2 border-l border-[#dbe3df] pl-3 text-sm text-[#3d514a]'} aria-label={`Delivery location: ${display}`}>
                <MapPin className={`size-4 shrink-0 ${variant === 'food-hero' ? 'text-[#653a24]' : variant === 'organic-hero' ? 'text-[#7b5d30]' : 'text-[#e56f51]'}`}/>
                {variant !== 'header' ? <span>Delivering to {display}</span> : <span className="hidden max-w-28 min-w-0 text-left leading-tight sm:block">
                    <span className="block text-[10px] uppercase text-[#7d8a85]">Deliver to</span>
                    <span className="block truncate font-semibold">{display}</span>
                </span>}
                <ChevronDown className={variant !== 'header' ? 'size-3.5' : 'hidden size-3.5 sm:block'}/>
            </button>

            {open ? createPortal(<div className="fixed inset-0 z-[100] grid place-items-center bg-black/55 p-4 backdrop-blur-[2px]" role="presentation" onMouseDown={event => {
                if (event.target === event.currentTarget) setOpen(false);
            }}>
                <section role="dialog" aria-modal="true" aria-labelledby="location-title" className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#dfd1ae] bg-[#fffdf7] shadow-[0_30px_90px_rgba(20,40,31,0.3)]">
                    <header className="flex items-start justify-between gap-5 border-b border-[#dfd1ae] px-6 py-6 sm:px-8">
                        <div className="flex items-start gap-4"><span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#e8f3ee] text-primary"><LocateFixed className="size-6"/></span><div><p className="text-xs font-bold uppercase tracking-[0.12em] text-clay">Delivery location</p><h2 id="location-title" className="mt-1 font-display text-3xl leading-tight text-primary">What should we show near you?</h2><p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">We use your city and area to show vendors and products that can serve your address.</p></div></div>
                        <button type="button" onClick={() => setOpen(false)} className="grid size-10 shrink-0 place-items-center rounded-full border border-border bg-background text-primary transition hover:border-gold hover:bg-gold/10" aria-label="Close location selector"><X className="size-5"/></button>
                    </header>

                    <form method="post" onSubmit={save} className="p-6 sm:p-8">
                        <label className="block text-sm font-semibold text-[#5f5a50]">Country<span className="relative mt-2 block"><select name="country" value="PK" disabled className={`${inputClass} appearance-none pr-11`}><option value="PK">Pakistan</option></select><ChevronDown aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-[#68735e]" /></span></label>
                        <div className="mt-5 grid gap-5 sm:grid-cols-2">
                            <label className="min-w-0 text-sm font-semibold text-[#5f5a50]">Province or territory<span className="relative mt-2 block"><select name="province" required value={province} onChange={event => { setProvince(event.target.value); setCity(''); setArea(''); setError(''); }} className={`${inputClass} appearance-none pr-11`}>{pakistanProvinces.map(item => <option key={item} value={item}>{item}</option>)}</select><ChevronDown aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-[#68735e]" /></span></label>
                            <div className="min-w-0"><label htmlFor={cityInputId} className="text-sm font-semibold text-[#5f5a50]">City</label><CityCombobox id={cityInputId} province={province} value={city} onChange={value => { setCity(value); setError(''); }} /></div>
                        </div>
                        <label className="mt-5 block text-sm font-semibold text-[#5f5a50]">Area or neighbourhood <span className="font-normal text-muted-foreground">(optional)</span><input value={area} onChange={event => setArea(event.target.value)} maxLength={120} placeholder="Gulberg, DHA, Model Town" className={`${inputClass} mt-2`}/></label>
                        <p className="mt-5 text-xs leading-5 text-muted-foreground">Your selected location is saved in this browser. Exact delivery eligibility and charges are confirmed at checkout.</p>
                        {error ? <div className="mt-4 rounded-md border border-[#edc1b8] bg-[#fff2ef] px-4 py-3 text-sm font-semibold text-[#8c3a18]" role="alert">{error}</div> : null}
                        <div className="mt-7 flex flex-col-reverse gap-3 border-t border-[#dfd1ae] pt-6 sm:flex-row sm:justify-between">
                            <button type="button" onClick={() => persist({ countryCode: 'PK', countryName: 'Pakistan' })} className="h-12 rounded-xl border border-[#ddcda9] bg-[#fffdf5] px-5 text-sm font-bold text-primary transition hover:border-gold hover:bg-gold/10">Browse all Pakistan</button>
                            <button className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-ivory transition hover:bg-forest-deep"><MapPin className="size-4"/>Use this location</button>
                        </div>
                    </form>
                </section>
            </div>, document.body) : null}
        </>
    );
}
