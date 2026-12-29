import { BadgeCheck, ChevronLeft, ChevronRight, MessageSquareText, Star } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { MarketplaceReviewList } from '@/features/reviews/types';
import { resolveCatalogAssetUrl } from '@/lib/catalog-asset-url';
import { SHOP_REVIEW_PAGE_SIZE } from '../vendor-shop';

function Stars({ rating }: { rating: number }) {
    return <div className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>{Array.from({ length: 5 }, (_, index) => <Star key={index} aria-hidden="true" className={`size-4 ${index < Math.round(rating) ? 'fill-gold text-gold' : 'text-[#d6cdb8]'}`} />)}</div>;
}
function date(value: string) {
    return new Intl.DateTimeFormat('en-PK', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Karachi' }).format(new Date(value));
}
const targetLabels: Record<string, string> = { VENDOR: 'Shop experience', PRODUCT: 'Product review', DELIVERY: 'Delivery experience', SERVICE: 'Service review', WORKSHOP: 'Workshop review' };

export function VendorShopReviews({ shopName, average, count, breakdown, reviews, page, pageHref }: {
    shopName: string; average: number; count: number; breakdown: Record<string, number>;
    reviews: MarketplaceReviewList; page: number; pageHref: (page: number) => string;
}) {
    const pages = Math.max(1, Math.ceil(reviews.totalItems / SHOP_REVIEW_PAGE_SIZE));
    return <section id="reviews" aria-labelledby="shop-reviews-title" className="mx-auto max-w-[1350px] scroll-mt-[260px] px-6 py-12 md:px-12 md:py-16 lg:scroll-mt-40">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">From this maker’s customers</p><h2 id="shop-reviews-title" className="mt-3 text-4xl text-primary sm:text-5xl">Ratings & reviews</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">Feedback about {shopName}, its products and customer experience.</p></div><Link href="/dashboard/customer/reviews" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#d9cbaa] bg-[#fffdf7] px-5 text-sm font-semibold text-primary"><MessageSquareText aria-hidden="true" className="size-4" />Write a review</Link></div>
        <div className="grid gap-6 lg:grid-cols-[270px_minmax(0,1fr)]">
            <aside data-shop-rating className="h-fit rounded-2xl border border-[#dfd3b8] bg-[#fffdf7] p-6 lg:sticky lg:top-40">
                <p className="font-display text-6xl leading-none text-primary">{count ? average.toFixed(1) : 'New'}</p>
                <div className="mt-4"><Stars rating={average} /></div><p className="mt-2 text-xs text-muted-foreground">{count} published review{count === 1 ? '' : 's'}</p>
                <div aria-label="Rating breakdown" className="mt-6 space-y-3">{[5, 4, 3, 2, 1].map(star => <div key={star} className="grid grid-cols-[38px_1fr_24px] items-center gap-2 text-xs text-muted-foreground"><span>{star} star</span><span role="meter" aria-label={`${star} star reviews`} aria-valuemin={0} aria-valuemax={Math.max(count, 1)} aria-valuenow={Number(breakdown[String(star)] ?? 0)} className="h-2 overflow-hidden rounded-full bg-[#eee7d4]"><span className="block h-full rounded-full bg-gold" style={{ width: `${count ? Math.min(100, Number(breakdown[String(star)] ?? 0) / count * 100) : 0}%` }} /></span><span className="text-right">{Number(breakdown[String(star)] ?? 0)}</span></div>)}</div>
                <p className="mt-6 border-t border-[#e9e1cf] pt-4 text-xs leading-5 text-muted-foreground">Verified purchase badges identify feedback linked to a completed customer order.</p>
            </aside>
            <div className="min-w-0">
                {reviews.items.length ? <><div className="mb-4 flex flex-wrap justify-between gap-2 text-xs text-muted-foreground"><p>Showing {(page - 1) * SHOP_REVIEW_PAGE_SIZE + 1}–{Math.min(page * SHOP_REVIEW_PAGE_SIZE, reviews.totalItems)} of {reviews.totalItems} reviews</p><p>Most recently updated</p></div><div className="grid gap-4 xl:grid-cols-2">{reviews.items.map(review => <article data-shop-review key={review.id} className="min-w-0 rounded-2xl border border-[#dfd3b8] bg-[#fffdf7] p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3"><Stars rating={review.rating} /><time dateTime={review.updatedAt} className="text-[11px] text-muted-foreground">{date(review.updatedAt)}</time></div>
                    <p className="mt-4 break-words font-sans text-sm font-semibold text-primary">{review.customerName || 'Customer'}</p>
                    {review.verified ? <p className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold text-[#397055]"><BadgeCheck aria-hidden="true" className="size-3.5" />Verified purchase</p> : null}
                    <p className="mt-3 text-[10px] font-semibold uppercase tracking-wider text-clay">{targetLabels[review.targetType] || 'Customer feedback'}</p>
                    {review.productName ? <p className="mt-1 break-words text-xs text-muted-foreground">{review.productName}</p> : null}
                    {review.title ? <h3 className="mt-3 break-words font-display text-2xl font-semibold leading-tight text-primary">{review.title}</h3> : null}
                    {review.body ? <p className="mt-3 whitespace-pre-line break-words text-sm leading-7 text-muted-foreground">{review.body}</p> : <p className="mt-3 text-sm text-muted-foreground">This customer shared a star rating.</p>}
                    {review.media?.length ? <div className="mt-4 flex flex-wrap gap-2">{review.media.map(media => media.mediaType === 'VIDEO' ? <video key={media.id} aria-label={media.name || 'Customer review video'} controls preload="none" src={resolveCatalogAssetUrl(media.source)} className="h-28 w-40 max-w-full rounded-lg bg-sand object-contain" /> : <a key={media.id} href={resolveCatalogAssetUrl(media.source || media.preview)} target="_blank" rel="noopener noreferrer" aria-label="Open customer review photo" className="relative size-20 overflow-hidden rounded-lg border border-[#e5ddca]"><Image src={resolveCatalogAssetUrl(media.preview)} alt={media.name || 'Customer review photo'} fill unoptimized className="object-cover" sizes="80px" /></a>)}</div> : null}
                    {review.vendorResponse ? <div className="mt-5 rounded-xl border-l-2 border-[#b78f58] bg-[#f3efdf] p-4"><p className="font-sans text-xs font-bold text-primary">Reply from {shopName}</p><p className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-muted-foreground">{review.vendorResponse}</p></div> : null}
                </article>)}</div>
                {pages > 1 ? <nav aria-label="Shop review pages" className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#dfd3b8] pt-5">{page > 1 ? <Link rel="prev" href={pageHref(page - 1)} className="inline-flex min-h-11 items-center gap-1 rounded-full border border-[#d9cbaa] px-4 text-xs font-semibold text-primary"><ChevronLeft aria-hidden="true" className="size-4" />Previous reviews</Link> : <span />}<span className="text-xs text-muted-foreground">Page {page} of {pages}</span>{page < pages ? <Link rel="next" href={pageHref(page + 1)} className="inline-flex min-h-11 items-center gap-1 rounded-full bg-primary px-4 text-xs font-semibold text-white">More reviews<ChevronRight aria-hidden="true" className="size-4" /></Link> : <span />}</nav> : null}
                </> : <div className="rounded-2xl border border-[#dfd3b8] bg-[#fffdf7] p-8 text-center"><Star aria-hidden="true" className="mx-auto size-8 text-gold" /><h3 className="mt-4 text-2xl text-primary">Be the first to review this maker</h3><p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted-foreground">Customers can share their shop experience after a completed purchase. Your feedback helps others choose with confidence.</p></div>}
            </div>
        </div>
    </section>;
}
