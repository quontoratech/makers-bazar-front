import { ArrowRight, ArrowUpRight, HeartHandshake, Leaf, Sparkles, Store } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { MakersHero } from '@/components/storefront/makers-hero';
import { MakerSlider } from '@/components/storefront/maker-slider';
import { ProductCard } from '@/components/storefront/product-card';
import { ProductCardQuickAdd } from '@/components/storefront/product-card-quick-add';
import { SiteFooter } from '@/components/storefront/site-footer';
import { SiteHeader } from '@/components/storefront/site-header';
import { catalogProductSummary, getMarketplaceCategoryTree, getMarketplaceProducts, getMarketplaceVendors } from '@/features/catalog/services/marketplace-products.service';
import { getMarketplaceArticles } from '@/features/content/services/marketplace-articles.service';
import type { CatalogProduct } from '@/features/vendor-catalog/types';
import { catalogDeals } from '@/features/catalog/services/catalog-deals';
import { CommunityReviewPreview } from '@/features/reviews/components/community-review-preview';
import { formatMoney } from '@/lib/format';

const asset = (name: string) => `/makers-assets/${name}`;
const feelings = [
    { label: 'Something Beautiful', image: 'tile-beautiful.jpg', href: '/shop?q=beautiful' },
    { label: 'Something Handmade', image: 'tile-handmade.jpg', href: '/shop?type=handmade' },
    { label: 'Something for My Home', image: 'tile-home.jpg', href: '/shop?q=home' },
    { label: 'Something for Someone I Love', image: 'tile-gift.jpg', href: '/shop?q=gift' },
    { label: 'Something for My Little One', image: 'workshop-paint.jpg', href: '/shop?q=kids' },
    { label: 'Something to Experience', image: 'workshop-pottery.jpg', href: '/shop?type=event#products' },
];
const bazarCategories = [
    { label: 'Handmade', image: 'tile-handmade.jpg', href: '/shop?type=handmade#products', className: 'lg:row-span-2' },
    { label: 'Fashion', image: 'prod-scarf.jpg', href: '/shop?category=clothing-and-shoes#products' },
    { label: 'Home', image: 'tile-home.jpg', href: '/shop?category=home-and-living#products' },
    { label: 'Gifts', image: 'tile-gift.jpg', href: '/shop?category=gifts-and-hampers#products' },
    { label: 'Organic', image: 'prod-soap.jpg', href: '/organic' },
    { label: 'Jewelry', image: 'prod-earrings.jpg', href: '/shop?category=jewelry-and-accessories#products' },
    { label: 'Food', image: 'food-bakery.jpg', href: '/food' },
    { label: 'Events', image: 'workshop-flowers.jpg', href: '/events', className: 'lg:col-start-4 lg:row-span-2 lg:row-start-1' },
];

function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
    return <div className={`mx-auto w-full max-w-[1350px] px-6 md:px-12 ${className}`}>{children}</div>;
}
function SectionHead({ eyebrow, title, copy, href, action, inverse = false, compact = false, compactText = false }: { eyebrow: string; title: string; copy?: string; href?: string; action?: string; inverse?: boolean; compact?: boolean; compactText?: boolean }) {
    return <div className={`flex flex-col gap-2.5 md:flex-row md:items-end md:justify-between ${compact ? 'mb-4' : 'mb-5 md:mb-7'}`}>
        <div className="max-w-3xl"><p className={inverse ? 'text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-gold' : 'eyebrow'}>{eyebrow}</p><h2 className={`mt-2 font-medium tracking-[-0.025em] ${compact ? 'text-[1.875rem] leading-[1.08] md:text-4xl lg:text-5xl' : 'text-[2.75rem] leading-[0.98] md:text-[3.75rem]'} ${inverse ? 'text-ivory' : 'text-primary'}`}>{title}</h2>{copy ? <p className={`mt-2.5 max-w-2xl ${compactText ? 'text-sm leading-5 md:text-base md:leading-6' : 'text-[1.05rem] md:text-[1.15rem]'} ${inverse ? 'text-ivory/70' : 'text-muted-foreground'}`}>{copy}</p> : null}</div>
        {href ? <Link href={href} className={`mb-1 shrink-0 text-sm font-semibold hover:underline ${compactText ? '' : 'md:text-base'} ${inverse ? 'text-ivory' : 'text-primary'}`}>{action ?? 'Explore all'} →</Link> : null}
    </div>;
}
function ProductGrid({ products, compactCards = false }: { products: CatalogProduct[]; compactCards?: boolean }) {
    return products.length ? <div className="grid grid-cols-2 gap-x-5 gap-y-5 md:grid-cols-3 lg:grid-cols-5">{products.map(product => <ProductCard key={product.id} product={catalogProductSummary(product)} showQuickAdd compactContent={compactCards} />)}</div>
        : <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground">No published listings available for this section yet.</div>;
}

