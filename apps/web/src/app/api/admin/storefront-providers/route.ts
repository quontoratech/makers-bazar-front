import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getMarketplaceAuthToken, getMarketplaceSession } from '@/lib/auth/server-session';
import { authenticatedVendureRequest } from '@/lib/auth/vendure-auth';
import { ServiceProviderCard, serviceProviderFields } from '@/features/services/types';
import { resolveCatalogAssetUrl } from '@/lib/catalog-asset-url';

async function auth() {
    const [session, token] = await Promise.all([getMarketplaceSession(), getMarketplaceAuthToken()]);
    return session?.apiType === 'admin' && session.role === 'super-admin' && token ? { session, token } : null;
}
function images(providers: ServiceProviderCard[]) {
    return providers.map(provider => ({ ...provider, imageUrl: provider.imageUrl ? resolveCatalogAssetUrl(provider.imageUrl) : null,
        logoUrl: provider.logoUrl ? resolveCatalogAssetUrl(provider.logoUrl) : null }));
}
export async function GET(request: NextRequest) {
    const access = await auth();
    if (!access) return NextResponse.json({ message: 'Super-admin access required' }, { status: 403 });
    const pageKey = request.nextUrl.searchParams.get('pageKey') || 'services';
    if (pageKey !== 'services') return NextResponse.json({ message: 'Choose a supported provider page' }, { status: 400 });
    try {
        const data = await authenticatedVendureRequest<{ marketplaceStorefrontProviderOptions: ServiceProviderCard[]; marketplaceStorefrontProviders: ServiceProviderCard[] }>('admin', access.token, `
            query ServiceProviders($pageKey: String!) {
                marketplaceStorefrontProviderOptions(pageKey: $pageKey) { ${serviceProviderFields} }
                marketplaceStorefrontProviders(pageKey: $pageKey) { ${serviceProviderFields} }
            }
        `, { pageKey }, access.session.channelToken);
        return NextResponse.json({ providers: images(data.marketplaceStorefrontProviderOptions), selected: images(data.marketplaceStorefrontProviders) });
    } catch (error) { return NextResponse.json({ message: error instanceof Error ? error.message : 'Unable to load providers' }, { status: 400 }); }
}
export async function PATCH(request: NextRequest) {
    const access = await auth();
    if (!access) return NextResponse.json({ message: 'Super-admin access required' }, { status: 403 });
    try {
        const body = await request.json() as { pageKey?: string; vendorIds: string[] };
        const pageKey = body.pageKey || 'services';
        if (pageKey !== 'services') return NextResponse.json({ message: 'Choose a supported provider page' }, { status: 400 });
        if (!Array.isArray(body.vendorIds)) return NextResponse.json({ message: 'Choose providers to save' }, { status: 400 });
        const data = await authenticatedVendureRequest<{ updateMarketplaceStorefrontProviders: ServiceProviderCard[] }>('admin', access.token, `
            mutation UpdateServiceProviders($pageKey: String!, $vendorIds: [ID!]!) {
                updateMarketplaceStorefrontProviders(pageKey: $pageKey, vendorIds: $vendorIds) { ${serviceProviderFields} }
            }
        `, { pageKey, vendorIds: body.vendorIds }, access.session.channelToken);
        revalidatePath('/services');
        return NextResponse.json({ selected: images(data.updateMarketplaceStorefrontProviders) });
    } catch (error) { return NextResponse.json({ message: error instanceof Error ? error.message : 'Unable to save providers' }, { status: 400 }); }
}
