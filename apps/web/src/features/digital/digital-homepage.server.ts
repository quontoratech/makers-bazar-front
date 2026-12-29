import 'server-only';
import { cache } from 'react';
import { getMarketplaceProducts } from '@/features/catalog/services/marketplace-products.service';
import { publicShopRequest } from '@/lib/api/public-shop-request';
import { DigitalHomepageSettings, digitalHomepageFields } from './types';

export const getDigitalHomepageData = cache(async () => {
    const [products, saved] = await Promise.all([
        getMarketplaceProducts({ filter: { productType: 'DIGITAL' }, sort: 'NEWEST' }),
        publicShopRequest<{ marketplaceDigitalHomepage: DigitalHomepageSettings }>(`query DigitalHomepage { marketplaceDigitalHomepage { ${digitalHomepageFields} } }`).then(data => data.marketplaceDigitalHomepage).catch(() => null),
    ]);
    const digitalProducts = products.filter(product => product.productType === 'DIGITAL' && product.enabled);
    const initial = digitalProducts.filter(product => product.metadata.tags?.includes('digital-featured')).sort((a, b) => {
        const rank = (tags?: string[]) => Number(tags?.find(tag => /^digital-featured-\d+$/.test(tag))?.split('-').at(-1) ?? Number.MAX_SAFE_INTEGER);
        return rank(a.metadata.tags) - rank(b.metadata.tags);
    }).slice(0, 4).map(product => product.id);
    const defaults: DigitalHomepageSettings = {
        configured: false, trendingProductIds: initial, recentProductIds: initial.slice(0, 3), trendingEnabled: true, recentEnabled: true,
        bannerEnabled: true, recentMode: 'RECENTLY_VIEWED', bannerTitle: 'Made by independent creators',
        bannerDescription: 'Support Pakistan’s creative community. Discover original, practical and beautifully designed digital products.',
        bannerButtonLabel: 'Explore Our Creators',
    };
    return { products: digitalProducts, settings: saved?.configured ? saved : defaults };
});
