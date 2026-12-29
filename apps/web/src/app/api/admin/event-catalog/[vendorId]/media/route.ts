import { NextResponse } from 'next/server';
import { adminEventContext, eventAdminAuth } from '@/features/events/admin-events.server';
import { uploadProductMedia } from '@/features/vendor-catalog/services/product-media-upload.server';
export async function POST(request: Request, context: { params: Promise<{ vendorId: string }> }) {
 const access = await eventAdminAuth(); if (!access) return NextResponse.json({ message: 'Super-admin access required' }, { status: 403 });
 try { const { vendorId } = await context.params; return uploadProductMedia(request, await adminEventContext(access, vendorId)); } catch(error) { return NextResponse.json({ message: error instanceof Error ? error.message : 'Media upload failed' }, { status: 400 }); }
}
