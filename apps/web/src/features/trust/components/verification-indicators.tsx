import { BadgeCheck, ClipboardCheck, Store } from 'lucide-react';
import Link from 'next/link';

export function VerificationIndicators({ vendorVerified }: { vendorVerified?: boolean }) {
    const VendorIcon = vendorVerified ? BadgeCheck : Store;
    return <div data-verification-indicators className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold">
        <Link data-vendor-verification={vendorVerified ? 'verified' : 'shop'} href="/trust#vendor-verification" className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 ${vendorVerified ? 'border-[#cddbc7] bg-[#edf3e8] text-[#255038]' : 'border-[#d8dcd5] bg-[#f5f6f1] text-[#687770]'}`}><VendorIcon aria-hidden="true" className="size-3.5" />{vendorVerified ? 'Verified maker' : 'Marketplace shop'}</Link>
        <Link href="/trust#listing-information" className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-[#e0d5bc] bg-[#f7f1e2] px-3 text-[#785d39]"><ClipboardCheck aria-hidden="true" className="size-3.5" />Maker-provided listing details</Link>
        <Link href="/trust" className="inline-flex min-h-8 items-center text-[#526958] underline underline-offset-4">What these checks mean</Link>
    </div>;
}
