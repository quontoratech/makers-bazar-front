import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { catalogProductSummary } from '@/features/catalog/services/marketplace-products.service';
import { getDigitalHomepageData } from '../digital-homepage.server';
import { DigitalRecentProducts } from './digital-recent-products';

function CreatorPrints() {
    return <svg aria-hidden="true" viewBox="0 0 360 260" className="pointer-events-none absolute bottom-0 right-0 hidden h-full w-[27%] min-w-[245px] lg:block">
        <defs><filter id="digital-print-shadow" x="-30%" y="-30%" width="170%" height="170%"><feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#a97859" floodOpacity=".18" /></filter><pattern id="digital-print-grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#d7b7a4" strokeWidth=".65" /></pattern></defs>
        <g filter="url(#digital-print-shadow)"><g transform="translate(19 62) rotate(-12 68 83)"><path d="M0 0h132v172H0z" fill="#fffdf7" /><path d="M10 10h112v152H10z" fill="#e9d8c5" /><path d="M55 143C99 108 58 71 85 26" fill="none" stroke="#7f8766" strokeWidth="2" /><g fill="none" stroke="#7f8766" strokeWidth="1.6"><ellipse cx="63" cy="120" rx="18" ry="7" transform="rotate(-25 63 120)" /><ellipse cx="62" cy="92" rx="18" ry="7" transform="rotate(30 62 92)" /><ellipse cx="77" cy="63" rx="17" ry="7" transform="rotate(-35 77 63)" /></g></g><g transform="translate(134 27) rotate(8 65 90)"><path d="M0 0h128v184H0z" fill="#fffdf7" /><path d="M10 10h108v164H10z" fill="#c5afd1" /><path d="M30 151V89a34 34 0 0 1 68 0v62M39 151V90a25 25 0 0 1 50 0v61M48 151V91a16 16 0 0 1 32 0v60" fill="none" stroke="#8f6da6" strokeWidth="2" /></g><g transform="translate(188 92) rotate(9 70 79)"><path d="M0 0h140v160H0z" fill="#fffdf7" /><path d="M10 10h120v140H10z" fill="#f0d9c8" /><path d="M10 10h120v140H10z" fill="url(#digital-print-grid)" /><path d="M47-8h46v22H47z" fill="#bd8c45" /><path d="M57-8v-28c0-10 26-10 26 0v28" fill="none" stroke="#bd8c45" strokeWidth="4" /></g></g>
    </svg>;
}

export async function DigitalBottomSections() {
    const { products, settings } = await getDigitalHomepageData();
    const byId = new Map(products.map(product => [product.id, product]));
    const selected = settings.recentProductIds.flatMap(id => byId.has(id) ? [catalogProductSummary(byId.get(id)!)] : []);
    if ((!settings.recentEnabled || !(settings.recentMode === 'RECENTLY_VIEWED' ? products.length : selected.length)) && !settings.bannerEnabled) return null;
    return <div id="digital-bottom-sections" className="mx-auto w-full max-w-[1440px] px-5 pb-10 sm:px-6 md:pb-12">
        {settings.recentEnabled ? <DigitalRecentProducts products={products.map(catalogProductSummary)} fallbackProducts={selected} mode={settings.recentMode} /> : null}
        {settings.bannerEnabled ? <section aria-labelledby="digital-creators-title" className="relative isolate overflow-hidden rounded-[1.5rem] bg-[#faeade]">
            <div className="grid md:min-h-[240px] md:grid-cols-[0.75fr_1.65fr] lg:min-h-[250px] lg:grid-cols-[0.85fr_2.15fr]">
                <div className="relative min-h-[180px] md:min-h-0"><Image src="/digital/creators-workspace.webp" alt="Illustrative creator workspace with a laptop, pencils, books and warm natural light" fill sizes="(max-width: 767px) 100vw, 440px" className="object-cover object-center" /><span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#faeade] via-transparent to-transparent md:bg-gradient-to-l" /></div>
                <div className="relative z-10 flex flex-col items-start justify-center px-6 pb-7 pt-2 sm:px-8 md:py-7 md:pl-2 lg:pr-[30%] xl:pr-[29%]">
                    <h2 id="digital-creators-title" className="max-w-[640px] font-display text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#29332f] sm:text-[2.3rem] lg:text-[2.5rem]">{settings.bannerTitle}</h2>
                    <p className="mt-3 max-w-[600px] text-sm leading-6 text-[#353b35]">{settings.bannerDescription}</p>
                    <Link href="/vendors?category=digital-products#vendor-shops" className="mt-5 inline-flex min-h-11 items-center justify-center gap-3 rounded-full bg-[#193946] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#284f5d] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#193946]">{settings.bannerButtonLabel}<ArrowRight aria-hidden="true" className="size-4 shrink-0" /></Link>
                </div>
            </div>
            <CreatorPrints />
        </section> : null}
    </div>;
}
