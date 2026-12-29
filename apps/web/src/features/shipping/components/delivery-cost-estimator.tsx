'use client';
import { LoaderCircle, Truck } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { MARKETPLACE_LOCATION_COOKIE, parseLocationPreference } from '@/features/location/location-cookie';
import type { MarketplaceShippingQuote } from '../types';
import { ShippingQuoteBreakdown } from './shipping-quote-breakdown';

export function DeliveryCostEstimator({ items, onQuoteChange, disabled = false }: { items: Array<{ variantId: string; quantity: number }>; onQuoteChange?: (quote: MarketplaceShippingQuote | null) => void; disabled?: boolean }) {
    const [city, setCity] = useState(''); const [province, setProvince] = useState(''); const [postalCode, setPostalCode] = useState('');
    const [quote, setQuote] = useState<MarketplaceShippingQuote | null>(null); const [stamp, setStamp] = useState('');
    const [loading, setLoading] = useState(false); const [error, setError] = useState('');
    const request = useRef<AbortController | null>(null);
    const itemsKey = JSON.stringify(items.map(item => [item.variantId, item.quantity]));
    const callback = useRef(onQuoteChange); callback.current = onQuoteChange;
    function clearQuote() { request.current?.abort(); setQuote(null); setError(''); setLoading(false); callback.current?.(null); }
    useEffect(() => {
        const raw = document.cookie.split('; ').find(value => value.startsWith(`${MARKETPLACE_LOCATION_COOKIE}=`));
        const location = parseLocationPreference(raw?.slice(MARKETPLACE_LOCATION_COOKIE.length + 1));
        if (location?.city) setCity(location.city); if (location?.province) setProvince(location.province);
    }, []);
    useEffect(() => { clearQuote(); return () => request.current?.abort(); }, [itemsKey, disabled]);
    async function calculate(event: FormEvent<HTMLFormElement>) {
        event.preventDefault(); if (disabled || !items.length) return;
        request.current?.abort(); const controller = new AbortController(); request.current = controller;
        setQuote(null); setError(''); setLoading(true); callback.current?.(null);
        try {
            const response = await fetch('/api/checkout/shipping-quote', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items, destination: { city: city.trim(), province: province.trim(), postalCode: postalCode.trim() } }), signal: controller.signal });
            const result = await response.json() as MarketplaceShippingQuote & { message?: string };
            if (!response.ok) throw new Error(result.message || 'Delivery is unavailable for this destination.');
            if (!controller.signal.aborted) { setQuote(result); setStamp(new Date().toISOString()); callback.current?.(result); }
        } catch (failure) { if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : 'Unable to calculate delivery.'); }
        finally { if (!controller.signal.aborted) setLoading(false); }
    }
    const field = 'mt-1 h-10 w-full min-w-0 rounded-lg border border-[#d6cfb7] bg-[#fffdf7] px-3 text-sm text-[#40554a] outline-none focus:border-[#255038]';
    return <section data-delivery-estimator className="mt-5 rounded-xl border border-[#dcd4bc] bg-[#fffdf7] p-4">
        <h3 className="flex items-center gap-2 font-sans text-sm font-bold text-[#255038]"><Truck aria-hidden="true" className="size-4" />Check delivery cost & arrival</h3><p className="mt-2 text-xs leading-5 text-[#687770]">Get an estimate for these items before checkout. Charges follow each maker’s delivery profile.</p>
        {disabled ? <p className="mt-3 text-xs leading-5 text-[#8c6538]">Delivery quotes resume when this maker reopens.</p> : <form method="post" onSubmit={calculate} className="mt-3 space-y-3">
            <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2"><label className="min-w-0 text-xs font-semibold text-[#526958]">City<input data-shipping-city required minLength={2} maxLength={120} value={city} onChange={event => { setCity(event.target.value); clearQuote(); }} className={field} autoComplete="address-level2" /></label><label className="min-w-0 text-xs font-semibold text-[#526958]">Province<input data-shipping-province required minLength={2} maxLength={120} value={province} onChange={event => { setProvince(event.target.value); clearQuote(); }} className={field} autoComplete="address-level1" /></label><label className="min-w-0 text-xs font-semibold text-[#526958]">Postal code<input data-shipping-postal required maxLength={20} value={postalCode} onChange={event => { setPostalCode(event.target.value); clearQuote(); }} className={field} autoComplete="postal-code" /></label></div>
            <button type="submit" disabled={loading || !items.length} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#255038] px-4 text-xs font-semibold text-white disabled:opacity-50">{loading ? <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" /> : null}{loading ? 'Calculating…' : 'Calculate delivery'}</button>
        </form>}
        {error ? <p role="alert" className="mt-3 text-xs leading-5 text-[#8c3a18]">{error}</p> : null}
        <div aria-live="polite">{quote ? <ShippingQuoteBreakdown quote={quote} asOf={stamp} /> : null}</div>
    </section>;
}
