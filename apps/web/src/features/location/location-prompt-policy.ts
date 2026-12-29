export type LocationPromptScope = 'food' | 'services';

export function locationPromptScopeForProductType(productType?: string): LocationPromptScope | undefined {
    switch (productType?.trim().toUpperCase()) {
        case 'PERISHABLE': return 'food';
        case 'SERVICE': return 'services';
        default: return undefined;
    }
}

export function locationPromptScopeForPath(pathname: string): LocationPromptScope | undefined {
    if (pathname === '/food' || pathname.startsWith('/food/')) return 'food';
    if (pathname === '/services' || pathname.startsWith('/services/')) return 'services';
    return undefined;
}

export function locationPromptSessionKey(scope: LocationPromptScope) {
    return `marketplace-location-prompted:${scope}`;
}

export function locationPromptScopeForListingType(listingType?: string): LocationPromptScope | undefined {
    if (listingType === 'FOOD_PRODUCT') return 'food';
    if (listingType === 'SERVICE') return 'services';
    return undefined;
}
