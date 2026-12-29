import assert from 'node:assert/strict';
import { upcomingCommunityEvents, upcomingEventStart, upcomingEvents } from '../features/events/event-discovery';
import type { CatalogProduct } from '../features/vendor-catalog/types';

const now = Date.parse('2026-12-25T00:00:00+05:00');
const future = '2026-12-30T12:00:00+05:00';
const past = '2026-11-28T12:00:00+05:00';
const fixture = (overrides: Partial<CatalogProduct> = {}) => ({ id: '1', enabled: true, productType: 'EVENT', eventStartsAt: future,
    eventTicketTypes: [{ name: 'General', price: 80000, quantity: 10, soldCount: 0 }], availabilitySessions: [], ...overrides } as CatalogProduct);

assert.equal(upcomingEventStart(fixture(), now)?.getTime(), Date.parse(future));
assert.equal(upcomingEventStart(fixture({ eventStartsAt: past }), now), null, 'Past events must not be featured');
assert.equal(upcomingEventStart(fixture({ enabled: false }), now), null);
assert.equal(upcomingEventStart(fixture({ eventStartsAt: 'not-a-date' }), now), null);
assert.equal(upcomingEventStart(fixture({ productType: 'PHYSICAL' }), now), null);
assert.equal(upcomingEventStart(fixture({ eventTicketTypes: [{ name: 'General', price: 80000, quantity: 10, soldCount: 10 }] }), now), null, 'Sold-out events must not be featured');
assert.equal(upcomingEventStart(fixture({ eventTicketTypes: [{ name: 'General', price: 80000, quantity: 10, saleEndsAt: past }] }), now), null, 'Ticket sales must not have ended');
const session = { startsAt: future, endsAt: '2026-12-30T14:00:00+05:00', capacity: 10, bookedCount: 2, isActive: true };
assert.equal(upcomingEventStart(fixture({ productType: 'WORKSHOP', availabilitySessions: [session] }), now)?.getTime(), Date.parse(future));
for (const unavailable of [{ ...session, isActive: false }, { ...session, bookedCount: 10 }, { ...session, bookingDeadline: past }, { ...session, startsAt: past }]) {
    assert.equal(upcomingEventStart(fixture({ productType: 'WORKSHOP', availabilitySessions: [unavailable] }), now), null);
}
const next = fixture({ id: 'next', eventStartsAt: '2026-12-26T12:00:00+05:00' });
assert.deepEqual(upcomingEvents([fixture({ eventStartsAt: past }), fixture(), next], now).map(entry => entry.product.id), ['next', '1']);
assert.deepEqual(upcomingEvents([], now), []);
console.log('Event discovery checks passed: upcoming dates, expired/sold-out events, workshop capacity/deadlines, mixed event types and chronological order.');

const community = fixture({ id: 'community', vendorProfileId: 'independent', vendorSlug: 'clay-studio' });
const hosted = fixture({ id: 'hosted', vendorProfileId: 'platform', vendorSlug: 'the-makers-bazar-events' });
const communityWorkshop = fixture({ id: 'community-workshop', productType: 'WORKSHOP', vendorProfileId: 'studio', vendorSlug: 'yoga-studio', availabilitySessions: [session] });
assert.deepEqual(upcomingCommunityEvents([hosted, community, communityWorkshop,
    { ...community, id: 'draft', enabled: false }, { ...community, id: 'past', eventStartsAt: past },
    { ...community, id: 'sold-out', eventTicketTypes: [{ name: 'General', price: 80000, quantity: 10, soldCount: 10 }] },
    { ...community, id: 'unknown-organizer', vendorSlug: '' }], now).map(entry => entry.product.id), ['community', 'community-workshop']);
assert.deepEqual(upcomingCommunityEvents([hosted], now), []);
console.log('Community discovery checks passed: independent organizers only, real upcoming events/workshops, no drafts, past events or sold-out listings.');
