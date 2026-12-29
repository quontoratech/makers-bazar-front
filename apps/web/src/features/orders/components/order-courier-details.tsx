'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { PublicOrderShipment, PublicOrderTracking } from '@/features/order-tracking/types';
import { orderUsesShipping } from '../order-status';
import { ShipmentTrackingDetails } from './shipment-tracking-details';

export function OrderCourierDetails({ orderCode }: { orderCode: string }) {
    const [shipments, setShipments] = useState<PublicOrderShipment[] | null>(null);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
        const controller = new AbortController();
        setShipments(null); setFailed(false);
        void fetch('/api/orders/track', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: orderCode }), cache: 'no-store', signal: controller.signal })
            .then(async response => { if (!response.ok) throw new Error(); return response.json() as Promise<{ order: PublicOrderTracking }>; })
            .then(result => { if (!controller.signal.aborted) setShipments(result.order.shipments.filter(shipment => orderUsesShipping(shipment.fulfillmentType))); })
            .catch(() => { if (!controller.signal.aborted) setFailed(true); });
        return () => controller.abort();
    }, [orderCode]);
    return <div className="mt-5">
        {shipments?.map((shipment, index) => <section key={index} className="mt-4"><h3 className="font-sans text-sm font-bold text-[#255038]">{shipment.vendorName} · {shipment.statusLabel}</h3><ShipmentTrackingDetails {...shipment} /></section>)}
        {!shipments ? <p role="status" className="text-xs text-[#687770]">{failed ? 'Open delivery tracking for the latest courier details.' : 'Loading courier details…'}</p> : null}
        <Link href={`/track-order?code=${encodeURIComponent(orderCode)}`} className="mt-3 inline-flex min-h-10 items-center text-sm font-bold text-[#255038] underline underline-offset-4">View tracking for all vendor deliveries</Link>
    </div>;
}
