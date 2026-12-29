import type { MarketplaceCategoryMenuNode } from './services/marketplace-products.service';

/** Browse the published taxonomy, independently of product filters, stock and location. */
export function shopCategoryLinks(categories: Pick<MarketplaceCategoryMenuNode, 'code' | 'name' | 'slug' | 'parentId'>[]) {
    const seen = new Set<string>();
    return categories.filter(category => {
        if (category.parentId || !category.code || seen.has(category.code)) return false;
        seen.add(category.code);
        return true;
    }).map(category => ({
        code: category.code,
        name: category.name,
        slug: category.slug,
        // Switching departments must not carry an incompatible item-type filter.
        href: `/shop?category=${encodeURIComponent(category.code)}#products`,
    }));
}
export type ShopCategoryLink = ReturnType<typeof shopCategoryLinks>[number];
