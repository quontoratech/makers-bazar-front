import { NextResponse } from 'next/server';
import { publicShopRequest } from '@/lib/api/public-shop-request';

export async function GET() {
    try {
        const data = await publicShopRequest<{ marketplaceCheckoutPaymentOptions: Array<{ code: string; name: string; description: string }> }>(`query CheckoutPaymentOptions { marketplaceCheckoutPaymentOptions { code name description } }`);
        return NextResponse.json({ options: data.marketplaceCheckoutPaymentOptions }, { headers: { 'Cache-Control': 'no-store' } });
    } catch { return NextResponse.json({ message: 'Payment availability could not be confirmed.' }, { status: 503 }); }
}
