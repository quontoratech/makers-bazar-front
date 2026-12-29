import type { CatalogProduct } from '@/features/vendor-catalog/types';

export function upcomingEventStart(product: CatalogProduct, now = Date.now()): Date | null {
    if (!['EVENT', 'WORKSHOP'].includes(product.productType) || !product.enabled) return null;
    const sessions = (product.availabilitySessions ?? []).filter(session => session.isActive !== false
        && session.capacity > (session.bookedCount ?? 0)
        && (!session.bookingDeadline || Date.parse(session.bookingDeadline) > now));
    const starts = sessions.map(session => session.startsAt);
    if (product.productType === 'EVENT') {
        const tickets = product.eventTicketTypes ?? [];
        if (tickets.length && !tickets.some(ticket => String(ticket.rules?.status ?? 'ACTIVE') === 'ACTIVE' && ticket.quantity > (ticket.soldCount ?? 0)
            && (!ticket.saleEndsAt || Date.parse(ticket.saleEndsAt) > now))) return null;
        if (product.eventStartsAt) starts.push(product.eventStartsAt);
    }
    return starts.map(start => new Date(start)).filter(start => Number.isFinite(start.getTime()) && start.getTime() > now)
        .sort((a, b) => a.getTime() - b.getTime())[0] ?? null;
}

export function upcomingEvents(products: CatalogProduct[], now = Date.now()) {
    return products.map(product => ({ product, startsAt: upcomingEventStart(product, now) }))
        .filter((entry): entry is { product: CatalogProduct; startsAt: Date } => entry.startsAt !== null)
        .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
}

/** Community discovery uses published, bookable listings from independent organizers. */
export function upcomingCommunityEvents(products: CatalogProduct[], now = Date.now()) {
    return upcomingEvents(products, now).filter(({ product }) => Boolean(product.vendorProfileId && product.vendorSlug)
        && product.vendorSlug !== 'the-makers-bazar-events');
}
