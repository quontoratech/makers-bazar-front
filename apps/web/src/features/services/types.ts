export interface ServiceProviderCard {
    vendorId: string;
    slug: string;
    shopName: string;
    subtitle: string;
    icon: string;
    imageUrl: string | null;
    logoUrl: string | null;
    ratingAverage: number;
    ratingCount: number;
    isActive: boolean;
    sortOrder: number;
}
export const serviceProviderFields = `vendorId slug shopName subtitle icon imageUrl logoUrl ratingAverage ratingCount isActive sortOrder`;
