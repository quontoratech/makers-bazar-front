'use client';
import { useEffect, useState } from 'react';
import { deliveryDateRange } from '../delivery-estimate';

export function ProductDeliveryEstimate({ minDays, maxDays, asOf, paused = false, context = 'product' }: { minDays?: number | null; maxDays?: number | null; asOf?: string; paused?: boolean; context?: 'product' | 'quote' }) {
    const [now, setNow] = useState(asOf ?? '');
    useEffect(() => { const update = () => setNow(new Date().toISOString()); update(); const timer = window.setInterval(update, 60000); return () => window.clearInterval(timer); }, []);
    const dates = now ? deliveryDateRange(minDays, maxDays, now) : null;
    return <div data-delivery-estimate className="mt-1">
        {dates && !paused ? <><p className="text-sm font-semibold leading-6 text-primary"><time dateTime={dates.earliest}>{dates.label}</time></p><p className="mt-1 text-xs leading-5 text-muted-foreground">{context === 'quote' ? 'Estimate from today, including processing and transit. Payment confirmation and dispatch can affect arrival.' : 'Includes the maker’s processing time. Final timing is confirmed for your delivery address at checkout.'}</p></> : <p className="text-xs leading-5 text-muted-foreground">{paused ? 'Delivery timing will be confirmed when this maker reopens.' : 'The maker will confirm delivery timing for your address at checkout.'}</p>}
    </div>;
}
