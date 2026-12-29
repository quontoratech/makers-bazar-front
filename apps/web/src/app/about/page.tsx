import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, Eye, Heart, Leaf, MessageCircle, Play, Sparkles, Store, Target, Users, Video } from 'lucide-react';

import { StorefrontShell } from '@/components/storefront/storefront-shell';
import { SectionLink } from '@/components/storefront/section-link';
import { TestimonialCard } from '@/features/reviews/components/testimonial-card';
import type { MarketplaceReviewList } from '@/features/reviews/types';
import { publicShopRequest } from '@/lib/api/public-shop-request';
import { resolveCatalogAssetUrl } from '@/lib/catalog-asset-url';

export const metadata: Metadata = {
    title: 'About Us',
    description: 'Meet The Makers Bazar: a marketplace for independent Pakistani makers, thoughtful products, creative services and local experiences. Discover our story, mission and community.',
};

type AboutListing = {
    id: string;
    name: string;
    slug: string;
    productType: string;
    categoryId?: string;
    metadata?: { stylingVideoUrl?: string };
    featuredAsset?: { preview: string };
};
type AboutCommunity = {
    marketplacePublicVendors: { totalItems: number };
    marketplaceCatalogProducts: { items: AboutListing[] };
    website: MarketplaceReviewList;
    events: MarketplaceReviewList;
};

// Public, location-independent data only. Do not use private order or revenue analytics here.
const aboutCommunityQuery = `
    query AboutMarketplaceCommunity {
        marketplacePublicVendors(options: { take: 1 }) { totalItems }
        marketplaceCatalogProducts {
            items { id name slug productType categoryId metadata featuredAsset { preview } }
        }
        website: marketplaceReviews(options: { take: 3 }, filter: { targetType: "WEBSITE" }) {
            totalItems
            items { id createdAt customerName targetType rating title body productName status }
        }
        events: marketplaceReviews(options: { take: 3 }, filter: { targetType: "EVENT" }) {
            totalItems
            items { id createdAt customerName targetType rating title body productName status }
        }
    }
`;

async function getAboutCommunity() {
    try {
        return await publicShopRequest<AboutCommunity>(aboutCommunityQuery);
    } catch {
        return null;
    }
}

