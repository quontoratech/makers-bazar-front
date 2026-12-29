import { CatalogSearchInput } from '@/features/search/catalog-search-input';
import { DigitalBottomSections } from '@/features/digital/components/digital-bottom-sections';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, BookOpen, BriefcaseBusiness, CalendarDays, Download, FileImage, FileSpreadsheet, FileText, ImageIcon, LayoutGrid, NotebookPen, Palette, PenTool, PlayCircle, Printer, Search } from 'lucide-react';

import { StorefrontShell } from '@/components/storefront/storefront-shell';
import { TrendingDigitalProducts } from '@/features/digital/components/trending-digital-products';
import { getMarketplaceCategoryTree } from '@/features/catalog/services/marketplace-products.service';

export const metadata: Metadata = {
    title: 'Digital Products',
    description: 'Discover planners, templates, design assets, business tools, e-books and more from Pakistan’s creative community.',
};

// These are presentation labels; the destinations are resolved from the live category tree.
const categorySlots = [
    { key: 'digital-planners', label: 'Planners &\nOrganizers', icon: CalendarDays },
    { key: 'business-templates', label: 'Business\nTemplates', icon: BriefcaseBusiness },
    { key: 'social-media-templates', label: 'Social Media\nTemplates', icon: ImageIcon },
    { key: 'templates', label: 'Design\nAssets', icon: PenTool },
    { key: 'e-books', label: 'E-books &\nGuides', icon: BookOpen },
    { key: 'courses', label: 'Courses &\nWorkshops', icon: PlayCircle },
    { key: 'printable-art', label: 'Printables', icon: Printer },
];

const formats = [
    { name: 'PDF', icon: FileText },
    { name: 'Canva', icon: Palette },
    { name: 'Notion', icon: NotebookPen },
    { name: 'Excel', icon: FileSpreadsheet },
    { name: 'PSD', icon: FileImage },
];

function digitalCatalogHref(category?: string, term?: string) {
    const query = new URLSearchParams({ type: 'digital' });
    if (category) query.set('category', category);
    if (term) query.set('q', term);
    return `/shop?${query.toString()}#products`;
}

