/** Inventory reservations are per variant, even when customers personalize separate units. */
export function groupCartItems<T extends { variantId: string; quantity: number }>(items: T[]): T[] {
    const grouped = new Map<string, T>();
    for (const item of items) { const current = grouped.get(item.variantId); grouped.set(item.variantId, { ...(current ?? item), quantity: (current?.quantity ?? 0) + item.quantity }); }
    return [...grouped.values()];
}