function publicVideoUrl(value?: string) {
    if (!value) return null;
    const url = value.trim();
    if (url.startsWith('/') && !url.startsWith('//')) return /\.(mp4|webm|ogv)(?:[?#]|$)/i.test(url) ? url : null;
    try {
        const parsed = new URL(url);
        if (!['https:', 'http:'].includes(parsed.protocol) || parsed.username || parsed.password) return null;
        if (/\.(mp4|webm|ogv)$/i.test(parsed.pathname)) return parsed.href;
        const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
        const youtube = (host === 'youtu.be' && /^\/[\w-]{11}$/.test(parsed.pathname))
            || (host === 'youtube.com' && ((parsed.pathname === '/watch' && /^[\w-]{11}$/.test(parsed.searchParams.get('v') ?? '')) || /^\/(embed|shorts)\/[\w-]{11}$/.test(parsed.pathname)));
        const vimeo = host === 'vimeo.com' && /^\/\d+\/?$/.test(parsed.pathname);
        return youtube || vimeo ? parsed.href : null;
    } catch {
        return null;
    }
}

const values = [
    { icon: Heart, title: 'People before products', body: 'A shop is more than a collection of listings. It is someone’s skill, time and ambition, ready to be discovered.' },
    { icon: Leaf, title: 'Rooted in local creativity', body: 'We make space for the crafts, flavours and ideas that give our communities their character.' },
    { icon: Users, title: 'Connection through discovery', body: 'From a thoughtful gift to a shared workshop, we help people find a reason to connect.' },
];

const milestones = [
    { number: '01', title: 'A home for independent shops', body: 'Dedicated vendor storefronts bring a maker’s story and published work into one place.', href: '/vendors', action: 'Meet our makers' },
    { number: '02', title: 'More ways to discover local', body: 'Products, homemade food, organic finds and creative services share one marketplace.', href: '/shop', action: 'Explore the Bazar' },
    { number: '03', title: 'A place to come together', body: 'Event and workshop listings give our community a place to discover experiences and register.', href: '/events', action: 'Discover experiences' },
];

const categories = [
    { label: 'Products & digital finds', types: ['PHYSICAL', 'DIGITAL'] },
    { label: 'Food & homemade favourites', types: ['PERISHABLE'] },
    { label: 'Creative services', types: ['SERVICE'] },
    { label: 'Events & workshops', types: ['EVENT', 'WORKSHOP'] },
];

const container = 'mx-auto max-w-[1350px] px-6 md:px-10 lg:px-12';
const sectionTitle = 'mt-3 text-4xl leading-tight text-primary md:text-5xl';
const primaryButton = 'inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-ivory transition hover:bg-forest-deep/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary';
const textLink = 'inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline underline-offset-4';

export default async function AboutPage() {
    const community = await getAboutCommunity();
    // Demonstration listings are useful for testing, but are not evidence of real community activity.
    const listings = (community?.marketplaceCatalogProducts.items ?? []).filter(item => !/^demo\b/i.test(item.name.trim()) && !/^demo[-_]/i.test(item.slug));
    const reviews = [...(community?.website.items ?? []), ...(community?.events.items ?? [])]
        .filter(review => review.status === 'PUBLISHED')
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 3);
    const eventVideos = listings.flatMap(listing => {
        if (!['EVENT', 'WORKSHOP'].includes(listing.productType)) return [];
        const url = publicVideoUrl(listing.metadata?.stylingVideoUrl);
        return url ? [{ ...listing, videoUrl: url }] : [];
    }).slice(0, 3);
    const stats = [
        { value: community?.marketplacePublicVendors.totalItems, label: 'Live shopfronts', caption: 'Approved shops on the Bazar' },
        { value: community ? listings.length : undefined, label: 'Published listings', caption: 'Current non-demo discoveries' },
        { value: community ? new Set(listings.map(item => item.categoryId).filter(Boolean)).size : undefined, label: 'Categories to explore', caption: 'With published non-demo listings' },
        { value: community ? community.website.totalItems + community.events.totalItems : undefined, label: 'Community reviews', caption: 'Published website & event feedback' },
    ];
    const categoryCounts = categories.map(category => ({ ...category, count: listings.filter(item => category.types.includes(item.productType)).length }));

    return <StorefrontShell>
        <section aria-labelledby="about-title" className="overflow-hidden border-b border-border bg-background paper">
            <div className={`${container} grid items-center gap-10 py-10 md:py-14 lg:grid-cols-[1fr_1.02fr] lg:gap-14 lg:py-16`}>
                <div className="max-w-xl">
                    <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-muted-foreground"><Link href="/" className="hover:text-primary">Home</Link><span aria-hidden="true">/</span><span aria-current="page">About us</span></nav>
                    <p className="eyebrow">The people. The craft. The Bazar.</p>
                    <h1 id="about-title" className="mt-5 text-[3.25rem] leading-[0.98] tracking-[-0.025em] text-primary sm:text-6xl lg:text-[4.5rem]">Small beginnings.<br />Meaningful <em className="text-clay">connections.</em></h1>
                    <p className="mt-6 max-w-lg text-base leading-8 text-muted-foreground">We bring independent Pakistani makers and curious people together — through things made with care, services shaped by skill and experiences worth sharing.</p>
                    <div className="mt-7 flex flex-wrap items-center gap-4"><Link href="/vendors" className={primaryButton}>Meet our makers <ArrowRight aria-hidden="true" className="size-4" /></Link><SectionLink href="#our-story" className={textLink}>Our story <ArrowRight aria-hidden="true" className="size-4" /></SectionLink></div>
                    <div className="mt-8 flex items-center gap-3 text-xs text-primary"><span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-primary/20"><Heart aria-hidden="true" className="size-4" /></span>Independent minds. A shared love for local.</div>
                </div>
                <div className="relative grid grid-cols-[1.1fr_0.85fr] gap-3 pb-8 sm:gap-4">
                    <div className="relative mt-7 aspect-[3/4] overflow-hidden rounded-t-[7rem] rounded-b-2xl"><Image src="/makers-assets/hero-maker.jpg" alt="A ceramic maker shaping a bowl at a pottery wheel" fill sizes="(min-width: 1024px) 330px, 55vw" priority className="object-cover" /></div>
                    <div className="space-y-3 sm:space-y-4"><div className="relative aspect-square overflow-hidden rounded-2xl"><Image src="/makers-assets/prod-scarf.jpg" alt="Blue patterned textile with a handmade finish" fill sizes="(min-width: 1024px) 250px, 40vw" priority className="object-cover" /></div><div className="relative aspect-[1/1.1] overflow-hidden rounded-2xl"><Image src="/makers-assets/tile-gift.jpg" alt="A thoughtfully wrapped gift with natural details" fill sizes="(min-width: 1024px) 250px, 40vw" className="object-cover" /></div></div>
                    <div className="absolute bottom-0 left-5 right-5 flex items-center gap-3 rounded-2xl border border-border bg-card px-5 py-4 shadow-soft sm:left-10 sm:right-10"><Sparkles aria-hidden="true" className="size-6 shrink-0 text-clay" /><p className="font-display text-xl leading-tight text-primary sm:text-2xl">Behind every find, there’s a person.</p></div>
                </div>
            </div>
        </section>

        <nav aria-label="About page sections" className="border-b border-border bg-card"><div className={`${container} flex gap-6 overflow-x-auto py-4 text-xs font-semibold text-primary sm:justify-center sm:gap-8`}>{[['our-story', 'Our story'], ['our-purpose', 'Vision & mission'], ['our-community', 'Our community'], ['our-milestones', 'Achievements'], ['event-films', 'Films & events'], ['community-feedback', 'Your feedback']].map(([id, label]) => <SectionLink key={id} href={`#${id}`} className="shrink-0 hover:underline underline-offset-4">{label}</SectionLink>)}</div></nav>

        <section id="our-story" aria-labelledby="story-title" className={`${container} scroll-mt-48 py-14 md:py-20`}>
            <div className="grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:gap-16"><div><p className="eyebrow">Our story</p><h2 id="story-title" className={sectionTitle}>A marketplace with<br />people at its heart.</h2></div><div className="space-y-4 text-base leading-8 text-muted-foreground"><p>The Makers Bazar is built around a simple idea: discovering local should feel personal. The care in a handmade piece, the comfort of food from a home kitchen and the energy of a creative gathering all begin with people.</p><p>We bring those discoveries into one place. Independent shops can share their work, customers can get to know the makers behind it, and our community can find new ways to shop, learn and come together.</p><p className="font-medium text-primary">Our next chapter is shaped by the makers who join us and the people who choose to support them.</p></div></div>
            <div className="mt-10 grid gap-5 md:grid-cols-3">{values.map(({ icon: Icon, title, body }) => <article key={title} className="rounded-2xl border border-border bg-card p-6"><Icon aria-hidden="true" className="size-6 text-clay" /><h3 className="mt-4 text-2xl text-primary">{title}</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">{body}</p></article>)}</div>
        </section>

        <section id="our-purpose" aria-labelledby="purpose-title" className="scroll-mt-48 bg-primary text-ivory"><div className={`${container} py-14 md:py-16`}><p className="text-[0.6875rem] font-medium uppercase tracking-[0.22em] text-gold">What guides us</p><h2 id="purpose-title" className="mt-3 text-4xl md:text-5xl">Local creativity. Lasting possibility.</h2><div className="mt-9 grid gap-8 md:grid-cols-2 md:gap-12">{[{ icon: Target, title: 'Our mission', body: 'To help independent makers and homegrown businesses become easier to discover, connect with customers and build their own presence — while making thoughtful local choices easier for everyone.' }, { icon: Eye, title: 'Our vision', body: 'A thriving creative community where local talent has room to grow, meaningful work is valued, and discovering a maker can be the beginning of a lasting connection.' }].map(({ icon: Icon, title, body }) => <article key={title} className="border-t border-ivory/20 pt-6"><Icon aria-hidden="true" className="size-7 text-gold" /><h3 className="mt-4 text-3xl">{title}</h3><p className="mt-4 max-w-lg text-sm leading-8 text-ivory/80">{body}</p></article>)}</div></div></section>

        <section id="our-community" aria-labelledby="community-title" className={`${container} scroll-mt-48 py-14 md:py-20`}>
            <div className="flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow">Our community, in numbers</p><h2 id="community-title" className={sectionTitle}>A Bazar that keeps taking shape.</h2><p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">A current snapshot of the shops, discoveries and feedback on our marketplace.</p></div><Link href="/shop" className={textLink}>Discover what’s here <ArrowRight aria-hidden="true" className="size-4" /></Link></div>
            <dl className="mt-8 grid grid-cols-2 overflow-hidden rounded-2xl border border-border lg:grid-cols-4">{stats.map(stat => <div key={stat.label} className="border-b border-border p-5 odd:border-r lg:border-b-0 lg:border-r lg:last:border-r-0 sm:p-7"><dd className="font-display text-5xl leading-none text-primary md:text-6xl">{stat.value == null ? '—' : stat.value.toLocaleString('en-PK')}</dd><dt className="mt-4 text-sm font-semibold text-primary">{stat.label}</dt><p className="mt-2 text-xs leading-5 text-muted-foreground">{stat.caption}</p></div>)}</dl>
            <div className="mt-7 grid gap-7 rounded-2xl bg-sand/50 p-6 md:grid-cols-[0.8fr_1.2fr] md:gap-12 md:p-8"><div><h3 className="text-3xl text-primary">One community.<br />Many ways to create.</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">The mix of non-demo listings currently available to discover.</p></div><ul className="space-y-4">{categoryCounts.map(category => <li key={category.label}><div className="mb-2 flex items-center justify-between gap-3 text-xs"><span className="font-medium text-primary">{category.label}</span><span className="text-muted-foreground">{community ? `${category.count} listing${category.count === 1 ? '' : 's'}` : 'Unavailable'}</span></div><div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-primary/10"><div className="h-full rounded-full bg-primary" style={{ width: `${listings.length ? category.count / listings.length * 100 : 0}%` }} /></div></li>)}</ul></div>
            <p className="mt-4 text-xs leading-6 text-muted-foreground">{community ? 'Snapshot of the public marketplace, refreshed when this page loads. Listing counts exclude demos and reflect the available catalog, not lifetime sales or attendance.' : 'Community figures are temporarily unavailable. Please try again shortly.'}</p>
        </section>

        <section id="our-milestones" aria-labelledby="milestones-title" className="scroll-mt-48 border-y border-border bg-sand/40"><div className={`${container} py-14 md:py-16`}><p className="eyebrow">Achievements & milestones</p><h2 id="milestones-title" className={sectionTitle}>The foundations we’re building on.</h2><p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">Practical steps towards a more connected marketplace for makers and their communities.</p><div className="mt-9 grid gap-7 md:grid-cols-3">{milestones.map(milestone => <article key={milestone.number} className="flex flex-col border-t border-primary/20 pt-5"><span className="font-display text-4xl text-clay">{milestone.number}</span><h3 className="mt-4 text-2xl text-primary">{milestone.title}</h3><p className="mt-3 mb-6 text-sm leading-7 text-muted-foreground">{milestone.body}</p><Link href={milestone.href} className={`${textLink} mt-auto`}>{milestone.action}<ArrowRight aria-hidden="true" className="size-4" /></Link></article>)}</div></div></section>

        <section id="event-films" aria-labelledby="films-title" className={`${container} scroll-mt-48 py-14 md:py-20`}>
            <div className="flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow">Craft, connection & shared moments</p><h2 id="films-title" className={sectionTitle}>See the care. Feel the community.</h2></div><Link href="/events" className={textLink}>Explore events <ArrowRight aria-hidden="true" className="size-4" /></Link></div>
            <div className="mt-8 grid gap-6 lg:grid-cols-[1.25fr_0.75fr]"><figure className="overflow-hidden rounded-2xl border border-border bg-card"><video aria-label="Maker film: shaping a ceramic vase" controls playsInline preload="metadata" className="aspect-video w-full bg-primary object-cover"><source src="/videos/maker-story.mp4" type="video/mp4" />Your browser does not support video. <a href="/videos/maker-story.mp4">Open the maker film</a>.</video><figcaption className="p-5 sm:p-6"><p className="eyebrow">A closer look at the craft</p><h3 className="mt-2 text-2xl text-primary">From patient hands to something beautiful.</h3><p className="mt-2 text-sm leading-7 text-muted-foreground">A short, silent film of a ceramic vase being finished by hand.</p></figcaption></figure><div className="flex flex-col justify-center rounded-2xl bg-sand/60 p-7 sm:p-9"><Video aria-hidden="true" className="size-7 text-clay" /><h3 className="mt-5 text-3xl text-primary">Event videos</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">A space for moments from the gatherings and workshops listed on the Bazar.</p>{eventVideos.length ? <p className="mt-4 text-sm font-medium text-primary">Watch the available listing videos below.</p> : <p className="mt-4 text-sm leading-7 text-muted-foreground">{community ? 'Event films will appear here when videos are added to published event and workshop listings.' : 'Event videos are temporarily unavailable. You can still explore the events page.'}</p>}<Link href="/events" className={`${textLink} mt-6`}>Find your next experience <ArrowRight aria-hidden="true" className="size-4" /></Link></div></div>
            {eventVideos.length ? <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{eventVideos.map(event => <article key={event.id} className="overflow-hidden rounded-2xl border border-border bg-card">{/\.(mp4|webm|ogv)(?:[?#]|$)/i.test(event.videoUrl) ? <video aria-label={`Listing video: ${event.name}`} src={event.videoUrl} controls playsInline preload="none" className="aspect-video w-full bg-primary" /> : <a href={event.videoUrl} target="_blank" rel="noopener noreferrer" aria-label={`Watch listing video for ${event.name} (opens in a new tab)`} className="relative flex aspect-video items-center justify-center overflow-hidden bg-sand">{event.featuredAsset?.preview ? <img src={resolveCatalogAssetUrl(event.featuredAsset.preview)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" /> : null}<span className="relative flex size-12 items-center justify-center rounded-full bg-primary text-ivory"><Play aria-hidden="true" className="size-5" /></span></a>}<div className="p-5"><h3 className="text-2xl text-primary">{event.name}</h3><Link href={`/products/${event.slug}`} className={`${textLink} mt-3`}>View experience <ArrowUpRight aria-hidden="true" className="size-4" /></Link></div></article>)}</div> : null}
        </section>

        <section id="community-feedback" aria-labelledby="feedback-title" className="scroll-mt-48 border-y border-border bg-sand/40"><div className={`${container} py-14 md:py-16`}><div className="flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow">Your voice belongs here</p><h2 id="feedback-title" className={sectionTitle}>You make our day.</h2><p className="mt-4 text-sm leading-7 text-muted-foreground">Website and event experiences shared by our community.</p></div><Link href="/reviews" className={textLink}>Read all feedback <ArrowRight aria-hidden="true" className="size-4" /></Link></div>{reviews.length ? <div className="mt-8 grid gap-5 md:grid-cols-3">{reviews.map(review => <TestimonialCard key={review.id} review={review} />)}</div> : <div className="mt-8 flex flex-col items-start gap-5 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8"><div className="flex items-start gap-4"><MessageCircle aria-hidden="true" className="mt-1 size-6 shrink-0 text-clay" /><div><h3 className="text-2xl text-primary">{community ? 'Be part of our story.' : 'Your experience matters.'}</h3><p className="mt-2 max-w-xl text-sm leading-7 text-muted-foreground">{community ? 'There are no published website or event reviews yet. Tell us about your experience with the Bazar.' : 'Published feedback is temporarily unavailable. Visit the reviews page to read or share an experience.'}</p></div></div><Link href="/reviews#write-review" className={`${primaryButton} shrink-0`}>Share your feedback <ArrowRight aria-hidden="true" className="size-4" /></Link></div>}</div></section>

        <section className={`${container} py-12 md:py-16`}><div className="grid gap-8 rounded-3xl border border-border bg-background paper p-7 md:grid-cols-[1.2fr_0.8fr] md:items-center md:p-10"><div><p className="eyebrow">There’s room for your story</p><h2 className="mt-3 text-4xl leading-tight text-primary md:text-5xl">Make something.<br />Find your people.</h2><p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">Bring your work to the Bazar, discover a new maker or start a conversation about creating something together.</p></div><div className="flex flex-col gap-3 sm:items-start md:items-end"><Link href="/apply/vendor" className="gold-button inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold">Become A Seller <Store aria-hidden="true" className="size-4" /></Link><Link href="/contact" className={`${textLink} px-2 py-3`}>Get in touch <ArrowRight aria-hidden="true" className="size-4" /></Link><span className="inline-flex items-center gap-2 text-xs text-muted-foreground"><Check aria-hidden="true" className="size-3.5 text-primary" />Every maker starts with an idea.</span></div></div></section>
    </StorefrontShell>;
}
