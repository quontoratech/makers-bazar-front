import Link from 'next/link';
import { SupportContactLinks } from '@/features/help/components/support-contact-links';
import { ArrowLeft, House, LifeBuoy } from 'lucide-react';

export function BackToHome() {
    return <nav aria-label="Homepage navigation" className="border-b border-[#dfd3b6] bg-[#f8f4e7] print:hidden">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-1 sm:gap-3 px-5 sm:px-8">
            <div className="hidden lg:block"><SupportContactLinks layout="inline" showHours={false} /></div>
            <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-3">
            <Link href="/help" aria-label="Customer support" className="inline-flex min-h-10 items-center gap-2 rounded-sm px-2 text-xs font-semibold text-[#255038] hover:bg-[#eee8d5] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#255038]"><LifeBuoy aria-hidden="true" className="size-3.5" />Help & Support</Link>
            <Link href="/" className="inline-flex min-h-10 items-center gap-2 rounded-sm px-2 text-xs font-semibold text-[#255038] hover:bg-[#eee8d5] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#255038]">
                <ArrowLeft aria-hidden="true" className="size-3.5" /><House aria-hidden="true" className="size-3.5" />Back to Home
            </Link>
            </div>
        </div>
    </nav>;
}
