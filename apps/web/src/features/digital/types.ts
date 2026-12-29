export interface DigitalHomepageSettings {
    configured: boolean;
    trendingProductIds: string[];
    recentProductIds: string[];
    trendingEnabled: boolean;
    recentEnabled: boolean;
    bannerEnabled: boolean;
    recentMode: 'RECENTLY_VIEWED' | 'CURATED';
    bannerTitle: string;
    bannerDescription: string;
    bannerButtonLabel: string;
}

export interface DigitalHomepageProductOption {
    id: string;
    name: string;
    slug: string;
    status: string;
    enabled: boolean;
    productType: string;
    vendorName: string;
    minPrice: number;
    featuredAsset?: { id: string; preview: string } | null;
}

export const digitalHomepageFields = `configured trendingProductIds recentProductIds trendingEnabled recentEnabled bannerEnabled recentMode bannerTitle bannerDescription bannerButtonLabel`;
