import type { CatalogProduct } from '@/features/vendor-catalog/types';

export function foodBrandsFromProducts(products: CatalogProduct[]) {
    const brands = new Map<string, { name: string; featured: CatalogProduct }>();
    for (const product of products) {
        const name = product.metadata.brand?.trim() || product.vendorName.trim();
        const key = name.toLocaleLowerCase();
        if (!brands.has(key)) brands.set(key, { name, featured: product });
    }
    return [...brands.values()];
}
