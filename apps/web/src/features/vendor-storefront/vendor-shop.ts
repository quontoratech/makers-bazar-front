export const SHOP_REVIEW_PAGE_SIZE = 8;

export interface VendorShopFilters {
    category?: string; q?: string; sort?: string; stock?: string;
    minPrice?: string; maxPrice?: string; reviewPage?: string;
}

export function shopReviewPage(value?: string) {
    const page = Number(value);
    return Number.isSafeInteger(page) && page > 0 ? Math.min(page, 100000) : 1;
}

export function vendorShopUrl(slug: string, filters: VendorShopFilters, changes: Partial<VendorShopFilters> = {}, anchor = 'products') {
    const params = new URLSearchParams();
    const values = { ...filters, ...changes };
    for (const key of ['category', 'q', 'sort', 'stock', 'minPrice', 'maxPrice', 'reviewPage'] as const) {
        if (values[key]?.trim()) params.set(key, values[key]!);
    }
    return `/vendors/${encodeURIComponent(slug)}${params.size ? `?${params}` : ''}#${anchor}`;
}
