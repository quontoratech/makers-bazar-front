import type { MarketplaceOrderFulfillmentType } from '@/features/orders/types';

export interface PublicOrderShipment {
    trackingCode?: string | null;
    courierName?: string | null;
    trackingUrl?: string | null;
    vendorName: string;
    fulfillmentType: MarketplaceOrderFulfillmentType;
    status: string;
    statusLabel: string;
    statusMessage: string;
    updatedAt: string;
}
export interface PublicOrderTracking {
    code: string;
    placedAt: string | null;
    status: string;
    statusLabel: string;
    statusMessage: string;
    paymentStatus: string;
    paymentLabel: string;
    updatedAt: string;
    shipments: PublicOrderShipment[];
}
