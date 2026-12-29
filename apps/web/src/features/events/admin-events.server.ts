import 'server-only';
import { getMarketplaceAuthToken, getMarketplaceSession } from '@/lib/auth/server-session';
import { authenticatedVendureRequest } from '@/lib/auth/vendure-auth';

export const TMB_EVENT_ORGANIZER_SLUG = 'the-makers-bazar-events';
export async function eventAdminAuth() {
    const [session, token] = await Promise.all([getMarketplaceSession(), getMarketplaceAuthToken()]);
    return session?.role === 'super-admin' && session.apiType === 'admin' && token && !session.mustChangePassword ? { session, token } : null;
}
type Auth = NonNullable<Awaited<ReturnType<typeof eventAdminAuth>>>;
interface Organizer { id: string; slug: string; shopName: string; status: string; channelId?: string; categories?: string[]; paused: boolean; enforcementStatus: string; }
export async function adminEventOrganizers(auth: Auth) {
    const items: Organizer[] = []; let total = 0;
    do {
        const data = await authenticatedVendureRequest<{ marketplaceVendors: { items: Organizer[]; totalItems: number } }>('admin', auth.token, `query EventOrganizers($skip:Int!){marketplaceVendors(options:{skip:$skip,take:100}){items{id slug shopName status channelId categories paused enforcementStatus} totalItems}}`, { skip: items.length }, auth.session.channelToken);
        items.push(...data.marketplaceVendors.items); total = data.marketplaceVendors.totalItems;
        if (!data.marketplaceVendors.items.length) break;
    } while (items.length < total);
    return items.filter(vendor => vendor.status === 'APPROVED' && vendor.channelId && !vendor.paused && vendor.enforcementStatus === 'ACTIVE'
        && (vendor.categories ?? []).some(category => /^(events(?: & tickets)?|workshops|experiences|classes|community gatherings|corporate bookings)$/i.test(category.trim())));
}
export async function adminEventContext(auth: Auth, vendorId: string) {
    const vendor = (await adminEventOrganizers(auth)).find(item => item.id === vendorId);
    if (!vendor?.channelId) throw new Error('Choose an approved event or workshop organizer');
    const data = await authenticatedVendureRequest<{ channel: { id: string; token: string } }>('admin', auth.token, 'query EventChannel($id:ID!){channel(id:$id){id token}}', { id: vendor.channelId }, auth.session.channelToken);
    if (!data.channel?.token) throw new Error('The organizer workspace is unavailable');
    return { ...auth, session: { ...auth.session, channelToken: data.channel.token }, vendor };
}
export async function initializeTmbEventOrganizer(auth: Auth) {
    const result = await authenticatedVendureRequest<{ initializeMarketplaceEventOrganizer: Organizer }>('admin', auth.token,
        `mutation { initializeMarketplaceEventOrganizer { id slug shopName status channelId } }`, undefined, auth.session.channelToken);
    return result.initializeMarketplaceEventOrganizer;
}