export default async function DigitalPage() {
    const tree = await getMarketplaceCategoryTree();
    const digitalRoot = tree.find(category => category.code === 'digital-products');
    const children = digitalRoot?.children ?? [];
    const categories = categorySlots.flatMap(slot => {
        const category = children.find(child => child.code === `${digitalRoot?.code}/${slot.key}`);
        return category ? [{ ...slot, category }] : [];
    });

    return <StorefrontShell>
        <div className="bg-[#fcf5ee] pb-3 md:pb-5">
            <section aria-labelledby="digital-hero-title" className="mx-auto w-full max-w-[1440px] px-3 pt-3 md:px-6 md:pt-5">
                <div className="relative isolate overflow-hidden rounded-[1.25rem] bg-[#17333f] text-[#fff8ee]">
                    <div className="grid md:min-h-[400px] md:grid-cols-[1.06fr_1fr] xl:min-h-[430px]">
                        <div className="relative z-10 px-6 pb-7 pt-8 sm:px-8 sm:py-9 lg:pl-12 lg:pr-1 lg:py-11">
                            <p className="flex items-center gap-4 text-[0.625rem] font-semibold uppercase tracking-[0.32em] text-[#f6f1e9]/85 lg:text-[0.6875rem]">Digital products <span aria-hidden="true" className="h-px w-16 bg-[#d7dfdd]/50" /></p>
                            <h1 id="digital-hero-title" className="mt-4 max-w-[640px] font-display text-[2.65rem] font-semibold leading-[1.02] tracking-[-0.018em] text-[#fff8ee] sm:text-5xl md:text-[2.1rem] lg:text-[2.65rem] xl:text-[3.5rem]">Tools, templates and ideas<br className="hidden xl:block" /> to download <span className="relative inline-block">instantly.<svg aria-hidden="true" viewBox="0 0 200 12" preserveAspectRatio="none" fill="none" className="absolute -bottom-1 left-0 h-2 w-full text-[#ee8c75]"><path d="M4 8C48 1 116 1 196 6" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></svg></span></h1>
                            <p className="mt-5 max-w-[470px] text-sm leading-6 text-[#e7eeee]/90 lg:text-base">Planners, design assets, business tools, e-books and more from Pakistan’s creative community.</p>

                            <form role="search" aria-label="Search digital products" action="/shop" className="mt-5 flex min-h-12 w-full max-w-[600px] items-center rounded-full border border-[#d9dcd9] bg-[#fffdf8] p-1.5 pl-4 shadow-[0_3px_14px_rgba(0,0,0,0.1)] focus-within:ring-2 focus-within:ring-[#ee8c75]">
                                <Search aria-hidden="true" className="size-4 shrink-0 text-[#35464c]" />
                                <label htmlFor="digital-products-search" className="sr-only">Search digital products, templates or planners</label>
                                <CatalogSearchInput id="digital-products-search" name="q" placeholder="Search digital products, templates, planners..." className="min-w-0 flex-1 bg-transparent px-3 py-1.5 text-xs text-[#263d46] outline-none placeholder:text-[#586066] sm:text-sm" />
                                <input type="hidden" name="type" value="digital" />
                                <button type="submit" aria-label="Search digital products" className="grid size-9 shrink-0 place-items-center rounded-full bg-[#ee8c75] text-white transition-colors hover:bg-[#d66e5c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ee8c75]"><ArrowRight aria-hidden="true" className="size-5" /></button>
                            </form>

                            <div className="mt-4 flex flex-wrap items-center gap-2" aria-label="Popular digital formats"><span className="mr-0.5 text-[0.6875rem] text-[#eef2ed]/90">Popular formats:</span>{formats.map(({ name, icon: Icon }) => <Link key={name} href={digitalCatalogHref(undefined, name)} aria-label={`Browse ${name} digital products`} className="inline-flex items-center gap-1 rounded-full border border-[#e8efeb]/60 px-2.5 py-1.5 text-[0.625rem] font-medium text-[#f5f4eb] transition-colors hover:border-[#f5b4a3] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5b4a3]"><Icon aria-hidden="true" className="size-3" />{name}</Link>)}</div>
                        </div>

                        <div className="relative aspect-[1.65] w-full md:aspect-auto md:min-h-full">
                            <Image src="/digital/digital-hero.webp" alt="Illustrative weekly planner and content planner templates displayed on a laptop and tablet beside a coffee mug" fill priority sizes="(max-width: 767px) 100vw, (max-width: 1439px) 52vw, 720px" className="object-cover object-center md:object-contain xl:object-cover" />
                            <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#17333f] via-transparent to-transparent md:bg-gradient-to-r" />
                            <div className="absolute right-5 top-3 flex size-[86px] rotate-[8deg] flex-col items-center justify-center gap-1 bg-[#ef8a72] text-center text-[#263d46] shadow-sm sm:right-7 sm:top-5 lg:size-[100px]" style={{ clipPath: 'polygon(50% 0%,60% 4%,70% 3%,78% 10%,87% 13%,91% 23%,97% 30%,96% 40%,100% 50%,96% 60%,97% 70%,90% 78%,87% 87%,77% 91%,70% 97%,60% 96%,50% 100%,40% 96%,30% 97%,22% 90%,13% 87%,9% 77%,3% 70%,4% 60%,0% 50%,4% 40%,3% 30%,10% 22%,13% 13%,23% 9%,30% 3%,40% 4%)' }}><Download aria-hidden="true" className="size-4" /><span className="text-[0.6875rem] font-bold leading-tight lg:text-xs">Instant<br />Download</span></div>
                        </div>
                    </div>
                </div>
            </section>

            <section aria-labelledby="digital-categories-title" className="mx-auto w-full max-w-[1440px] px-4 py-4 md:px-6 md:py-5">
                <h2 id="digital-categories-title" className="sr-only">Explore digital product categories</h2>
                <nav aria-label="Digital product categories" className="grid grid-cols-4 gap-y-2 md:grid-cols-8">
                    <Link href={digitalCatalogHref()} className="mx-1 flex min-h-[100px] flex-col items-center justify-center gap-2 rounded-2xl bg-[#f8ded5] px-2 py-3 text-center text-[#263d46] transition-colors hover:bg-[#f4cfc3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b96854]"><LayoutGrid aria-hidden="true" className="size-6 stroke-[1.6]" /><span className="whitespace-pre-line text-[0.6875rem] font-semibold leading-4 sm:text-xs">All Digital{'\n'}Products</span></Link>
                    {categories.map(({ label, icon: Icon, category }) => <Link key={category.id} href={digitalCatalogHref(category.code)} title={category.name} className="group relative mx-1 flex min-h-[100px] min-w-0 flex-col items-center justify-center gap-2 rounded-2xl px-2 py-3 text-center text-[#263d46] transition-colors before:absolute before:-left-1 before:top-5 before:h-14 before:border-l before:border-[#e6c5b5] hover:bg-[#f8e5dc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b96854]"><Icon aria-hidden="true" className="size-6 stroke-[1.6] transition-transform group-hover:scale-105" /><span className="whitespace-pre-line text-[0.6875rem] font-semibold leading-4 sm:text-xs">{label}</span></Link>)}
                </nav>
            </section>
            <TrendingDigitalProducts />
            <DigitalBottomSections />
        </div>
    </StorefrontShell>;
}
