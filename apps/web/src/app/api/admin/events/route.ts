import { NextResponse } from 'next/server';
import { adminEventOrganizers, eventAdminAuth, initializeTmbEventOrganizer } from '@/features/events/admin-events.server';
export async function GET() {
    const auth = await eventAdminAuth(); if (!auth) return NextResponse.json({ message: 'Super-admin access required' }, { status: 403 });
    try { const organizers = await adminEventOrganizers(auth); return NextResponse.json({ organizers: organizers.map(({ id, slug, shopName }) => ({ id, slug, shopName })) }); }
    catch (error) { return NextResponse.json({ message: error instanceof Error ? error.message : 'Unable to load event organizers' }, { status: 400 }); }
}
export async function POST() {
    const auth = await eventAdminAuth(); if (!auth) return NextResponse.json({ message: 'Super-admin access required' }, { status: 403 });
    try { const organizer = await initializeTmbEventOrganizer(auth); return NextResponse.json({ id: organizer.id, slug: organizer.slug, shopName: organizer.shopName }, { status: 201 }); }
    catch (error) { return NextResponse.json({ message: error instanceof Error ? error.message : 'Unable to initialize TMB events' }, { status: 400 }); }
}
