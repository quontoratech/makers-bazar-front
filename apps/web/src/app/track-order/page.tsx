import type { Metadata } from 'next';
import { StorefrontShell } from '@/components/storefront/storefront-shell';
import { OrderTracking } from '@/features/order-tracking/components/order-tracking';

export const metadata: Metadata = { title: 'Track Your Order | The Makers Bazar', robots: { index: false, follow: true } };
export default async function TrackOrderPage({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
    const { code = '' } = await searchParams;
    return <StorefrontShell><OrderTracking initialCode={typeof code === 'string' ? code.slice(0, 64) : ''} /></StorefrontShell>;
}
