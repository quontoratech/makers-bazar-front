import { ExternalLink, Truck } from 'lucide-react';

export function ShipmentTrackingDetails({ trackingCode, courierName, trackingUrl }: { trackingCode?: string | null; courierName?: string | null; trackingUrl?: string | null }) {
    let safeUrl: string | undefined;
    try { const url = new URL(trackingUrl || ''); if (url.protocol === 'https:' && !url.username && !url.password) safeUrl = url.href; } catch { /* Tracking URL is optional. */ }
    return <div className="mt-5 rounded-xl border border-[#d9e1ce] bg-[#f3f5e9] p-4">
        <p className="flex items-center gap-2 font-sans text-xs font-bold text-[#255038]"><Truck aria-hidden="true" className="size-4" />Courier & delivery tracking</p>
        {trackingCode || courierName ? <><dl className="mt-3 flex flex-wrap gap-x-8 gap-y-3 text-xs">
            <div><dt className="text-[#78836e]">Courier</dt><dd className="mt-1 font-semibold text-[#255038]">{courierName || 'Awaiting courier details'}</dd></div>
            <div className="min-w-0"><dt className="text-[#78836e]">Tracking ID</dt><dd className="mt-1 break-all font-mono font-semibold text-[#255038]">{trackingCode || 'Not assigned yet'}</dd></div>
        </dl>{safeUrl ? <a href={safeUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-full bg-[#255038] px-4 text-xs font-bold text-white">Track with courier<ExternalLink aria-hidden="true" className="size-3.5" /></a> : <p className="mt-3 text-xs leading-5 text-[#78836e]">Use your tracking ID on the courier’s website once the parcel is scanned.</p>}</> : <p className="mt-2 text-xs leading-5 text-[#78836e]">Your maker will add the courier and tracking ID when your parcel is dispatched.</p>}
    </div>;
}
