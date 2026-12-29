import { NextResponse } from 'next/server';
import { requireVendorAuth } from '@/features/vendor-catalog/services/require-vendor-auth';
import { uploadProductMedia } from '@/features/vendor-catalog/services/product-media-upload.server';
export async function POST(request: Request) { const auth = await requireVendorAuth(); return auth ? uploadProductMedia(request, auth) : NextResponse.json({ message: 'Vendor access required' }, { status: 403 }); }
