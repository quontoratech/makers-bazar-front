import type { Metadata } from 'next';
import { StorefrontShell } from '@/components/storefront/storefront-shell';
import { HelpCentre } from '@/features/help/components/help-centre';
import { getMarketplaceSession } from '@/lib/auth/server-session';

export const metadata: Metadata = { title: 'Help & FAQs | The Makers Bazar', description: 'Step-by-step vendor help for registration, account setup, shop profiles, products, inventory, orders, payments, earnings and store settings, with direct links to your tools.' };

export default async function FaqPage({ searchParams }: { searchParams: Promise<{ audience?: string }> }) {
    const [params, session] = await Promise.all([searchParams, getMarketplaceSession()]);
    return <StorefrontShell><HelpCentre initialAudience={params.audience === 'shopping' ? 'shopping' : 'vendor'} vendorAccess={session?.role === 'vendor'} /></StorefrontShell>;
}
