import type { MarketplaceCategoryMenuNode } from '@/features/catalog/services/marketplace-products.service';

export const storefrontLinks = [
    { label: 'Home', href: '/' },
    { label: 'Shop All', href: '/shop' },
    { label: 'Handmade', href: '/shop?type=handmade#products' },
    { label: 'Food', href: '/food' },
    { label: 'Organic Products', href: '/organic' },
    { label: 'Digital Downloads', href: '/digital' },
    { label: 'Services', href: '/services' },
    { label: 'Events & Workshops', href: '/events' },
    { label: 'Shop by Maker', href: '/vendors' },
] as const;

export const eventNavigationLinks = [
    { label: 'Explore Events & Workshops', href: '/events', description: 'Upcoming gatherings, creative classes and community events.' },
    { label: 'Events & Tickets', href: '/shop?type=event#products', description: 'Browse events and choose your tickets.' },
    { label: 'Classes & Workshops', href: '/shop?type=workshop#products', description: 'Find a class and learn something new.' },
] as const;

// Keep event discovery together in its dedicated navigation section.
export function shoppingMenuCategories(categories: MarketplaceCategoryMenuNode[]) {
    return categories.filter(category => !['events', 'workshops'].includes(category.code.split('/')[0]!.toLowerCase()));
}
export function categoryDestination(category: Pick<MarketplaceCategoryMenuNode, 'code'>) {
    return `/shop?category=${encodeURIComponent(category.code)}#products`;
}
