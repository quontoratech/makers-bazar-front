import assert from 'node:assert/strict';
import { visitorIntroductionEligible } from '../features/storefront/visitor-introduction';
import { deliveryDateRange } from '../features/catalog/delivery-estimate';
import { groupCartByVendor } from '../features/cart/vendor-cart-groups';
import type { MarketplaceCartItem } from '../features/cart/types';
import { shoppingMenuCategories, categoryDestination, storefrontLinks } from '../components/storefront/storefront-navigation';
import { isHandmadeProduct, matchesCatalogProductType, catalogBehaviorProductType } from '../features/catalog/product-type-filter';
import { shopCategoryLinks } from '../features/catalog/shop-category-links';
import { cartQuantity } from '../features/cart/cart-storage';
import { shopperCategoryTree, shopperCategoryLabel } from '../features/catalog/category-labels';
import { loadWishlists, subscribeToWishlists } from '../features/wishlist/wishlist-client';

// First-time introductions belong on browsing pages, without interrupting purchases or accounts.
for (const path of ['/', '/shop', '/food', '/services', '/products/a-maker-product', '/vendors']) assert.equal(visitorIntroductionEligible(path), true);
for (const path of ['/cart', '/checkout', '/checkout/guest-order/123', '/auth/login', '/dashboard/customer', '/signup']) assert.equal(visitorIntroductionEligible(path), false);

const now = '2026-12-26T20:00:00.000Z'; // 27 December in Pakistan.
const estimate = deliveryDateRange(2, 5, now)!;
assert.equal(estimate.earliest, '2026-12-29'); assert.equal(estimate.latest, '2027-01-01');
assert.match(estimate.label, /2026/); assert.match(estimate.label, /2027/);
assert.equal(deliveryDateRange(0, 0, now)?.sameDay, true); assert.match(deliveryDateRange(0, 0, now)!.label, /^Today/);
assert.equal(deliveryDateRange(1, 1, '2028-02-28T00:00:00Z')?.latest, '2028-02-29');
assert.equal(deliveryDateRange(0, 0, '2026-12-26T18:59:00Z')?.earliest, '2026-12-26');
assert.equal(deliveryDateRange(0, 0, '2026-12-26T19:00:00Z')?.earliest, '2026-12-27');
for (const [min, max] of [[undefined, undefined], [null, 3], [-1, 2], [4, 2], [0, NaN], [Infinity, Infinity]] as const) assert.equal(deliveryDateRange(min, max, now), null);
assert.equal(deliveryDateRange(1, 2, 'invalid'), null);

const item = (key: string, vendorId: string | undefined, slug: string, price: number, quantity = 1): MarketplaceCartItem => ({ key, productId: key, variantId: key, slug: `product-${key}`, name: key, vendorProfileId: vendorId, vendorSlug: slug, vendor: slug, category: 'Gifts', type: 'PHYSICAL', image: '', price, quantity });
const cart = [item('a', undefined, 'maker-a', 0.1, 3), item('b', 'vendor-b', 'maker-b', 500), item('c', 'vendor-a', 'maker-a', 0.2), item('d', 'vendor-b', 'maker-b', 100, 2)];
const groups = groupCartByVendor(cart);
assert.equal(groups.length, 2); assert.equal(groups[0]?.key, 'id:vendor-a');
assert.deepEqual(groups[0]?.items.map(row => row.key), ['a', 'c']); assert.equal(groups[0]?.quantity, 4); assert.equal(groups[0]?.subtotal, 0.5);
assert.equal(groups[1]?.subtotal, 700); assert.equal(groups[1]?.quantity, 3);
assert.deepEqual(cart.map(row => row.key), ['a', 'b', 'c', 'd'], 'grouping must not mutate the basket');
assert.equal(groupCartByVendor(cart.filter(row => row.vendorSlug !== 'maker-a')).length, 1);
assert.equal(groupCartByVendor([item('1', 'one', 'same-name', 1), item('2', 'two', 'same-name', 2)]).length, 2);
assert.deepEqual(groupCartByVendor([]), []);

