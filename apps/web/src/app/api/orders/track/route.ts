import { NextResponse } from 'next/server';
import { publicShopRequest } from '@/lib/api/public-shop-request';
import { PublicOrderTracking } from '@/features/order-tracking/types';

export async function POST(request: Request) {
    try {
        const body = await request.json() as { code?: unknown };
        const code = typeof body?.code === 'string' ? body.code.trim() : '';
        if (!/^[a-zA-Z0-9][a-zA-Z0-9_-]{7,63}$/.test(code) || !/[a-zA-Z]/.test(code)) {
            return NextResponse.json({ message: 'Enter the full order ID from your checkout confirmation or email.' }, { status: 400 });
        }
        const data = await publicShopRequest<{ marketplaceTrackOrder: PublicOrderTracking | null }>(`query PublicOrderTracking($code: String!) {
            marketplaceTrackOrder(code: $code) { code placedAt status statusLabel statusMessage paymentStatus paymentLabel updatedAt
                shipments { trackingCode courierName trackingUrl vendorName fulfillmentType status statusLabel statusMessage updatedAt }
            }
        }`, { code });
        if (!data.marketplaceTrackOrder) return NextResponse.json({ message: 'We could not find an order with that ID. Check the number in your confirmation and try again.' }, { status: 404, headers: { 'Cache-Control': 'no-store' } });
        return NextResponse.json({ order: data.marketplaceTrackOrder }, { headers: { 'Cache-Control': 'no-store' } });
    } catch { return NextResponse.json({ message: 'Order tracking is temporarily unavailable. Please try again shortly.' }, { status: 503 }); }
}
