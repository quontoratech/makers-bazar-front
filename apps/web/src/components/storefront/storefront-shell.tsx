import type { LocationPromptScope } from '@/features/location/location-prompt-policy';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';
import { getMarketplaceCategoryTree } from '@/features/catalog/services/marketplace-products.service';

export async function StorefrontShell({ children, locationPromptScope }: { children: React.ReactNode; locationPromptScope?: LocationPromptScope }) {
    const categories = await getMarketplaceCategoryTree();
    return (
        <div className="makers-theme min-h-screen">
            <SiteHeader categories={categories} locationPromptScope={locationPromptScope} />
            <main>{children}</main>
            <SiteFooter />
        </div>
    );
}
