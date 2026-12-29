import { Star } from 'lucide-react';
import type { MarketplaceReview } from '../types';

export function TestimonialCard({ review }: { review: MarketplaceReview }) {
    const website = review.targetType === 'WEBSITE';
    return <article className="flex flex-col rounded-2xl border border-primary/10 bg-card p-6 shadow-soft">
        <span className="text-xs font-semibold uppercase tracking-wide text-clay">{website ? 'Website experience' : 'Event experience'}</span>
        <div className="mt-3 flex gap-1" aria-label={`${review.rating} out of 5 stars`}>{Array.from({ length: 5 }, (_, index) => <Star key={index} aria-hidden="true" className={`size-4 ${index < review.rating ? 'fill-gold text-gold' : 'text-primary/15'}`} />)}</div>
        {review.title ? <h2 className="mt-4 text-2xl leading-tight text-primary">{review.title}</h2> : null}
        {review.body ? <p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted-foreground">{review.body}</p> : null}
        {!website && review.productName ? <p className="mt-4 text-xs text-clay">{review.productName}</p> : null}
        <footer className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4 text-xs text-muted-foreground"><span className="pt-4 font-semibold text-primary">{review.customerName}</span><time className="pt-4" dateTime={review.createdAt}>{new Date(review.createdAt).toLocaleDateString('en-PK', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'Asia/Karachi' })}</time></footer>
    </article>;
}
