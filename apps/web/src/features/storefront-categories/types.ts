export interface StorefrontCategoryCard {
    categoryId: string;
    icon?: string | null;
    code: string;
    name: string;
    description: string;
    breadcrumb: string[];
    imageAssetId: string | null;
    imageUrl: string | null;
    isActive: boolean;
    sortOrder: number;
}

export const storefrontCategoryFields = `categoryId code name icon description breadcrumb imageAssetId imageUrl isActive sortOrder`;
