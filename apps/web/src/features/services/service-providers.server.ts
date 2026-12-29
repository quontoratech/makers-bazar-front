import { getMarketplaceDiscoveryLocation } from '@/features/location/services/location.server';
import { publicShopRequest } from '@/lib/api/public-shop-request';
import { resolveCatalogAssetUrl } from '@/lib/catalog-asset-url';
import { ServiceProviderCard, serviceProviderFields } from './types';

export async function getFeaturedServiceProviders(): Promise<ServiceProviderCard[]> {
    const location = await getMarketplaceDiscoveryLocation();
    const data = await publicShopRequest<{ marketplaceStorefrontProviders: ServiceProviderCard[] }>(`
        query FeaturedServiceProviders($location: MarketplaceDiscoveryLocationInput) {
            marketplaceStorefrontProviders(pageKey: "services", location: $location) { ${serviceProviderFields} }
        }
    `, { location });
    return data.marketplaceStorefrontProviders.map(provider => ({ ...provider,
        imageUrl: provider.imageUrl ? resolveCatalogAssetUrl(provider.imageUrl) : null,
        logoUrl: provider.logoUrl ? resolveCatalogAssetUrl(provider.logoUrl) : null,
    }));
}
