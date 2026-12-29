import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getMarketplaceAuthToken, getMarketplaceSession } from '@/lib/auth/server-session';
import { authenticatedVendureRequest } from '@/lib/auth/vendure-auth';
import { DigitalHomepageSettings, DigitalHomepageProductOption, digitalHomepageFields } from '@/features/digital/types';
import { resolveCatalogAssetUrl } from '@/lib/catalog-asset-url';

async function auth() {
    const [session, token] = await Promise.all([getMarketplaceSession(), getMarketplaceAuthToken()]);
    return session?.apiType === 'admin' && session.role === 'super-admin' && !session.mustChangePassword && token ? { session, token } : null;
}
export async function GET() {
    const access = await auth();
    if (!access) return NextResponse.json({ message: 'Super-admin access required' }, { status: 403 });
    try {
        const data = await authenticatedVendureRequest<{ marketplaceDigitalHomepage: DigitalHomepageSettings; marketplaceDigitalHomepageProductOptions: { items: DigitalHomepageProductOption[] } }>('admin', access.token, `query DigitalHomepageAdmin {
            marketplaceDigitalHomepage { ${digitalHomepageFields} }
            marketplaceDigitalHomepageProductOptions { items { id name slug status enabled productType vendorName minPrice featuredAsset { id preview } } }
        }`, {}, access.session.channelToken);
        return NextResponse.json({ settings: data.marketplaceDigitalHomepage, products: data.marketplaceDigitalHomepageProductOptions.items.map(product => ({ ...product, minPrice: product.minPrice / 100, featuredAsset: product.featuredAsset ? { ...product.featuredAsset, preview: resolveCatalogAssetUrl(product.featuredAsset.preview) } : null })) });
    } catch (error) { return NextResponse.json({ message: error instanceof Error ? error.message : 'Unable to load digital homepage' }, { status: 400 }); }
}
export async function PATCH(request: NextRequest) {
    const access = await auth();
    if (!access) return NextResponse.json({ message: 'Super-admin access required' }, { status: 403 });
    try {
        const body = await request.json();
        if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('Choose homepage settings to save');
        const { configured: _configured, ...input } = body;
        const data = await authenticatedVendureRequest<{ updateMarketplaceDigitalHomepage: DigitalHomepageSettings }>('admin', access.token, `mutation UpdateDigitalHomepage($input: UpdateMarketplaceDigitalHomepageInput!) { updateMarketplaceDigitalHomepage(input: $input) { ${digitalHomepageFields} } }`, { input }, access.session.channelToken);
        revalidatePath('/digital');
        return NextResponse.json({ settings: data.updateMarketplaceDigitalHomepage });
    } catch (error) { return NextResponse.json({ message: error instanceof Error ? error.message : 'Unable to save digital homepage' }, { status: 400 }); }
}
