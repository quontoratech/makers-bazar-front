import 'server-only';
import { cookies } from 'next/headers';
import { siteConfig } from '@/lib/site-config';
import { authenticatedVendureRequest } from '@/lib/auth/vendure-auth';

export const GUEST_CHECKOUT_COOKIE = 'marketplace-guest-checkout';

/** A separate HttpOnly anonymous session never replaces an account's authentication cookies. */
export async function getGuestCheckoutAccess() {
    const jar = await cookies();
    const existing = jar.get(GUEST_CHECKOUT_COOKIE)?.value;
    const response = await fetch(siteConfig.shopApiUrl, {
        method: 'POST', headers: { 'content-type': 'application/json', ...(existing ? { authorization: `Bearer ${existing}` } : {}), ...(siteConfig.channelToken && siteConfig.channelToken !== '__default_channel__' ? { 'vendure-token': siteConfig.channelToken } : {}) },
        body: JSON.stringify({ query: 'query GuestCheckoutSession { activeOrder { id } }' }), cache: 'no-store',
    });
    const payload = await response.json() as { errors?: Array<{ message: string }> };
    if (!response.ok || payload.errors?.length) throw new Error('Unable to start guest checkout. Please try again.');
    const token = response.headers.get('vendure-auth-token') || existing;
    if (!token) throw new Error('Unable to start a guest session. Please try again.');
    jar.set(GUEST_CHECKOUT_COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 30 });
    return { authToken: token, channelToken: siteConfig.channelToken };
}

export interface GuestOrderReceipt {
    code: string; state: string; totalWithTax: number; currencyCode: string; orderPlacedAt?: string;
    customFields?: { marketplaceStatus?: string; marketplaceTrackingCode?: string; marketplaceStatusNote?: string };
    lines: Array<{ id: string; quantity: number; linePriceWithTax: number; productVariant: { name: string } }>;
}

export async function getGuestOrderReceipt(code: string): Promise<GuestOrderReceipt | null> {
    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(code)) return null;
    const token = (await cookies()).get(GUEST_CHECKOUT_COOKIE)?.value;
    if (!token) return null;
    const data = await authenticatedVendureRequest<{ orderByCode: GuestOrderReceipt | null }>('shop', token, `query GuestOrderReceipt($code: String!) {
        orderByCode(code: $code) { code state totalWithTax currencyCode orderPlacedAt customFields { marketplaceStatus marketplaceTrackingCode marketplaceStatusNote } lines { id quantity linePriceWithTax productVariant { name } } }
    }`, { code });
    return data.orderByCode;
}
