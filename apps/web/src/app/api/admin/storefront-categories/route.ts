import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getMarketplaceAuthToken, getMarketplaceSession } from '@/lib/auth/server-session';
import { authenticatedVendureRequest } from '@/lib/auth/vendure-auth';
import { StorefrontCategoryCard, storefrontCategoryFields } from '@/features/storefront-categories/types';
import { CatalogCategoryNode } from '@/features/vendor-catalog/types';
import { resolveCatalogAssetUrl } from '@/lib/catalog-asset-url';

async function auth() {
    const [session, token] = await Promise.all([getMarketplaceSession(), getMarketplaceAuthToken()]);
    return session?.apiType === 'admin' && session.role === 'super-admin' && token ? { session, token } : null;
}
function images(cards: StorefrontCategoryCard[]) {
    return cards.map(card => ({ ...card, imageUrl: card.imageUrl ? resolveCatalogAssetUrl(card.imageUrl) : null }));
}
export async function GET(request: NextRequest) {
    const access = await auth();
    if (!access) return NextResponse.json({ message: 'Super-admin access required' }, { status: 403 });
    const pageKey = request.nextUrl.searchParams.get('pageKey') || 'organic';
    if (!['organic', 'services', 'events'].includes(pageKey)) return NextResponse.json({ message: 'Choose a supported page' }, { status: 400 });
    try {
        const data = await authenticatedVendureRequest<{ marketplaceCategories: CatalogCategoryNode[]; marketplaceStorefrontCategories: StorefrontCategoryCard[] }>('admin', access.token, `
            query HomepageCategories($pageKey: String!) {
                marketplaceCategories(includeInactive: true) { id code name description icon parentId imageAssetId isActive breadcrumb }
                marketplaceStorefrontCategories(pageKey: $pageKey) { ${storefrontCategoryFields} }
            }
        `, { pageKey }, access.session.channelToken);
        return NextResponse.json({ categories: data.marketplaceCategories, selected: images(data.marketplaceStorefrontCategories) });
    } catch (error) {
        return NextResponse.json({ message: error instanceof Error ? error.message : 'Unable to load homepage categories' }, { status: 400 });
    }
}
export async function PATCH(request: NextRequest) {
    const access = await auth();
    if (!access) return NextResponse.json({ message: 'Super-admin access required' }, { status: 403 });
    try {
        const body = await request.json() as { pageKey?: string; categories: Array<{ categoryId: string; imageAssetId?: string | null }> };
        const pageKey = body.pageKey || 'organic';
        if (!['organic', 'services', 'events'].includes(pageKey)) return NextResponse.json({ message: 'Choose a supported page' }, { status: 400 });
        if (!Array.isArray(body.categories)) return NextResponse.json({ message: 'Choose categories to save' }, { status: 400 });
        const data = await authenticatedVendureRequest<{ updateMarketplaceStorefrontCategories: StorefrontCategoryCard[] }>('admin', access.token, `
            mutation UpdateHomepage($pageKey: String!, $categories: [MarketplaceStorefrontCategoryInput!]!) {
                updateMarketplaceStorefrontCategories(pageKey: $pageKey, categories: $categories) { ${storefrontCategoryFields} }
            }
        `, { pageKey, categories: body.categories }, access.session.channelToken);
        revalidatePath(`/${pageKey}`);
        return NextResponse.json({ selected: images(data.updateMarketplaceStorefrontCategories) });
    } catch (error) {
        return NextResponse.json({ message: error instanceof Error ? error.message : 'Unable to save homepage categories' }, { status: 400 });
    }
}
