'use client';
import { Banknote, LoaderCircle } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

interface PaymentOption { code: string; name: string; description: string }
export function PaymentInformation({ onAvailabilityChange }: { onAvailabilityChange?: (available: boolean) => void }) {
    const [options, setOptions] = useState<PaymentOption[] | null>(null);
    const [error, setError] = useState('');
    const [retry, setRetry] = useState(0);
    useEffect(() => {
        const controller = new AbortController();
        setOptions(null); setError(''); onAvailabilityChange?.(false);
        void fetch('/api/checkout/payment-options', { cache: 'no-store', signal: controller.signal })
            .then(async response => { if (!response.ok) throw new Error('Unable to confirm payment availability.'); return response.json() as Promise<{ options: PaymentOption[] }>; })
            .then(result => { if (!controller.signal.aborted) { setOptions(result.options); onAvailabilityChange?.(result.options.length > 0); } })
            .catch(() => { if (!controller.signal.aborted) { setError('Payment availability could not be confirmed. Please try again.'); onAvailabilityChange?.(false); } });
        return () => controller.abort();
    }, [onAvailabilityChange, retry]);
    return <section data-payment-information aria-label="Available payment methods" className="mt-5 rounded-xl border border-[#dcd4bd] bg-[#f7f3e8] p-4 text-[#40554a]">
        <h3 className="flex items-center gap-2 font-sans text-xs font-bold text-[#255038]"><Banknote aria-hidden="true" className="size-4" />Available payment method</h3>
        {error ? <p role="alert" className="mt-2 text-xs leading-5 text-[#8c3a18]">{error}</p> : options === null ? <p role="status" className="mt-2 flex items-center gap-2 text-xs"><LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" />Checking payment availability…</p> : options.length ? <>{options.map(option => <div key={option.code} data-payment-code={option.code}><p className="mt-3 text-sm font-semibold text-[#255038]">{option.name}</p><p className="mt-2 text-xs leading-5">{option.description}</p></div>)}<p className="mt-2 text-xs leading-5">Follow the payment instructions provided by the marketplace team. The order remains awaiting confirmation until the company records receipt. Final payment eligibility is checked again when you place the order.</p></> : <p role="alert" className="mt-3 text-xs leading-5 text-[#8c3a18]">No supported payment method is currently available. Please contact support before placing an order.</p>}
        {error || options?.length === 0 ? <button type="button" onClick={() => setRetry(value => value + 1)} className="mt-2 min-h-9 text-xs font-semibold text-[#255038] underline">Check again</button> : null}
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs"><Link href="/trust#delivery-payment" className="min-h-7 font-semibold text-[#255038] underline underline-offset-4">How payment works</Link><Link href="/help" className="min-h-7 text-[#255038] underline underline-offset-4">Ask support</Link></div>
    </section>;
}