assert.equal(cartQuantity([]), 0);
assert.equal(cartQuantity(cart), 7, 'badge counts units across makers, not just product rows');
assert.equal(cartQuantity([{ ...cart[0]!, quantity: '3' as unknown as number }, cart[1]!]), 4, 'legacy numeric quantities cannot concatenate');
assert.equal(cartQuantity([NaN, Infinity, -1, 1.5].map(quantity => ({ ...cart[0]!, quantity }))), 0);
// Handmade must not expand to all physical goods or infer craft from a product title.
const genericGoods = { productType: 'PHYSICAL' };
assert.equal(isHandmadeProduct(genericGoods), false);
assert.equal(isHandmadeProduct({ ...genericGoods, listingType: 'ARTISAN_PRODUCT' }), true);
assert.equal(isHandmadeProduct({ ...genericGoods, formTemplateKey: 'artisan_product' }), true);
assert.equal(isHandmadeProduct({ ...genericGoods, fieldValues: { handmade_status: 'Hand-finished' } }), true);
assert.equal(isHandmadeProduct({ ...genericGoods, metadata: { tags: ['Handmade'] } }), true);
assert.equal(isHandmadeProduct({ ...genericGoods, metadata: { tags: ['Not handmade'] } }), false);
assert.equal(isHandmadeProduct({ ...genericGoods, listingType: 'ARTISAN_PRODUCT', fieldValues: { handmade_status: 'Other' } }), false);
assert.equal(isHandmadeProduct({ productType: 'SERVICE', listingType: 'ARTISAN_PRODUCT' }), false);
assert.equal(matchesCatalogProductType(genericGoods, 'handmade'), false);
assert.equal(matchesCatalogProductType(genericGoods, 'physical'), true);
assert.equal(catalogBehaviorProductType('handmade'), 'PHYSICAL');
assert.equal(storefrontLinks.find(link => link.label === 'Home')?.href, '/');
assert.equal(storefrontLinks.find(link => link.label === 'Handmade')?.href, '/shop?type=handmade#products');
const taxonomy = [{ id: 'food', code: 'food-and-beverages', name: 'Food & Beverages', slug: 'food-and-beverages', children: [{ id: 'drinks', code: 'food-and-beverages/beverages', name: 'Beverages', slug: 'beverages', children: [] }] }];
const navigationTaxonomy = [...taxonomy, { id: 'event', name: 'Events', code: 'events', slug: 'events', children: [] }, { id: 'workshop', name: 'Workshops', code: 'workshops', slug: 'workshops', children: [] }];
assert.deepEqual(shoppingMenuCategories(navigationTaxonomy).map(node => node.id), ['food']);
assert.equal(navigationTaxonomy.length, 3, 'deduplicating navigation must not remove catalog categories');
assert.equal(categoryDestination(taxonomy[0]!.children[0]!), '/shop?category=food-and-beverages%2Fbeverages#products');
// Category discovery must retain empty departments and entries beyond the old 12-card limit.
const departmentList = Array.from({ length: 23 }, (_, index) => ({ id: String(index), code: `department-${index}`, name: `Department ${index}`, slug: `department-${index}` }));
const departmentLinks = shopCategoryLinks(departmentList);
assert.equal(departmentLinks.length, 23);
assert.deepEqual(departmentLinks.map(link => link.code), departmentList.map(category => category.code));
assert.equal(departmentLinks[22]?.href, '/shop?category=department-22#products');
assert.ok(departmentLinks.every(link => !link.href.includes('type=')), 'category switching cannot inherit physical or handmade restrictions');
assert.equal(shopCategoryLinks([...departmentList, departmentList[0]!, { ...departmentList[0]!, code: 'child', parentId: 'parent' }]).length, 23);
assert.equal(shopCategoryLinks([{ code: 'new-category', slug: 'new-category', name: 'New category without products' }]).length, 1);
const friendly = shopperCategoryTree(taxonomy);
assert.equal(friendly[0]?.name, 'Food & Drinks');
assert.equal(friendly[0]?.children[0]?.name, 'Drinks');
assert.equal(friendly[0]?.children[0]?.code, taxonomy[0]?.children[0]?.code, 'display labels must preserve category routing codes');
assert.equal(friendly[0]?.slug, taxonomy[0]?.slug);
assert.equal(taxonomy[0]?.name, 'Food & Beverages', 'presentation must not mutate the source taxonomy');
assert.equal(shopperCategoryLabel('A vendor’s own category'), 'A vendor’s own category');
assert.equal(shopperCategoryLabel(shopperCategoryLabel('Digital Products')), 'Digital Downloads');

let forbidden = false; const received: unknown[] = [];
globalThis.fetch = async () => forbidden ? Response.json({ message: 'Sign in' }, { status: 403 }) : Response.json([{ id: 'owner-list', items: [], itemCount: 0 }]);
const unsubscribe = subscribeToWishlists(lists => received.push(lists));
await loadWishlists(true); assert.equal((received.at(-1) as unknown[]).length, 1);
forbidden = true; assert.equal((await loadWishlists(true)).status, 403); assert.deepEqual(received.at(-1), []); unsubscribe();
console.log('PASS: first-visit browsing policy; friendly labels preserve taxonomy links; numeric cart counts across makers;  Pakistan delivery dates, year/leap-day rollover, same-day and unavailable windows; interleaved maker grouping, legacy IDs, subtotals and quantity updates; wishlist cache clears after sign-out.');
