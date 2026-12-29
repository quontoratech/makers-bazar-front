import type { CatalogProduct } from '@/features/vendor-catalog/types';

export function catalogDeals(products: CatalogProduct[], now = Date.now()): CatalogProduct[] {
    return products.flatMap(product => {
        const variants = product.variants.filter(variant => variant.enabled
            && (variant.compareAtPrice ?? 0) > variant.priceWithTax
            && (!variant.availabilityEndsAt || new Date(variant.availabilityEndsAt).getTime() > now));
        if (!variants.length) return [];
        variants.sort((a, b) => a.priceWithTax - b.priceWithTax);
        return [{ ...product, variants, minPrice: variants[0]!.priceWithTax }];
    });
}
