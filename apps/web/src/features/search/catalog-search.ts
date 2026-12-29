import { shopperCategoryLabel } from '../catalog/category-labels';

export interface SearchableProduct {
    id: string; name: string; slug: string; description?: string; productType: string;
    categoryCode: string; categoryName: string; vendorName: string; vendorSlug: string;
    enabled?: boolean; status?: string; minPrice: number; featuredAsset?: { preview: string } | null; isPromoted?: boolean;
}
export interface CatalogSuggestion { id: string; kind: 'product' | 'category'; label: string; detail: string; href: string; image?: string; price?: number; sponsored?: boolean }

const stopWords = new Set(['a', 'an', 'and', 'the', 'of', 'for', 'with', 'to', 'by', 'in']);
export function normalizeSearch(value: string) { return value.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/\s+/g, ' '); }
function words(value: string) { return normalizeSearch(value).split(' ').filter(word => word && !stopWords.has(word)).slice(0, 60); }
function stem(word: string) { return word.length > 4 && word.endsWith('ies') ? word.slice(0, -3) + 'y' : word.length > 4 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word; }
function distance(left: string, right: string, limit: number) {
    if (Math.abs(left.length - right.length) > limit) return limit + 1;
    let previous = Array.from({ length: right.length + 1 }, (_, index) => index);
    for (let i = 1; i <= left.length; i++) {
        const next = [i]; let minimum = i;
        for (let j = 1; j <= right.length; j++) { next[j] = Math.min(next[j - 1]! + 1, previous[j]! + 1, previous[j - 1]! + (left[i - 1] === right[j - 1] ? 0 : 1)); minimum = Math.min(minimum, next[j]!); }
        if (minimum > limit) return limit + 1;
        previous = next;
    }
    return previous[right.length]!;
}
function tokenScore(query: string, tokens: string[], fuzzy = true) {
    let best = 0;
    for (const token of tokens) {
        if (token === query || stem(token) === stem(query)) best = Math.max(best, 12);
        else if (token.startsWith(query)) best = Math.max(best, 10);
        else if (query.length >= 3 && token.includes(query)) best = Math.max(best, 7);
        else if (fuzzy && query.length >= 3) { const limit = query.length >= 6 ? 2 : 1; const diff = distance(query, token, limit); if (diff <= limit) best = Math.max(best, 5 - diff); }
    }
    return best;
}
export function rankCatalogSearch<T extends SearchableProduct>(products: T[], query: string) {
    const normalized = normalizeSearch(query.slice(0, 120)); const terms = words(normalized).slice(0, 12);
    return products.filter(product => product.enabled !== false && (!product.status || product.status === 'PUBLISHED')).map((product, index) => {
        const name = words(product.name); const category = words(product.categoryName + ' ' + shopperCategoryLabel(product.categoryName) + ' ' + product.categoryCode); const vendor = words(product.vendorName); const description = words((product.description ?? '').replace(/<[^>]*>/g, ' ').slice(0, 1500));
        let matched = 0; let score = 0;
        for (const term of terms) { const value = Math.max(tokenScore(term, name) * 6, tokenScore(term, category) * 3, tokenScore(term, vendor) * 2, tokenScore(term, description, false)); if (value > 0) matched++; score += value; }
        if (normalized && normalizeSearch(product.name).startsWith(normalized)) score += 120;
        else if (normalized && normalizeSearch(product.name).includes(normalized)) score += 80;
        return { product, score, matched, complete: terms.length > 0 && matched === terms.length, index };
    }).sort((left, right) => Number(right.complete) - Number(left.complete) || right.score - left.score || left.index - right.index);
}
export function buildCatalogSuggestions(products: SearchableProduct[], query: string): CatalogSuggestion[] {
    const terms = words(query).slice(0, 12); if (!terms.length) return [];
    const ranked = rankCatalogSearch(products, query);
    const items: CatalogSuggestion[] = ranked.filter(item => item.complete && item.score > 0).slice(0, 5).map(({ product }) => ({ id: `product-${product.id}`, kind: 'product', label: product.name, detail: product.vendorName, href: `/products/${product.slug}`, image: product.featuredAsset?.preview, price: product.minPrice / 100, sponsored: product.isPromoted }));
    const categories = new Map<string, { name: string; count: number }>();
    for (const { product } of ranked) { const current = categories.get(product.categoryCode); categories.set(product.categoryCode, { name: product.categoryName, count: (current?.count ?? 0) + 1 }); }
    const matched = [...categories].map(([code, category]) => ({ code, ...category, score: terms.reduce((sum, term) => sum + tokenScore(term, words(category.name + ' ' + shopperCategoryLabel(category.name))), 0), complete: terms.every(term => tokenScore(term, words(category.name + ' ' + shopperCategoryLabel(category.name))) > 0) })).filter(category => category.complete && category.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
    return [...items, ...matched.map(category => ({ id: `category-${category.code}`, kind: 'category' as const, label: shopperCategoryLabel(category.name), detail: `${category.count} ${category.count === 1 ? 'product' : 'products'}`, href: `/shop?${new URLSearchParams({ category: category.code })}#products` }))];
}
export function alternativeCatalogProducts<T extends SearchableProduct>(products: T[], query: string, limit = 4): { products: T[]; related: boolean } {
    const ranked = rankCatalogSearch(products, query); const related = ranked.filter(item => item.score > 0);
    if (related.length) {
        const selected = related.slice(0, limit).map(item => item.product);
        const categories = new Set(selected.map(item => item.categoryCode));
        for (const { product } of ranked) if (selected.length < limit && categories.has(product.categoryCode) && !selected.some(item => item.id === product.id)) selected.push(product);
        // Keep related finds first, then fill a sparse match with other eligible products.
        for (const { product } of ranked) if (selected.length < limit && !selected.some(item => item.id === product.id)) selected.push(product);
        return { products: selected, related: true };
    }
    const selected: T[] = []; const seen = new Set<string>();
    for (const { product } of ranked) if (selected.length < limit && !seen.has(product.categoryCode)) { selected.push(product); seen.add(product.categoryCode); }
    for (const { product } of ranked) if (selected.length < limit && !selected.some(item => item.id === product.id)) selected.push(product);
    return { products: selected, related: false };
}
