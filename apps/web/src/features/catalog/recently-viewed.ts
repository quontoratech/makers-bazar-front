export const RECENT_PRODUCTS_KEY = 'makers:recent-product-ids';
export const RECENT_PRODUCTS_EVENT = 'makers:recent-products-updated';
export const RECENT_PRODUCTS_LIMIT = 24;

function productId(id: string) { return id.replace(/^live-/, ''); }
export function normalizeRecentlyViewedIds(value: unknown): string[] {
    if (!Array.isArray(value)) return [];
    return [...new Set(value.filter((id): id is string => typeof id === 'string').map(productId).filter(id => /^[a-zA-Z0-9_-]{1,64}$/.test(id)))].slice(0, RECENT_PRODUCTS_LIMIT);
}

export function readRecentlyViewedProductIds(): string[] {
    if (typeof window === 'undefined') return [];
    try { return normalizeRecentlyViewedIds(JSON.parse(window.localStorage.getItem(RECENT_PRODUCTS_KEY) ?? '[]')); }
    catch { return []; }
}

export function rememberViewedProduct(id: string) {
    if (typeof window === 'undefined') return;
    const normalized = normalizeRecentlyViewedIds([id])[0];
    if (!normalized) return;
    try {
        const ids = normalizeRecentlyViewedIds([normalized, ...readRecentlyViewedProductIds()]);
        window.localStorage.setItem(RECENT_PRODUCTS_KEY, JSON.stringify(ids));
        window.dispatchEvent(new Event(RECENT_PRODUCTS_EVENT));
    } catch { /* Browsing remains available when local storage is blocked. */ }
}

export function clearRecentlyViewedProducts() {
    if (typeof window === 'undefined') return false;
    try {
        window.localStorage.removeItem(RECENT_PRODUCTS_KEY);
        window.dispatchEvent(new Event(RECENT_PRODUCTS_EVENT));
        return true;
    } catch { return false; }
}

/** Only render fresh public catalog entries, retaining the customer's browsing order. */
export function selectRecentlyViewedProducts<T extends { id: string }>(products: T[], ids: string[], excludeId?: string, limit = 8): T[] {
    const byId = new Map(products.map(product => [productId(product.id), product]));
    return normalizeRecentlyViewedIds(ids)
        .filter(id => id !== productId(excludeId ?? ''))
        .flatMap(id => { const product = byId.get(id); return product ? [product] : []; })
        .slice(0, Math.max(0, Math.min(RECENT_PRODUCTS_LIMIT, limit)));
}
