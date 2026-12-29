import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { adminEventContext, eventAdminAuth } from '@/features/events/admin-events.server';
import { authenticatedVendureRequest } from '@/lib/auth/vendure-auth';
import { catalogProductFields } from '@/features/vendor-catalog/services/vendor-catalog-server';
import type { CatalogProduct, CatalogResolvedFormSchema } from '@/features/vendor-catalog/types';

type Context = { params: Promise<{ vendorId: string; path?: string[] }> };
const bookingFields = `id createdAt customerId vendorProfileId productVariantId eventTicketTypeId availabilitySessionId bookingType title startsAt endsAt quantity status paymentStatus customerName customerEmail attendeeDetails customerNote ticketReference orderId`;
async function handle(request: NextRequest, context: Context) {
    const access = await eventAdminAuth(); if (!access) return NextResponse.json({ message: 'Super-admin access required' }, { status: 403 });
    try {
        const { vendorId, path = [] } = await context.params;
        const auth = await adminEventContext(access, vendorId);
        const gql = <T,>(query: string, variables?: Record<string, unknown>) => authenticatedVendureRequest<T>('admin', auth.token, query, variables, auth.session.channelToken);
        const schemaQuery = `query($id:ID!){marketplaceCategoryFormSchema(categoryId:$id){category{id code slug name parentId description sortOrder isActive chatEnabled breadcrumb level} formTemplate{id key name listingType version isActive} fields{key label type required section helpText placeholder unit options validation ui condition sortOrder}}}`;
        async function schema(id: string) { const data = await gql<{ marketplaceCategoryFormSchema: CatalogResolvedFormSchema }>(schemaQuery, { id }); if (!['EVENT', 'WORKSHOP_EXPERIENCE'].includes(data.marketplaceCategoryFormSchema.formTemplate.listingType)) throw new Error('Choose an event or workshop category'); return data.marketplaceCategoryFormSchema; }
        async function product(id: string) { const data = await gql<{ myMarketplaceProduct: CatalogProduct }>(`query($id:ID!){myMarketplaceProduct(id:$id){${catalogProductFields}}}`, { id }); if (!['EVENT', 'WORKSHOP'].includes(data.myMarketplaceProduct.productType)) throw new Error('This listing is not an event or workshop'); return data.myMarketplaceProduct; }
        if (request.method === 'GET' && !path.length) { const data = await gql<{ myMarketplaceProducts: { items: CatalogProduct[] } }>(`{myMarketplaceProducts{items{${catalogProductFields}}}}`); const items = data.myMarketplaceProducts.items.filter(item => ['EVENT', 'WORKSHOP'].includes(item.productType)); return NextResponse.json({ items, totalItems: items.length }); }
        if (request.method === 'GET' && path[0] === 'shipping') return NextResponse.json({ deliveryProfiles: [], defaultProfileId: '' });
        if (request.method === 'GET' && path[0] === 'categories') {
            if (path[1]) return NextResponse.json(await schema(path[1]));
            const data = await gql<{ marketplaceCategories: unknown[] }>(`{marketplaceCategories{id code slug name parentId description icon imageAssetId sortOrder isActive chatEnabled vendorSelectable breadcrumb level assignedFormTemplate{id key name listingType version isActive} effectiveFormTemplate{id key name listingType version isActive}}}`);
            return NextResponse.json(data.marketplaceCategories);
        }
        if (request.method === 'GET' && path[0] === 'bookings') {
            const items: Array<{ vendorProfileId: string }> = []; let total = 0;
            do { const data = await gql<{ marketplaceBookings: { items: Array<{ vendorProfileId: string }>; totalItems: number } }>(`query($skip:Int!){marketplaceBookings(options:{skip:$skip,take:100}){items{${bookingFields}}totalItems}}`, { skip: items.length }); items.push(...data.marketplaceBookings.items); total = data.marketplaceBookings.totalItems; if (!data.marketplaceBookings.items.length) break; } while (items.length < total);
            return NextResponse.json({ items: items.filter(item => item.vendorProfileId === vendorId) });
        }
        if (request.method === 'GET' && path.length === 1) return NextResponse.json(await product(path[0]!));
        if (request.method === 'POST' && !path.length) {
            const input = await request.json(); await schema(String(input.categoryId ?? ''));
            const data = await gql<{ createMarketplaceProduct: CatalogProduct }>(`mutation($input:CreateMarketplaceProductInput!){createMarketplaceProduct(input:$input){${catalogProductFields}}}`, { input }); revalidatePath('/events'); return NextResponse.json(data.createMarketplaceProduct, { status: 201 });
        }
        if (request.method === 'PATCH' && path.length === 1) {
            await product(path[0]!); const input = await request.json(); await schema(String(input.categoryId ?? ''));
            const data = await gql<{ updateMarketplaceProduct: CatalogProduct }>(`mutation($input:UpdateMarketplaceProductInput!){updateMarketplaceProduct(input:$input){${catalogProductFields}}}`, { input: { ...input, id: path[0] } }); revalidatePath('/events'); return NextResponse.json(data.updateMarketplaceProduct);
        }
        if (request.method === 'POST' && path[1] === 'unpublish') {
            await product(path[0]!); await gql(`mutation($input:UpdateProductInput!){updateProduct(input:$input){id enabled}}`, { input: { id: path[0], enabled: false } }); revalidatePath('/events'); return NextResponse.json({ success: true });
        }
        if (request.method === 'POST' && path[1] === 'publish') {
            await product(path[0]!); const data = await gql<{ publishMarketplaceProduct: CatalogProduct }>(`mutation($id:ID!){publishMarketplaceProduct(id:$id){${catalogProductFields}}}`, { id: path[0] }); revalidatePath('/events'); return NextResponse.json(data.publishMarketplaceProduct);
        }
        return NextResponse.json({ message: 'Unsupported event action' }, { status: 404 });
    } catch (error) { return NextResponse.json({ message: error instanceof Error ? error.message : 'Unable to manage events' }, { status: 400 }); }
}
export const GET = handle; export const POST = handle; export const PATCH = handle;