function DealCard({ product, featured = false }: { product: CatalogProduct; featured?: boolean }) {
    const summary = catalogProductSummary(product);
    const saving = !featured && summary.compareAtPrice ? Math.max(0, summary.compareAtPrice - summary.price) : 0;
    const canQuickAdd = summary.defaultVariantId && ['PHYSICAL', 'PERISHABLE'].includes(summary.type) && (summary.availableStock ?? 0) > 0;
    const href = `/products/${summary.slug}`;

    return <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-3xl bg-card text-foreground">
        <Link href={href} className="relative block aspect-[4/3] max-h-72 shrink-0 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold">
            <Image src={summary.image} alt={summary.name} fill unoptimized={/^https?:\/\//i.test(summary.image)} className="object-cover transition-transform duration-700 group-hover:scale-105" sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw" />
            <span className={`absolute left-4 top-4 rounded-full px-4 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-ivory ${featured ? 'bg-primary' : 'bg-clay'}`}>{featured ? 'Featured pick' : `Save ${formatMoney(saving)}`}</span>
        </Link>
        <div className="flex flex-1 flex-col p-4 md:p-5">
            <p className="truncate text-[0.65rem] font-semibold uppercase tracking-[0.13em] text-clay">{summary.vendor}</p>
            <Link href={href} className="mt-1.5 line-clamp-2 font-display text-xl font-semibold leading-6 text-primary hover:underline focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">{summary.name}</Link>
            <div className="mt-auto grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 pt-3">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="text-base font-semibold text-primary">{formatMoney(summary.price)}</span>
                    {saving > 0 && summary.compareAtPrice ? <span className="text-xs text-muted-foreground line-through">{formatMoney(summary.compareAtPrice)}</span> : null}
                </div>
                <div className="shrink-0 [&_button]:min-h-9 [&_button]:focus-visible:outline-none [&_button]:focus-visible:ring-2 [&_button]:focus-visible:ring-primary [&_button]:focus-visible:ring-offset-2 [&_button]:focus-visible:ring-offset-card">
                    {canQuickAdd ? <ProductCardQuickAdd product={summary} variant="compact" /> : <Link href={href} aria-label={`View ${summary.name}`} className="grid size-9 place-items-center rounded-full border border-primary/20 text-primary transition-colors hover:bg-primary hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card"><ArrowUpRight className="size-4" /></Link>}
                </div>
            </div>
        </div>
    </article>;
}

function DealsShowcase({ products, recommendations }: { products: CatalogProduct[]; recommendations: CatalogProduct[] }) {
    const dealIds = new Set(products.map(product => product.id));
    const featuredProducts = recommendations.filter(product => {
        const summary = catalogProductSummary(product);
        const variant = product.variants[0];
        return !dealIds.has(product.id) && ['PHYSICAL', 'PERISHABLE'].includes(summary.type)
            && variant?.enabled && (summary.availableStock ?? 0) > 0
            && (!variant.availabilityEndsAt || new Date(variant.availabilityEndsAt).getTime() > Date.now());
    }).slice(0, Math.max(0, 4 - products.length));
    const visibleProducts = [...products.slice(0, 4), ...featuredProducts];
    const columns = visibleProducts.length === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : visibleProducts.length === 3 ? 'md:grid-cols-3' : visibleProducts.length === 2 ? 'sm:grid-cols-2' : '';

    return <div className={`grid grid-cols-1 gap-4 ${columns}`}>{visibleProducts.map(product => <DealCard key={product.id} product={product} featured={!dealIds.has(product.id)} />)}</div>;
}

function BundleOffer() {
    return <section className="pb-16 pt-2 md:pb-24"><Container><div className="gold-panel relative overflow-hidden rounded-[1.75rem] px-7 py-10 md:px-12"><div className="grid items-center gap-10 lg:grid-cols-[1fr_0.8fr]"><div className="relative z-10 max-w-xl"><p className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-primary">Bundle & save 15%</p><h2 className="mt-3 text-[2.7rem] font-semibold leading-[0.98] text-primary md:text-[3.6rem]">The Slow Morning Bundle</h2><p className="mt-4 max-w-lg text-sm leading-relaxed text-foreground/75">A hand-thrown mug, botanical soap and clay candle — three independent makers, one thoughtful box.</p><Link href="/shop?q=slow%20morning" className="mt-7 inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-ivory">Shop the bundle <ArrowRight className="h-4 w-4" /></Link></div><div className="flex items-end justify-center -space-x-8">{['tile-home.jpg', 'prod-soap.jpg', 'prod-candle.jpg'].map((image, index) => <img key={image} src={asset(image)} alt="Product in the Slow Morning bundle" className={`h-44 w-36 rounded-2xl border-4 border-ivory object-cover shadow-lift md:h-56 md:w-44 ${index === 1 ? '-translate-y-5' : ''}`} />)}</div></div></div></Container></section>;
}

function LocalFoodAndCommunity() {
    return <>
        <section className="bg-sand/55 py-[30px] md:py-[50px]"><Container><div className="grid gap-x-14 gap-y-7 lg:grid-cols-2 lg:items-center"><div className="relative pb-5"><img src={asset('food-bakery.jpg')} alt="Artisan bread and pastries" className="h-[420px] w-[85%] rounded-2xl object-cover shadow-soft" /><img src={asset('food-hamper.jpg')} alt="Curated local food hamper" className="absolute bottom-0 right-0 h-[240px] w-[55%] rounded-2xl object-cover shadow-lift" /></div><div><h2 className="text-[2.7rem] leading-[1.03] text-primary md:text-[3.3rem]">Made locally.<br />Delivered to you.</h2><p className="mt-2.5 max-w-md text-muted-foreground">Home bakers, small-batch chefs and neighbourhood roasters — the flavours of the city, beautifully packed.</p><div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">{[ ['Fresh Bakes', '/shop?category=food-and-beverages%2Fbakery#products'], ['Pantry', '/shop?category=food-and-beverages%2Fpickles-and-preserves#products'], ['Sweet Treats', '/shop?category=food-and-beverages%2Fbakery%2Fdesserts#products'], ['Organic', '/shop?category=food-and-beverages%2Forganic-food#products'], ['Homemade', '/shop?category=food-and-beverages%2Fhomemade-food#products'], ['Personalized Gifts', '/shop?category=gifts-and-hampers%2Fpersonalized-gifts#products'] ].map(([item, href]) => <Link key={item} href={href ?? '/food'} className="rounded-xl bg-card px-4 py-4 text-sm text-foreground/80 shadow-soft">{item}</Link>)}</div><Link href="/food" className="gold-button mt-4.5 inline-flex rounded-full px-7 py-3.5 text-sm font-semibold">Explore More →</Link></div></div></Container></section>
        <CommunityReviewPreview />
    </>;
}

function JourneyPanel() {
    return <div className="mt-2.5 grid overflow-hidden rounded-[1.75rem] bg-sand/70 lg:grid-cols-2"><div className="grid grid-cols-2 gap-2 p-2"><img src={asset('maker-2.jpg')} alt="A local textile maker at work" className="h-[340px] w-full rounded-2xl object-cover" /><div className="grid gap-2"><img src={asset('prod-scarf.jpg')} alt="Finished handmade scarf" className="h-[166px] w-full rounded-2xl object-cover" /><img src={asset('tile-handmade.jpg')} alt="Traditional making process" className="h-[166px] w-full rounded-2xl object-cover" /></div></div><div className="flex flex-col justify-center px-8 py-5 md:px-12"><p className="eyebrow">Our Journey</p><h3 className="mt-1.5 text-[2.5rem] leading-[1.02] text-primary md:text-[3rem]">From a shared table to a nationwide bazar.</h3><p className="mt-2.5 max-w-xl text-sm leading-7 text-muted-foreground">The Makers Bazar began with a simple belief: remarkable local work should be easier to discover. We bring products, food, workshops and stories together so makers can grow — and shoppers can buy with meaning.</p><a href="#makers" className="mt-3.5 inline-flex items-center gap-2 text-sm font-semibold text-primary">Meet our community <ArrowRight className="h-4 w-4" /></a></div></div>;
}

function ExperienceShowcase({ products }: { products: CatalogProduct[] }) {
    return <section id="workshops" className="bg-sand/50 pt-7 pb-8 md:pt-[30px] md:pb-10"><Container><SectionHead eyebrow="Events & Workshops" title="Don't Just Shop. Experience." href="/events" action="All events & workshops" compact />
        {products.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{products.slice(0, 3).map(product => <ProductCard key={product.id} product={catalogProductSummary(product)} mediaClassName="h-[clamp(13.25rem,calc(100svh-28.75rem),370px)]" />)}</div> : <p className="rounded-2xl bg-card p-6 text-sm text-muted-foreground">New events and workshops will appear here when available.</p>}
    </Container></section>;
}

export default async function HomePage() {
    const [catalog, vendors, articles, categories] = await Promise.all([
        getMarketplaceProducts({ sort: 'POPULARITY' }),
        getMarketplaceVendors(),
        getMarketplaceArticles(),
        getMarketplaceCategoryTree(),
    ]);
    const approved = catalog.filter(product => product.enabled && product.status === 'PUBLISHED');
    const deals = catalogDeals(approved);
    const giftMatches = approved.filter(product => /gift/i.test(`${product.categoryName} ${product.name} ${product.metadata?.tags?.join(' ') ?? ''}`));
    const gifts = [...giftMatches, ...approved.filter(product => !giftMatches.some(gift => gift.id === product.id))].slice(0, 5);
    const featuredVendors = vendors.filter(vendor => approved.some(product => product.vendorProfileId === vendor.id));

    return <div className="makers-theme min-h-screen">
        <SiteHeader categories={categories} />
        <main>
            <MakersHero vendorCount={vendors.length} featuredVendorSlug={featuredVendors[0]?.slug} />

            {approved.length ? <section id="products" className="pt-7 pb-[10px] md:pt-10"><Container><SectionHead eyebrow="Community favourites" title="Shop Our Most Loved Products" copy="The handmade finds customers keep coming back for." href="/shop" action="Shop all" compact compactText /><ProductGrid products={approved.slice(0, 5)} compactCards /></Container></section> : null}

            <section id="discover" className="py-9 md:py-13"><Container>
                <SectionHead eyebrow="Discover your way" title="What are you looking for today?" copy="Start with a feeling, not a category. The Bazar will take you somewhere unexpected." href="/shop" action="Browse everything" compact compactText />
                <div className="grid grid-cols-2 gap-4 lg:h-[520px] lg:grid-cols-12 lg:grid-rows-2 lg:gap-5">
                    {[0, 1, 2, 4, 5, 3].map((index, position) => {
                        const feeling = feelings[index]!;
                        const large = position === 0 || position === 5;
                        return <Link key={feeling.label} href={feeling.href} className={`group relative min-h-[240px] overflow-hidden rounded-2xl ${position === 0 ? 'lg:col-span-3 lg:row-span-2' : position === 5 ? 'lg:col-span-3 lg:row-span-2 lg:row-start-1 lg:col-start-10' : 'lg:col-span-3'}`}>
                            <img src={asset(feeling.image)} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                            <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/85 via-forest-deep/10 to-transparent" />
                            <div className={`absolute inset-x-0 bottom-0 text-ivory ${large ? 'p-6' : 'p-5'}`}><p className={`font-display leading-tight ${large ? 'text-[1.8rem]' : 'text-[1.45rem]'}`}>{feeling.label}</p><span className="mt-2 inline-flex items-center gap-2 text-[0.68rem] font-semibold tracking-[0.18em] uppercase text-ivory/75">Explore <ArrowUpRight className="h-3.5 w-3.5" /></span></div>
                        </Link>;
                    })}
                </div>
            </Container></section>



            {deals.length ? <section id="deals" aria-labelledby="home-deals-title" className="bg-primary py-[30px] text-ivory md:py-[50px]"><Container>
                <div className="mb-4 flex flex-col gap-3 md:mb-5 md:flex-row md:items-end md:justify-between md:gap-6">
                    <div><p className="text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-gold">Current savings</p><h2 id="home-deals-title" className="mt-2 font-display text-[1.875rem] leading-[1.08] tracking-[-0.025em] text-ivory md:text-4xl lg:text-5xl">Today’s Big Deals</h2></div>
                    <Link href="/deals" className="inline-flex min-h-11 w-fit shrink-0 items-center gap-2 rounded-full text-sm font-semibold text-gold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4 focus-visible:ring-offset-primary">See every deal <ArrowRight className="size-4" /></Link>
                </div>
                <DealsShowcase products={deals} recommendations={approved} />
            </Container></section> : null}

            <section className="bg-sand/55 pt-[17px] pb-8 md:pt-[29px] md:pb-11"><Container>
                <SectionHead eyebrow="Explore" title="Explore the Bazar" href="/shop" action="View all categories" compact compactText />
                <div className="grid grid-cols-2 gap-4 lg:h-[500px] lg:grid-cols-5 lg:grid-rows-2 lg:gap-5">
                    {bazarCategories.map(category => <Link key={category.label} href={category.href} className={`group relative min-h-[190px] overflow-hidden rounded-2xl ${category.className ?? ''}`}>
                        <img src={asset(category.image)} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                        <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/50 via-transparent to-transparent" />
                        <span className="absolute bottom-5 left-5 rounded-xl bg-background/95 px-5 py-3 text-sm font-semibold text-primary shadow-soft">{category.label}</span>
                    </Link>)}
                </div>
            </Container></section>


            {gifts.length ? <section className="py-10 md:py-15"><Container><SectionHead eyebrow="Give something meaningful" title="Special Gifts for Your Loved Ones" copy="Small-batch, personal and made to be remembered." href="/shop?q=gift" action="Explore gifts" compact compactText /><ProductGrid products={gifts} /></Container></section> : null}
            {/* The Slow Morning Bundle is intentionally hidden. */}

            {featuredVendors.length ? <section id="makers" className="bg-canvas pt-[18px] pb-8 md:pt-5 md:pb-10"><Container><MakerSlider vendors={featuredVendors} /></Container></section> : null}

            <ExperienceShowcase products={approved.filter(product => ['EVENT', 'TICKET', 'WORKSHOP', 'EXPERIENCE'].includes(product.productType))} />
            <LocalFoodAndCommunity />

            <section className="py-[26px] md:py-[42px]"><Container>
                <div className="mb-[22px] text-center"><p className="eyebrow">Our purpose</p><h2 className="mt-1.5 text-[1.875rem] leading-[1.08] tracking-[-0.025em] text-primary md:text-4xl lg:text-5xl">What is The Makers Bazar?</h2><p className="mt-2 text-sm leading-5 text-muted-foreground md:text-base md:leading-6">A marketplace for original things and the people who make them.</p></div>
                <div className="grid gap-5 md:grid-cols-3">{[
                    { icon: HeartHandshake, title: 'Human by design', copy: 'Browse independent shops and the stories their owners choose to share.' },
                    { icon: Sparkles, title: 'Made to discover', copy: 'Products, services, workshops and events come together in one place.' },
                    { icon: Leaf, title: 'Local at heart', copy: 'Find approved makers and businesses serving your selected location.' },
                ].map(({ icon: Icon, title, copy }, index) => <article key={title} className={`rounded-[1.5rem] px-7 py-3.5 ${index === 1 ? 'gold-panel' : 'bg-primary text-ivory'}`}><span className={`grid h-12 w-12 place-items-center rounded-full ${index === 1 ? 'bg-primary text-ivory' : 'bg-ivory/12 text-gold'}`}><Icon className="h-5 w-5" /></span><h3 className={`mt-3.5 text-xl leading-6 md:text-[1.375rem] ${index === 1 ? 'text-primary' : 'text-ivory'}`}>{title}</h3><p className={`mt-1.5 text-sm leading-relaxed ${index === 1 ? 'text-foreground/70' : 'text-ivory/70'}`}>{copy}</p></article>)}</div>
                <JourneyPanel />
            </Container></section>

            {false && <section className="py-6"><Container><div className="relative overflow-hidden rounded-[1.75rem] bg-primary px-8 py-12 text-ivory md:px-14"><img src={asset('maker-1.jpg')} alt="" className="absolute right-0 top-0 hidden h-full w-[38%] object-cover opacity-45 lg:block" /><div className="absolute inset-0 bg-gradient-to-r from-primary via-primary to-primary/25" /><div className="relative max-w-2xl"><span className="grid h-12 w-12 place-items-center rounded-full bg-gold text-foreground"><Store className="h-5 w-5" /></span><p className="mt-5 text-[0.68rem] font-bold uppercase tracking-[0.2em] text-gold">Sell on The Makers Bazar</p><h2 className="mt-3 text-[2.7rem] leading-[0.98] text-ivory md:text-[3.7rem]">Turn your craft into your next chapter.</h2><p className="mt-4 max-w-xl text-sm leading-relaxed text-ivory/70">Create a shop, tell your story and reach customers looking for original local work.</p><Link href="/apply/vendor" className="gold-button mt-7 inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold">Sign up as a vendor <ArrowRight className="h-4 w-4" /></Link></div></div></Container></section>}

            <section className="py-9 md:py-13"><Container><SectionHead eyebrow="Reading" title="The Makers Journal" href="/stories" action="All stories" />{articles.length ? <div className="grid gap-x-5 gap-y-2.5 md:grid-cols-3">{articles.slice(0, 3).map(article => <Link key={article.id} href={`/stories/${article.slug}`} className="group rounded-2xl bg-card px-7 py-3.5 shadow-soft"><p className="eyebrow">{article.tags?.[0] ?? 'Story'}</p><h3 className="mt-1.5 text-[1.8rem] leading-tight text-primary group-hover:text-clay">{article.title}</h3><p className="mt-2 line-clamp-3 text-sm leading-7 text-muted-foreground">{article.excerpt}</p><span className="mt-2.5 inline-flex items-center gap-2 text-sm font-semibold text-primary">Read story <ArrowRight className="h-4 w-4" /></span></Link>)}</div> : <div className="grid gap-x-6 gap-y-3 lg:grid-cols-[1.25fr_1fr]"><article><img src={asset('journal-1.jpg')} alt="Hands wrapping a handmade ceramic mug" className="h-[390px] w-full rounded-2xl object-cover" /><p className="eyebrow mt-2.5">Meet the Maker</p><h3 className="mt-1 max-w-xl text-[2.25rem] leading-tight text-primary">The quiet economics of making things slowly</h3><p className="mt-1.5 text-sm text-muted-foreground">What it takes to run a one-person studio in Pakistan — in time, clay and patience.</p></article><div className="grid content-start gap-x-5 gap-y-2.5">{([['journal-2.jpg', 'How It’s Made', 'How a ceramic mug is really made'], ['journal-3.jpg', 'Gift Guides', 'Seven gifts that mean something']] as const).map(([image, topic, title]) => <article key={title} className="grid grid-cols-[130px_1fr] gap-x-5 gap-y-2.5 rounded-2xl bg-card p-3 shadow-soft"><img src={asset(image)} alt={title} className="h-[125px] w-full rounded-xl object-cover" /><div className="self-center"><p className="eyebrow">{topic}</p><h3 className="mt-1 text-[1.35rem] leading-snug text-primary">{title}</h3><p className="mt-1 text-xs text-muted-foreground">5 min read</p></div></article>)}</div></div>}</Container></section>

            <section className="gold-panel py-6 md:py-8"><Container><div className="grid items-center gap-x-6 gap-y-3 lg:grid-cols-[1fr_1fr]"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">A little inspiration in your inbox</p><h2 className="mt-1 text-3xl leading-tight text-primary md:text-4xl">Sign up to the Makers Bazar circle</h2><p className="mt-1 max-w-lg text-sm text-foreground/75">Discover new makers, thoughtful gifts, events and workshops.</p></div><form action="/signup" className="flex min-w-0 flex-col gap-2 rounded-2xl bg-ivory/75 p-2 sm:flex-row"><label htmlFor="newsletter-email" className="sr-only">Email address</label><input id="newsletter-email" name="email" type="email" required placeholder="Your email address" className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm outline-none" /><button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-ivory">Sign up <ArrowRight className="size-4" /></button></form></div></Container></section>

            {/* FAQs are available on the dedicated /faq page. */}

        </main>
        <SiteFooter />
    </div>;
}
