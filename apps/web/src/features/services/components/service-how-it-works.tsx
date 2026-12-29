import { ArrowRight, CalendarDays, Check, Search } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

const steps = [
    { title: 'Explore', description: 'Browse trusted service providers.', icon: Search, tone: 'bg-[#f2e1e9] text-[#723356]' },
    { title: 'Book', description: 'Select a service and share your requirements.', icon: CalendarDays, tone: 'bg-[#fcebdc] text-[#92533b]' },
    { title: 'Get It Done', description: 'Collaborate and bring your idea to life.', icon: Check, tone: 'bg-[#ece9da] text-[#626b3c]' },
];

function Accent({ className = '' }: { className?: string }) {
    return <svg aria-hidden="true" viewBox="0 0 48 44" fill="none" className={className}><path d="m10 18 4-13M23 23 37 9M28 35l15-3" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>;
}

export function ServiceHowItWorks() {
    return <div className="mx-auto w-full max-w-[1440px] px-6 pb-10 md:px-12 md:pb-14">
        <section aria-labelledby="services-how-it-works-title" className="grid gap-7 border-t border-[#ecdcdf]/70 pb-10 pt-8 lg:grid-cols-[250px_1fr] lg:items-center lg:gap-8 lg:pb-11 lg:pt-9">
            <div>
                <div className="relative inline-block"><h2 id="services-how-it-works-title" className="font-display text-[2.25rem] font-semibold leading-tight tracking-[-0.025em] text-[#571d40] md:text-[2.6rem]">How It Works</h2><Accent className="absolute -right-9 -top-4 h-9 w-10 text-[#854565]" /></div>
                <p className="mt-2 max-w-[235px] text-sm leading-6 text-[#39313b] md:text-base">Book services in just a<br className="hidden lg:block" /> few simple steps.</p>
            </div>
            <ol className="grid gap-6 sm:grid-cols-3 sm:gap-5 lg:gap-6">
                {steps.map(({ title, description, icon: Icon, tone }, index) => <li key={title} className="relative flex min-w-0 items-center gap-4 sm:flex-col sm:items-start sm:gap-3 xl:flex-row xl:items-center xl:gap-4">
                    <span className={`grid size-16 shrink-0 place-items-center rounded-full xl:size-20 ${tone}`}><Icon aria-hidden="true" className={`size-8 stroke-[1.6] xl:size-9 ${index === 2 ? 'stroke-2' : ''}`} /></span>
                    <div className="min-w-0"><h3 style={{ fontFamily: '"DM Sans", Arial, sans-serif' }} className="text-base font-bold leading-6 text-[#29272b]">{index + 1}. {title}</h3><p className="mt-1 max-w-[180px] text-sm leading-5 text-[#39313b]">{description}</p></div>
                    {index < steps.length - 1 ? <span aria-hidden="true" className="absolute -right-3 top-10 hidden w-5 border-t-2 border-dashed border-[#b889a0] xl:block" /> : null}
                </li>)}
            </ol>
        </section>

        <section aria-labelledby="service-provider-cta-title" className="relative isolate overflow-hidden rounded-[1.5rem] bg-[#faeae5] shadow-[0_2px_8px_rgba(82,38,59,0.035)]">
            <div className="grid md:min-h-[235px] md:grid-cols-[0.8fr_1.8fr] lg:grid-cols-[0.95fr_2fr]">
                <div className="relative min-h-[200px] sm:min-h-[235px] md:min-h-0">
                    <Image src="/services/provider-workspace.webp" alt="A creative workspace with a laptop, cappuccino, notebook and delicate flowers" fill sizes="(max-width: 767px) 100vw, 440px" className="object-cover object-center" />
                    <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#faeae5] via-transparent to-transparent md:bg-gradient-to-l" />
                </div>
                <div className="relative flex flex-col items-start justify-center gap-6 px-6 pb-8 pt-1 sm:px-8 md:py-7 md:pl-5 md:pr-8 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:pl-4 lg:pr-10">
                    <div className="relative z-10 max-w-[500px]">
                        <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.19em] text-[#8a3c63]">Are you a service provider?</p>
                        <h2 id="service-provider-cta-title" className="mt-3 font-display text-[2rem] font-semibold leading-[1.05] tracking-[-0.02em] text-[#571d40] sm:text-[2.35rem] lg:text-[2.5rem]">List Your Services on<br className="hidden sm:block" /> The Makers Bazar</h2>
                        <p className="mt-3 max-w-[470px] text-sm leading-6 text-[#39313b]">Reach a wider, premium audience and grow your business with a community that values homegrown talent.</p>
                    </div>
                    <div className="relative z-10 shrink-0"><Accent className="absolute -right-1 -top-10 hidden h-10 w-11 text-[#854565] lg:block" /><Link href="/apply/vendor" className="inline-flex min-h-11 items-center justify-center gap-3 rounded-full bg-[#723356] px-5 py-3 text-center text-xs font-semibold text-white transition-colors hover:bg-[#571d40] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#723356] sm:text-sm">Become a Service Provider <ArrowRight aria-hidden="true" className="size-4 shrink-0" /></Link></div>
                </div>
            </div>
            <span aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-7 -z-10 size-44 rounded-full bg-[#dedccc]/80" />
            <span aria-hidden="true" className="pointer-events-none absolute -bottom-24 right-24 -z-10 size-32 rounded-full bg-[#ecced6]/70" />
        </section>
    </div>;
}
