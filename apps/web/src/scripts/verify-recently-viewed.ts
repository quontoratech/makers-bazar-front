import assert from 'node:assert/strict';
import { normalizeRecentlyViewedIds, selectRecentlyViewedProducts, readRecentlyViewedProductIds, rememberViewedProduct, clearRecentlyViewedProducts, RECENT_PRODUCTS_KEY, RECENT_PRODUCTS_EVENT } from '../features/catalog/recently-viewed';

assert.deepEqual(normalizeRecentlyViewedIds(null), []);
assert.deepEqual(normalizeRecentlyViewedIds({ id: '1' }), []);
assert.deepEqual(normalizeRecentlyViewedIds(['live-3', '3', '1', null, 42, '<script>', '']), ['3', '1']);
assert.equal(normalizeRecentlyViewedIds(Array.from({ length: 40 }, (_, index) => String(index))).length, 24);
const freshCatalog = [{ id: 'live-1', price: 250, name: 'Current price' }, { id: 'live-2', price: 500, name: 'Available locally' }];
assert.deepEqual(selectRecentlyViewedProducts(freshCatalog, ['2', 'deleted-product', 'live-1', '2']).map(product => product.id), ['live-2', 'live-1']);
assert.deepEqual(selectRecentlyViewedProducts(freshCatalog, ['1', '2'], 'live-1').map(product => product.id), ['live-2']);
assert.equal(selectRecentlyViewedProducts(freshCatalog, ['1'])[0]?.price, 250, 'render fresh catalog details rather than a stored price');
assert.equal(selectRecentlyViewedProducts(freshCatalog, ['2', '1'], undefined, 1).length, 1);
assert.equal(selectRecentlyViewedProducts([], ['1', '2']).length, 0, 'unpublished, unavailable and out-of-location products stay hidden');
assert.deepEqual(readRecentlyViewedProductIds(), []);

const storage = new Map<string, string>();
const events = new EventTarget();
let changes = 0;
events.addEventListener(RECENT_PRODUCTS_EVENT, () => changes++);
const fakeWindow = { localStorage: { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, value: string) => { storage.set(key, value); }, removeItem: (key: string) => { storage.delete(key); } }, dispatchEvent: events.dispatchEvent.bind(events) };
Object.defineProperty(globalThis, 'window', { configurable: true, value: fakeWindow });
try {
    storage.set(RECENT_PRODUCTS_KEY, 'malformed JSON'); assert.deepEqual(readRecentlyViewedProductIds(), []);
    rememberViewedProduct('1'); rememberViewedProduct('2'); rememberViewedProduct('1');
    assert.deepEqual(readRecentlyViewedProductIds(), ['1', '2']);
    assert.equal(changes, 3);
    for (let index = 3; index < 40; index++) rememberViewedProduct(String(index));
    assert.equal(readRecentlyViewedProductIds().length, 24); assert.equal(readRecentlyViewedProductIds()[0], '39');
    assert.equal(clearRecentlyViewedProducts(), true); assert.deepEqual(readRecentlyViewedProductIds(), []);
    Object.defineProperty(fakeWindow, 'localStorage', { configurable: true, get() { throw new Error('Storage blocked'); } });
    assert.deepEqual(readRecentlyViewedProductIds(), []);
    assert.doesNotThrow(() => rememberViewedProduct('1')); assert.equal(clearRecentlyViewedProducts(), false);
} finally { Reflect.deleteProperty(globalThis, 'window'); }
console.log('PASS recently viewed: persistence, reordering, unique IDs, bounded history, fresh details, current-product exclusion, eligibility filtering, clear notifications, malformed data and blocked storage.');
