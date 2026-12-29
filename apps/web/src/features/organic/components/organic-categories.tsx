import { ArrowRight, FlaskConical, Leaf, Sprout, Truck } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { StorefrontCategoryCard } from '@/features/storefront-categories/types';

const highlights = [
    { icon: Sprout, label: 'Homegrown &\nIndependent Brands' },
    { icon: Leaf, label: 'Naturally\nSourced' },
    { icon: FlaskConical, label: 'Cleaner,\nHealthier Choices' },
    { icon: Truck, label: 'Local Delivery\nin Your Area' },
];

export function OrganicCategories({ categories }: { categories: StorefrontCategoryCard[] }) {
    if (!categories.length) return null;
    return <section aria-labelledby="organic-categories-title" className="bg-[#fcf9f4] py-8 md:py-10">
        <div className="mx-auto w-full max-w-[1350px] px-6 md:px-12">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h2 id="organic-categories-title" className="font-display text-[2rem] font-semibold leading-tight tracking-[-0.025em] text-[#362d1d] md:text-[2.5rem]">Shop by Category</h2>
                <Link href="/categories" className="inline-flex items-center gap-2 text-sm font-semibold text-[#735233] transition hover:text-primary hover:underline">View all categories <ArrowRight aria-hidden="true" className="size-4" /></Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8" aria-label="Organic shopping categories">
                {categories.map(category => <Link key={category.categoryId} href={`/shop?category=${encodeURIComponent(category.code)}#products`} className="group flex min-w-0 flex-col overflow-hidden rounded-2xl bg-[#f1eee7] transition hover:-translate-y-1 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#657637]">
                    <div className="relative aspect-[1.35] overflow-hidden">
                        {category.imageUrl ? <Image src={category.imageUrl} alt="" fill unoptimized={/^https?:\/\//.test(category.imageUrl)} sizes="(max-width: 640px) 45vw, (max-width: 1024px) 22vw, 12vw" className="object-cover transition duration-300 group-hover:scale-105" /> : <div className="grid size-full place-items-center bg-[#e7e9da]"><Leaf aria-hidden="true" className="size-12 stroke-[1.25] text-[#77864c]" /></div>}
                    </div>
                    <span className="flex min-h-14 flex-1 items-center justify-center px-2 py-2.5 text-center text-sm font-semibold leading-5 text-[#39382a]">{category.name}</span>
                </Link>)}
            </div>
            <div className="mt-6 grid grid-cols-1 gap-y-4 rounded-2xl bg-[#ebecde] px-5 py-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:px-6" aria-label="Organic edit highlights">
                {highlights.map(({ icon: Icon, label }, index) => <div key={label} className={`flex items-center gap-3 text-[#42482d] lg:justify-center lg:px-5 ${index ? 'lg:border-l lg:border-[#ced2b5]' : ''}`}>
                    <Icon aria-hidden="true" className="size-8 shrink-0 stroke-[1.6] text-[#7b8a43]" />
                    <span className="whitespace-pre-line text-sm font-medium leading-5">{label}</span>
                </div>)}
            </div>
        </div>
    </section>;
}
