'use client';

import { LoaderCircle, RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

export function ServiceDataNotice({ categoriesUnavailable, providersUnavailable }: { categoriesUnavailable: boolean; providersUnavailable: boolean }) {
    const router = useRouter();
    const [refreshing, startTransition] = useTransition();
    const missing = categoriesUnavailable && providersUnavailable ? 'service categories and featured providers' : categoriesUnavailable ? 'service categories' : 'featured providers';
    return <section data-service-data-notice role="status" aria-live="polite" className="mx-auto mb-8 flex w-[calc(100%-3rem)] max-w-[1344px] flex-col items-start justify-between gap-4 rounded-2xl border border-[#ead9c4] bg-[#fffaf0] px-5 py-5 text-[#614b37] sm:flex-row sm:items-center md:w-[calc(100%-6rem)]">
        <div className="min-w-0"><h2 className="font-sans text-sm font-semibold">Some service information is temporarily unavailable</h2><p className="mt-2 text-xs leading-5">We couldn’t load {missing}. Please try again.</p></div>
        <button type="button" disabled={refreshing} onClick={() => startTransition(() => router.refresh())} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-[#723356] px-5 text-sm font-semibold text-white transition hover:bg-[#571d40] disabled:opacity-60">{refreshing ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <RefreshCw aria-hidden="true" className="size-4" />}{refreshing ? 'Refreshing…' : 'Try again'}</button>
    </section>;
}
