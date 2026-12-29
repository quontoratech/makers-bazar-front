import { MapPin } from 'lucide-react';
import { getMarketplaceLocation } from '@/features/location/services/location.server';

export async function DiscoveryLocationSummary() {
    const location = await getMarketplaceLocation();
    const label = [location?.area, location?.city, location?.province].filter(Boolean).join(', ');
    if (!label) return null;
    return <p className="mb-5 flex items-start gap-2 rounded-xl border border-primary/10 bg-primary/5 px-4 py-3 text-sm leading-6 text-primary" data-discovery-location>
        <MapPin aria-hidden="true" className="mt-1 size-4 shrink-0" />
        <span>Available for <strong>{label}</strong><span className="ml-1 text-muted-foreground">· Includes makers offering nationwide delivery.</span></span>
    </p>;
}
