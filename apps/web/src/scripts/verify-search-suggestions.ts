import assert from 'node:assert/strict';
import { alternativeCatalogProducts, buildCatalogSuggestions, normalizeSearch, type SearchableProduct } from '../features/search/catalog-search';

const product = (id: string, name: string, categoryCode: string, extra: Partial<SearchableProduct> = {}): SearchableProduct => ({ id, name, slug: `item-${id}`, categoryCode, categoryName: categoryCode === 'food/honey' ? 'Honey' : categoryCode === 'digital/planners' ? 'Digital Planners' : 'Soaps', productType: 'PHYSICAL', vendorName: 'Local Maker', vendorSlug: 'local-maker', minPrice: 125000, enabled: true, status: 'PUBLISHED', ...extra });
const products = [product('1', 'Raw Honey', 'food/honey'), product('2', 'Botanical Soap Bar', 'beauty/soaps'), product('3', 'Weekly Planner', 'digital/planners', { productType: 'DIGITAL' }), product('4', 'Café Soap', 'beauty/soaps'), product('5', 'Draft Honey', 'food/honey', { status: 'DRAFT' }), product('6', 'Disabled Honey', 'food/honey', { enabled: false })];

assert.equal(normalizeSearch('  CAFÉ — Soap!  '), 'cafe soap');
for (const query of ['hony', 'hon', 'raw honeys']) assert.equal(buildCatalogSuggestions(products, query).find(item => item.kind === 'product')?.label, 'Raw Honey');
assert.equal(buildCatalogSuggestions(products, 'cafe').find(item => item.kind === 'product')?.label, 'Café Soap');
assert.equal(buildCatalogSuggestions(products, 'botanical soap').find(item => item.kind === 'product')?.label, 'Botanical Soap Bar');
assert.equal(buildCatalogSuggestions(products, 'honey').filter(item => item.kind === 'product').length, 1);
assert.equal(buildCatalogSuggestions(products, 'honey')[0]?.price, 1250);
assert.equal(buildCatalogSuggestions(products, 'zzzxxyynothing').length, 0);
assert.equal(buildCatalogSuggestions(products, '').length, 0);
assert.equal(buildCatalogSuggestions(products, 'soap').filter(item => item.kind === 'category').length, 1);
const related = alternativeCatalogProducts(products, 'soapp');
assert.equal(related.related, true); assert.ok(related.products.slice(0, 2).every(item => item.categoryCode === 'beauty/soaps'));
assert.equal(related.products.length, 4); assert.equal(new Set(related.products.map(item => item.id)).size, 4);
for (const query of ['kala', 'zzzxxyynothing']) {
    const alternatives = alternativeCatalogProducts(products, query, 8);
    assert.equal(alternatives.products.length, 4);
    assert.ok(alternatives.products.every(item => item.enabled && item.status === 'PUBLISHED'));
    assert.equal(new Set(alternatives.products.slice(0, 3).map(item => item.categoryCode)).size, 3);
}
const sparse = alternativeCatalogProducts(products, 'hony', 8);
assert.equal(sparse.products[0]?.id, '1'); assert.equal(sparse.products.length, 4);
const vendorPool = products.filter(item => item.id === '3');
assert.deepEqual(alternativeCatalogProducts(vendorPool, 'nonsense', 8).products, vendorPool);
const fallback = alternativeCatalogProducts(products, 'zzzxxyynothing');
assert.equal(fallback.related, false); assert.equal(fallback.products.length, 4); assert.ok(fallback.products.every(item => item.enabled && item.status === 'PUBLISHED')); assert.equal(new Set(fallback.products.map(item => item.id)).size, 4);
assert.deepEqual(alternativeCatalogProducts([], 'soap'), { products: [], related: false });
assert.equal(alternativeCatalogProducts(products.filter(item => item.productType === 'DIGITAL'), 'soapp').products[0]?.id, '3');
const drinks = [product('drink', 'Lemon Syrup', 'food-and-beverages/beverages', { categoryName: 'Beverages' })];
for (const term of ['drinks', 'beverages']) {
    const suggestion = buildCatalogSuggestions(drinks, term).find(item => item.kind === 'category');
    assert.equal(suggestion?.label, 'Drinks');
    assert.equal(suggestion?.href, '/shop?category=food-and-beverages%2Fbeverages#products');
}
console.log('PASS: original and friendly category search terms;  prefixes, typos, plurals, accents, multiword relevance, real prices, unique categories, publication gates, related ranking and honest fallbacks.');
