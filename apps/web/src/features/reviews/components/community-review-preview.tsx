import Link from 'next/link';
import { getMarketplaceReviews } from '../services/marketplace-reviews.server';
import { TestimonialCard } from './testimonial-card';

export async function CommunityReviewPreview() {
    const [website, events] = await Promise.all([getMarketplaceReviews({ targetType: 'WEBSITE' }, 4), getMarketplaceReviews({ targetType: 'EVENT' }, 4)]);
    const reviews = [...website.items, ...events.items].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 4);
    return <section className="bg-sand/55 py-7 md:py-10"><div className="mx-auto max-w-[1350px] px-6 md:px-12"><div className="mb-3.5 flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">From our community</p><h2 className="mt-1.5 text-4xl text-primary md:text-5xl">You Made Our Day</h2><p className="mt-1.5 text-sm text-muted-foreground">Stories about the website and events, shared by our community.</p></div><Link href="/reviews" className="font-semibold text-primary hover:underline">Read all reviews →</Link></div>{reviews.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{reviews.map(review => <TestimonialCard key={review.id} review={review} />)}</div> : <div className="rounded-2xl border border-border bg-card p-7 text-sm text-muted-foreground">Be the first to share your website experience. <Link href="/reviews#write-review" className="font-semibold text-primary underline">Write a review</Link></div>}</div></section>;
}
