import { shopperCategoryLabel, shopperCategoryDescription } from '@/features/catalog/category-labels';
import { publicShopRequest } from '@/lib/api/public-shop-request';
import { resolveCatalogAssetUrl } from '@/lib/catalog-asset-url';
import { StorefrontCategoryCard, storefrontCategoryFields } from './types';

export async function getStorefrontCategories(pageKey: string): Promise<StorefrontCategoryCard[]> {
    const data = await publicShopRequest<{ marketplaceStorefrontCategories: StorefrontCategoryCard[] }>(`
        query StorefrontCategories($pageKey: String!) {
            marketplaceStorefrontCategories(pageKey: $pageKey) { ${storefrontCategoryFields} }
        }
    `, { pageKey });
    return data.marketplaceStorefrontCategories.map(card => ({
        ...card, name: shopperCategoryLabel(card.name), description: shopperCategoryDescription(card.name, card.description) ?? card.description, imageUrl: card.imageUrl ? resolveCatalogAssetUrl(card.imageUrl) : null,
    }));
}
