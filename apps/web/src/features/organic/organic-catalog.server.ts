import { getMarketplaceProducts, getMarketplaceVendors } from '@/features/catalog/services/marketplace-products.service';
import { getStorefrontCategories } from '@/features/storefront-categories/storefront-categories.server';
import type { StorefrontCategoryCard } from '@/features/storefront-categories/types';
import { organicCatalog } from './organic-catalog';

export async function getOrganicCatalog(categories?: StorefrontCategoryCard[]) {
    const [products, vendors, selectedCategories] = await Promise.all([
        getMarketplaceProducts({ sort: 'POPULARITY' }), getMarketplaceVendors(),
        categories ? Promise.resolve(categories) : getStorefrontCategories('organic'),
    ]);
    return organicCatalog(products, vendors, selectedCategories);
}
