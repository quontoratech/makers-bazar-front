import { FileClock } from 'lucide-react';

import { StorefrontShell } from '@/components/storefront/storefront-shell';
import { ApplicationStatusSearch } from '@/features/applications/components/application-status-search';

export default function ApplicationStatusPage() {
    return (
        <StorefrontShell>
            <main className="bg-[#fbf7e8] px-4 py-8 text-[#263830] sm:px-6 sm:py-10">
                <div className="mx-auto max-w-[920px]">
                    <header className="mb-5">
                        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#9b482b]">
                            <FileClock className="size-4" /> Application review
                        </p>
                        <h1 className="mt-2 font-display text-3xl leading-tight text-[#255038] sm:text-4xl">Track your vendor request</h1>
                        <p className="mt-1 text-sm leading-6 text-[#68736d]">Enter your application ID and the email address used to apply. Your latest review status appears below.</p>
                    </header>
                    <ApplicationStatusSearch />
                </div>
            </main>
        </StorefrontShell>
    );
}
