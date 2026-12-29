import { ArrowRight, Heart, Sprout } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

const discoveries = [
    { title: 'Meals\nfor Every Day', category: 'food-and-beverages/homemade-food', image: '/food/discover/meals.webp', alt: 'A bowl of chicken biryani' },
    { title: 'Stock Your\nFreezer', category: 'food-and-beverages/frozen-food', image: '/food/discover/freezer.webp', alt: 'Ready-to-cook rolls' },
    { title: 'Homemade\nPantry', category: 'food-and-beverages/pickles-and-preserves', image: '/food/discover/pantry.webp', alt: 'Homemade strawberry preserves' },
    { title: 'Food\nGifting', category: 'food-and-beverages/food-gift-baskets', image: '/food/discover/gifting.webp', alt: 'A food gift box tied with a red ribbon' },
] as const;

export function FoodDiscoverySections() {
    return <div className="bg-[#fffaf5] pb-9 sm:pb-12">
        <section aria-labelledby="food-makers-title" className="mx-auto w-full max-w-[1350px] px-6 pb-5 pt-2 md:px-12">
            <div className="relative isolate grid overflow-hidden rounded-[1.8rem] bg-[#f9ebdd] lg:min-h-[240px] lg:grid-cols-[36%_30%_34%]">
                <div className="relative h-56 sm:h-64 lg:h-full lg:min-h-[240px]">
                    <Image src="/food/food-maker.webp" alt="A home baker decorating a strawberry cake in a warm kitchen" fill sizes="(max-width: 1024px) 100vw, 36vw" className="object-cover object-[center_30%]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#f9ebdd] via-transparent to-transparent lg:bg-gradient-to-l" />
                </div>
                <div className="relative z-10 px-6 pb-6 pt-1 sm:px-8 lg:flex lg:flex-col lg:justify-center lg:px-6 lg:py-7">
                    <p className="text-[0.6875rem] font-medium uppercase tracking-[0.22em] text-[#68422e]">Meet our food makers</p>
                    <h2 id="food-makers-title" className="mt-4 font-display text-[2.5rem] font-semibold leading-[1.02] tracking-[-0.025em] text-[#482b1c] xl:text-[3rem]">Small kitchens.<br />Big love. <Heart aria-hidden="true" className="ml-1 inline-block size-11 -rotate-12 stroke-[1.5] text-[#d58a51]" /></h2>
                </div>
                <div className="relative z-10 flex flex-col justify-center px-6 pb-7 sm:px-8 lg:my-12 lg:border-l lg:border-[#d9b89b] lg:py-0">
                    <p className="max-w-[320px] text-sm leading-6 text-[#4e3c31] sm:text-base">Get to know the home bakers, home chefs and food creators behind your favourite homemade food.</p>
                    <Link href="/vendors?category=food-and-beverages#vendor-shops" className="mt-4 inline-flex w-fit items-center justify-center gap-3 rounded-full bg-[#4a281b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#693b26] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4a281b]">Meet the Food Makers <ArrowRight aria-hidden="true" className="size-4" /></Link>
                </div>
                <Sprout aria-hidden="true" className="pointer-events-none absolute -bottom-8 -right-7 -z-10 size-40 -rotate-12 stroke-[1] text-[#869850]/45" />
            </div>
        </section>

        <section aria-labelledby="food-discover-title" className="mx-auto w-full max-w-[1350px] px-6 pt-5 md:px-12">
            <h2 id="food-discover-title" className="mb-5 font-display text-[2.75rem] font-semibold leading-[0.98] tracking-[-0.025em] text-[#4a281b] md:text-[3.75rem]">More to Discover</h2>
            <div className="grid grid-cols-1 gap-4 min-[460px]:grid-cols-2 lg:grid-cols-4">
                {discoveries.map(item => <Link key={item.category} href={`/shop?type=perishable&category=${encodeURIComponent(item.category)}#products`} aria-label={item.title.replace('\n', ' ')} className="group relative flex min-h-[160px] items-center overflow-hidden rounded-[1.4rem] bg-[#faebdb] transition hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(91,48,27,0.1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8c4a2d] sm:min-h-[170px]">
                    <div className="absolute inset-y-0 left-0 w-[62%]"><Image src={item.image} alt={item.alt} fill sizes="(max-width: 460px) 55vw, (max-width: 1024px) 28vw, 15vw" className="object-cover transition duration-500 group-hover:scale-[1.03]" /></div>
                    <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_38%,#faebdb_62%)]" />
                    <div className="relative ml-auto flex w-[48%] flex-col items-start gap-3 py-5 pl-1 pr-3">
                        <span className="whitespace-pre-line font-display text-[1.4rem] font-semibold leading-[1.1] text-[#3f2d21] xl:text-[1.5rem]">{item.title}</span>
                        <span className="grid size-8 place-items-center rounded-full bg-[#fffaf5]/95 text-[#6b432c] transition group-hover:translate-x-1"><ArrowRight aria-hidden="true" className="size-5" /></span>
                    </div>
                </Link>)}
            </div>
        </section>
    </div>;
}
