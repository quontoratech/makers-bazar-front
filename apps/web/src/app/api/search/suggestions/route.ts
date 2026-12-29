import { NextRequest, NextResponse } from 'next/server';
import { catalogBehaviorProductType, matchesCatalogProductType } from '@/features/catalog/product-type-filter';
import type { CatalogProduct } from '@/features/vendor-catalog/types';
import { publicShopRequest } from '@/lib/api/public-shop-request';
import { resolveCatalogAssetUrl } from '@/lib/catalog-asset-url';
import { getMarketplaceDiscoveryLocation } from '@/features/location/services/location.server';
import { buildCatalogSuggestions, SearchableProduct } from '@/features/search/catalog-search';

export async function GET(request: NextRequest) {
    const params = request.nextUrl.searchParams; const query = (params.get('q') ?? '').trim();
    if (query.length < 2) return NextResponse.json({ suggestions: [] }, { headers: { 'Cache-Control': 'private, no-store' } });
    if (query.length > 120) return NextResponse.json({ message: 'Use a shorter search' }, { status: 400 });
    const types = (params.get('types') ?? params.get('type') ?? '').split(',').map(value => value.trim().toUpperCase()).filter(Boolean);
    if (types.some(type => !['HANDMADE', 'PHYSICAL', 'PERISHABLE', 'DIGITAL', 'SERVICE', 'EVENT', 'WORKSHOP', 'EXPERIENCE', 'TICKET'].includes(type))) return NextResponse.json({ message: 'Choose a supported product type' }, { status: 400 });
    const behaviorTypes = [...new Set(types.map(catalogBehaviorProductType))];
    const categoryCode = (params.get('category') ?? '').slice(0, 200);
    const dietaryTags = params.getAll('dietary').slice(0, 12).map(value => value.slice(0, 60));
    try {
        const location = await getMarketplaceDiscoveryLocation();
        const data = await publicShopRequest<{ marketplaceCatalogProducts: { items: Array<SearchableProduct & Pick<CatalogProduct, 'listingType' | 'formTemplateKey' | 'fieldValues' | 'metadata'>> } }>(`query SearchSuggestions($location: MarketplaceDiscoveryLocationInput, $filter: MarketplaceCatalogProductFilterInput) {
            marketplaceCatalogProducts(location: $location, filter: $filter, sort: "POPULARITY") {
                items { id name slug description enabled status productType listingType formTemplateKey fieldValues metadata categoryCode categoryName vendorName vendorSlug minPrice isPromoted featuredAsset { preview } }
            }
        }`, { location: location ?? null, filter: { ...(behaviorTypes.length === 1 ? { productType: behaviorTypes[0] } : {}), ...(categoryCode ? { categoryCode } : {}), ...(dietaryTags.length ? { dietaryTags } : {}) } });
        const products = data.marketplaceCatalogProducts.items.filter(product => !types.length || types.some(type => matchesCatalogProductType(product, type)));
        const suggestions = buildCatalogSuggestions(products, query).map(item => ({ ...item, ...(item.image ? { image: resolveCatalogAssetUrl(item.image) } : {}) }));
        return NextResponse.json({ suggestions }, { headers: { 'Cache-Control': 'private, no-store', Vary: 'Cookie' } });
    } catch { return NextResponse.json({ suggestions: [], message: 'Search suggestions are temporarily unavailable. You can still submit your search.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } }); }
}
