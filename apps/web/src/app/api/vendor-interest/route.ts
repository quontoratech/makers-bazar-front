import { NextResponse } from 'next/server';

import { siteConfig } from '@/lib/site-config';

const mutation = `
    mutation SubmitVendorInterest($input: SubmitMarketplaceVendorInterestInput!, $productImages: [Upload!]!) {
        submitMarketplaceVendorInterest(input: $input, productImages: $productImages) {
            id reference role displayName emailAddress status createdAt
        }
    }
`;
const allowedImages = new Set(['image/jpeg', 'image/png', 'image/webp']);
const categories = new Set(['Artisan', 'Food', 'Organic', 'Digital', 'Services', 'Events', 'Workshops', 'Collab']);

export async function POST(request: Request) {
    try {
        const length = Number(request.headers.get('content-length') || 0);
        if (length > 26 * 1024 * 1024) return NextResponse.json({ message: 'Upload is too large' }, { status: 413 });
        const incoming = await request.formData();
        const value = (key: string) => String(incoming.get(key) ?? '').trim();
        const required = ['fullName', 'phoneNumber', 'emailAddress', 'brandName', 'category', 'businessAddress', 'city', 'description', 'productNames', 'priceRange', 'estimatedProductCount', 'businessType'];
        const missing = required.filter(key => !value(key));
        if (missing.length) return NextResponse.json({ message: `Complete these fields: ${missing.join(', ')}` }, { status: 400 });
        if (!categories.has(value('category'))) return NextResponse.json({ message: 'Choose a valid business category' }, { status: 400 });
        if (!['HOME_BASED', 'COMMERCIAL'].includes(value('businessType'))) return NextResponse.json({ message: 'Choose a valid business type' }, { status: 400 });
        if (value('acceptedTerms') !== 'true') return NextResponse.json({ message: 'Accept the marketplace terms and conditions' }, { status: 400 });
        if (value('confirmedRawPhotos') !== 'true') return NextResponse.json({ message: 'Confirm that your product photos are real and not AI-generated' }, { status: 400 });
        const productNames = value('productNames').split(/[\n,]+/).map(name => name.trim()).filter(Boolean);
        if (!productNames.length || productNames.length > 20) return NextResponse.json({ message: 'List 1 to 20 product names' }, { status: 400 });
        const files = incoming.getAll('productImages').filter((entry): entry is File => entry instanceof File && entry.size > 0);
        if (!files.length || files.length > 5) return NextResponse.json({ message: 'Upload 1 to 5 actual product photos' }, { status: 400 });
        for (const file of files) {
            if (!allowedImages.has(file.type) || file.size > 5 * 1024 * 1024) {
                return NextResponse.json({ message: 'Each product photo must be JPG, PNG, or WebP and under 5 MB' }, { status: 400 });
            }
        }
        const input = {
            fullName: value('fullName'), phoneNumber: value('phoneNumber'), whatsappNumber: value('whatsappNumber') || null,
            emailAddress: value('emailAddress').toLowerCase(), brandName: value('brandName'), category: value('category'),
            businessAddress: value('businessAddress'), city: value('city'), websiteUrl: value('websiteUrl') || null,
            instagramUrl: value('instagramUrl') || null, description: value('description'), productNames,
            priceRange: value('priceRange'), estimatedProductCount: Number(value('estimatedProductCount')),
            businessType: value('businessType'), acceptedTerms: true, confirmedRawPhotos: true,
        };
        const form = new FormData();
        form.set('operations', JSON.stringify({ query: mutation, variables: { input, productImages: files.map(() => null) } }));
        form.set('map', JSON.stringify(Object.fromEntries(files.map((_, index) => [String(index), [`variables.productImages.${index}`]]))));
        files.forEach((file, index) => form.set(String(index), file, file.name));
        const response = await fetch(siteConfig.shopApiUrl, { method: 'POST', body: form, cache: 'no-store' });
        const payload = await response.json() as {
            data?: { submitMarketplaceVendorInterest?: { reference: string; emailAddress: string; status: string } };
            errors?: Array<{ message: string }>;
        };
        if (!response.ok || payload.errors?.length || !payload.data?.submitMarketplaceVendorInterest) {
            throw new Error(payload.errors?.[0]?.message ?? 'Vendor application could not be submitted');
        }
        return NextResponse.json(payload.data.submitMarketplaceVendorInterest, { status: 201 });
    } catch (error) {
        return NextResponse.json({ message: error instanceof Error ? error.message : 'Vendor application could not be submitted' }, { status: 400 });
    }
}
