import type { CatalogProduct } from '@/features/vendor-catalog/types';

type ClassifiedProduct = Pick<CatalogProduct, 'productType'> & Partial<Pick<CatalogProduct, 'listingType' | 'formTemplateKey' | 'fieldValues' | 'metadata'>>;
const normalize = (value: string) => value.trim().toUpperCase().replace(/[\s-]+/g, '_');
const craftStatuses = new Set(['HANDMADE', 'HAND_MADE', 'HAND_FINISHED', 'HANDCRAFTED', 'HAND_CRAFTED']);

/** Handmade is a craft classification within physical goods, not a synonym for all goods. */
export function isHandmadeProduct(product: ClassifiedProduct) {
    if (normalize(product.productType) !== 'PHYSICAL') return false;
    const status = product.fieldValues?.handmade_status ?? product.metadata?.attributes?.handmade_status;
    // An explicit maker selection takes precedence over a broader artisan template or tag.
    if (typeof status === 'string' && status.trim()) return craftStatuses.has(normalize(status));
    if (normalize(product.listingType ?? '') === 'ARTISAN_PRODUCT' || normalize(product.formTemplateKey ?? '') === 'ARTISAN_PRODUCT') return true;
    return product.metadata?.tags?.some(tag => craftStatuses.has(normalize(tag))) ?? false;
}

export function catalogBehaviorProductType(type = '') {
    return normalize(type) === 'HANDMADE' ? 'PHYSICAL' : normalize(type);
}

export function matchesCatalogProductType(product: ClassifiedProduct, type: string) {
    return normalize(type) === 'HANDMADE' ? isHandmadeProduct(product) : normalize(product.productType) === normalize(type);
}
