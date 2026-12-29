import type { MarketplaceCartItem } from './types';
export interface VendorCartGroup { key: string; vendorId?: string; vendorName: string; vendorSlug: string; items: MarketplaceCartItem[]; quantity: number; subtotal: number }

export function groupCartByVendor(items: MarketplaceCartItem[]): VendorCartGroup[] {
    const groups = new Map<string, VendorCartGroup>();
    // Old saved baskets may predate vendorProfileId. Resolve them to the known ID when the shop slug matches.
    const knownIds = new Map(items.filter(item => item.vendorProfileId && item.vendorSlug).map(item => [item.vendorSlug, item.vendorProfileId!]));
    for (const item of items) {
        const vendorId = item.vendorProfileId || knownIds.get(item.vendorSlug);
        const key = vendorId ? `id:${vendorId}` : item.vendorSlug ? `slug:${item.vendorSlug}` : `name:${item.vendor}`;
        const group = groups.get(key) ?? { key, vendorId, vendorName: item.vendor, vendorSlug: item.vendorSlug, items: [], quantity: 0, subtotal: 0 };
        group.items.push(item); group.quantity += item.quantity;
        // Integer minor units keep per-maker totals equal to the order summary.
        group.subtotal = (Math.round(group.subtotal * 100) + Math.round(item.price * 100) * item.quantity) / 100;
        groups.set(key, group);
    }
    return [...groups.values()];
}
