import type { CatalogProduct } from '@/features/vendor-catalog/types';
import type { MarketplacePublicVendor } from '@/features/catalog/services/marketplace-products.service';
import type { StorefrontCategoryCard } from '@/features/storefront-categories/types';

export function organicCatalog(products: CatalogProduct[], vendors: MarketplacePublicVendor[], categories: StorefrontCategoryCard[]) {
    const codes = categories.filter(category => category.isActive).map(category => category.code);
    const organicProducts = products.filter(product => codes.some(code => product.categoryCode === code || product.categoryCode.startsWith(`${code}/`)))
        .sort((left, right) => (right.ratingCount ?? 0) - (left.ratingCount ?? 0) || left.createdAt.localeCompare(right.createdAt));
    const brands = vendors.flatMap(vendor => {
        const featured = organicProducts.find(product => product.vendorProfileId === vendor.id);
        if (!featured) return [];
        return [{ vendor, featured }];
    }).sort((left, right) => left.featured.createdAt.localeCompare(right.featured.createdAt) || left.vendor.shopName.localeCompare(right.vendor.shopName));
    return { products: organicProducts, brands };
}

export type OrganicBrand = ReturnType<typeof organicCatalog>['brands'][number];
