'use client';

import { ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, ClipboardCheck, Images, Store, X } from 'lucide-react';
import Link from 'next/link';
import { FormEvent, useEffect, useRef, useState } from 'react';

const slides = [
    { icon: Store, eyebrow: '01 · Join the bazar', title: 'Tell us about your business', text: 'Share who you are, where you operate, and what you want to sell on The Makers Bazar.' },
    { icon: Images, eyebrow: '02 · Show your products', title: 'Add real product photos', text: 'Upload actual, unedited product photographs. Our team reviews your business and product information before approval.' },
    { icon: ClipboardCheck, eyebrow: '03 · What happens next', title: 'Track your application', text: 'After you submit, keep your tracking ID. You will receive a response about your registration within 7 working days.' },
];
const field = 'mt-1.5 w-full rounded-lg border border-[#decda8] bg-[#fffdf6] px-3 py-2 text-sm text-[#263830] outline-none focus:border-[#b78f58] focus:ring-2 focus:ring-[#eee0be]';
const label = 'block text-sm font-semibold text-[#34483f]';

export function VendorInterestPage() {
    const [slide, setSlide] = useState(0);
    const [introOpen, setIntroOpen] = useState(true);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState('');
    const [result, setResult] = useState<{ reference: string; emailAddress: string } | null>(null);
    const [imageCount, setImageCount] = useState(0);
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (introOpen && !dialog.open) dialog.showModal();
        if (!introOpen && dialog.open) dialog.close();
    }, [introOpen]);

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setSending(true);
        setError('');
        try {
            const data = new FormData(event.currentTarget);
            data.set('acceptedTerms', data.get('acceptedTerms') === 'on' ? 'true' : 'false');
            data.set('confirmedRawPhotos', data.get('confirmedRawPhotos') === 'on' ? 'true' : 'false');
            const files = data.getAll('productImages').filter((entry): entry is File => entry instanceof File && entry.size > 0);
            if (!files.length || files.length > 5) throw new Error('Upload 1 to 5 real product photos.');
            const response = await fetch('/api/vendor-interest', { method: 'POST', body: data });
            const payload = await response.json() as { reference?: string; emailAddress?: string; message?: string };
            if (!response.ok || !payload.reference || !payload.emailAddress) throw new Error(payload.message ?? 'Could not submit your application');
            localStorage.setItem('marketplace-last-application', JSON.stringify({ reference: payload.reference, emailAddress: payload.emailAddress }));
            setResult({ reference: payload.reference, emailAddress: payload.emailAddress });
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (caught) {
            setError(caught instanceof Error ? caught.message : 'Could not submit your application');
        } finally {
            setSending(false);
        }
    }

    const current = slides[slide] ?? slides[0]!;
    const Icon = current.icon;
    return <section className="bg-[#fbf7e8] px-4 py-7 text-[#263830] sm:px-6 sm:py-9">
        <div className="mx-auto max-w-[920px]">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9b482b]">Vendor application</p>
            <h1 className="mt-1.5 font-display text-3xl text-[#255038] sm:text-4xl">Sell on The Makers Bazar</h1>
            <p className="mt-1 max-w-2xl text-sm leading-5 text-[#67746d]">Tell us about your brand and products. Our team will review your application before opening a vendor account.</p>

            {result ? <section className="mt-10 rounded-2xl border border-[#d9c8a5] bg-white p-6 shadow-sm sm:p-10" role="status">
                <CheckCircle2 className="size-10 text-[#255038]" />
                <h2 className="mt-4 font-display text-3xl text-[#255038]">Registration received</h2>
                <p className="mt-3 text-base leading-7">You will receive a response regarding your registration within 7 working days.</p>
                <div className="mt-6 rounded-xl bg-[#f4ecd9] p-5"><p className="text-xs font-bold uppercase tracking-widest text-[#9b482b]">Your tracking ID</p><p className="mt-2 select-all font-mono text-2xl font-bold text-[#255038]">{result.reference}</p><p className="mt-2 text-sm text-[#687770]">Use this ID and {result.emailAddress} to check your status.</p></div>
                <Link href="/application-status" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#255038] px-6 py-3 text-sm font-bold text-white">Track vendor request <ArrowRight className="size-4" /></Link>
            </section> : <form onSubmit={submit} className="mt-5 space-y-5 rounded-2xl border border-[#dfd1ae] bg-white p-5 shadow-sm sm:p-6">
                <section><h2 className="font-display text-xl text-[#255038]">1. Personal information</h2><div className="mt-3 grid gap-x-4 gap-y-3 sm:grid-cols-2">
                    <label className={label}>Business owner full name *<input required name="fullName" maxLength={160} autoComplete="name" className={field} /></label>
                    <label className={label}>Contact number *<input required name="phoneNumber" type="tel" maxLength={40} autoComplete="tel" className={field} /></label>
                    <label className={label}>WhatsApp number<input name="whatsappNumber" type="tel" maxLength={40} className={field} /></label>
                    <label className={label}>Email address *<input required name="emailAddress" type="email" autoComplete="email" className={field} /></label>
                </div></section>
                <section className="border-t border-[#eadfc6] pt-5"><h2 className="font-display text-xl text-[#255038]">2. Business information</h2><div className="mt-3 grid gap-x-4 gap-y-3 sm:grid-cols-2">
                    <label className={label}>Brand name *<input required name="brandName" maxLength={160} className={field} /></label>
                    <label className={label}>Business category *<select required name="category" defaultValue="" className={field}><option value="" disabled>Select a category</option>{['Artisan', 'Food', 'Organic', 'Digital', 'Services', 'Events', 'Workshops', 'Collab'].map(category => <option key={category}>{category}</option>)}</select></label>
                    <label className={`${label} sm:col-span-2`}>Business address *<input required name="businessAddress" maxLength={500} autoComplete="street-address" className={field} /></label>
                    <label className={label}>City of operations *<input required name="city" maxLength={120} autoComplete="address-level2" className={field} /></label>
                    <label className={label}>Business website (if available)<input name="websiteUrl" type="url" placeholder="https://" className={field} /></label>
                    <label className={`${label} sm:col-span-2`}>Instagram page link<input name="instagramUrl" type="url" placeholder="https://instagram.com/yourbrand" className={field} /></label>
                    <label className={`${label} sm:col-span-2`}>Business description *<textarea required name="description" maxLength={4000} rows={3} className={field} /></label>
                </div></section>
                <section className="border-t border-[#eadfc6] pt-5"><h2 className="font-display text-xl text-[#255038]">3. Product information</h2><div className="mt-3 grid gap-x-4 gap-y-3 sm:grid-cols-2">
                    <label className={`${label} sm:col-span-2`}>Product names *<span className="mt-1 block text-xs font-normal text-[#687770]">List the products you want to sell, one name per line (up to 20).</span><textarea required name="productNames" rows={3} className={field} /></label>
                    <label className={label}>Product price range (PKR) *<input required name="priceRange" maxLength={120} placeholder="e.g. PKR 1,000–5,000" className={field} /></label>
                    <label className={label}>Estimated number of products *<input required name="estimatedProductCount" type="number" min={1} max={100000} className={field} /></label>
                    <label className={label}>Business type *<select required name="businessType" defaultValue="" className={field}><option value="" disabled>Select type</option><option value="HOME_BASED">Homebased</option><option value="COMMERCIAL">Commercial</option></select></label>
                    <label className={label}>Product images *<input required name="productImages" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={event => setImageCount(event.currentTarget.files?.length ?? 0)} className="mt-1.5 block w-full rounded-lg border border-dashed border-[#decda8] bg-[#fffdf6] p-2 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-[#e9dec6] file:px-3 file:py-2 file:font-semibold file:text-[#255038]" /><span className="mt-1 block text-xs font-normal text-[#687770]">Upload 1–5 actual raw product photos, not AI-generated images. JPG, PNG or WebP; max 5 MB each. {imageCount ? `${imageCount} selected.` : ''}</span></label>
                </div><label className="mt-3 flex items-start gap-2 text-sm leading-5 text-[#34483f]"><input required name="confirmedRawPhotos" type="checkbox" className="mt-1 size-4 shrink-0 accent-[#255038]" /><span>I confirm these are actual photos of my products, not AI-generated images. *</span></label></section>
                <label className="flex items-start gap-3 border-t border-[#eadfc6] pt-4 text-sm leading-5 text-[#34483f]"><input required name="acceptedTerms" type="checkbox" className="mt-1 size-4 shrink-0 accent-[#255038]" /><span>I have read, understood, and agree to all the <Link href="/policies/terms" target="_blank" className="font-semibold text-[#255038] underline">terms &amp; conditions</Link> of TMB Marketplace. *</span></label>
                {error ? <p className="rounded-xl border border-[#edc9bf] bg-[#fff3ef] p-4 text-sm text-[#8c3a18]" role="alert">{error}</p> : null}
                <button type="submit" disabled={sending} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#255038] px-6 text-sm font-bold text-white hover:bg-[#1b3d2b] disabled:opacity-60">{sending ? 'Submitting…' : 'Submit registration'} <ArrowRight className="size-4" /></button>
            </form>}
        </div>
        <dialog ref={dialogRef} onCancel={() => setIntroOpen(false)} className="m-auto w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-2xl border-0 bg-[#fffdf6] p-0 shadow-2xl backdrop:bg-[#102b22]/70" aria-label="How to open a vendor account">
            <div className="relative p-6 sm:p-9"><button type="button" aria-label="Skip introduction" onClick={() => setIntroOpen(false)} className="absolute right-5 top-5 grid size-9 place-items-center rounded-full text-[#687770] hover:bg-[#f1ead9]"><X className="size-5" /></button>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9b482b]">Sell on Makers Bazar</p>
                <div className="mt-8 grid size-16 place-items-center rounded-2xl bg-[#e9dec6] text-[#255038]"><Icon className="size-8" /></div>
                <p className="mt-8 text-xs font-bold uppercase tracking-widest text-[#9b482b]">{current.eyebrow}</p>
                <h2 className="mt-2 font-display text-3xl text-[#255038] sm:text-4xl">{current.title}</h2>
                <p className="mt-4 min-h-20 text-sm leading-7 text-[#687770]">{current.text}</p>
                <div className="mt-7 flex gap-2" aria-label={`Step ${slide + 1} of 3`}>{slides.map((item, index) => <span key={item.eyebrow} className={`h-1.5 flex-1 rounded-full ${index <= slide ? 'bg-[#255038]' : 'bg-[#e6dec9]'}`} />)}</div>
                <div className="mt-7 flex items-center justify-between gap-3"><button type="button" onClick={() => slide ? setSlide(slide - 1) : setIntroOpen(false)} className="inline-flex items-center gap-1 text-sm font-semibold text-[#687770]">{slide ? <><ChevronLeft className="size-4" />Back</> : 'Skip'}</button><button type="button" onClick={() => slide < 2 ? setSlide(slide + 1) : setIntroOpen(false)} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#255038] px-6 text-sm font-bold text-white">{slide < 2 ? 'Next' : 'Start application'} {slide < 2 ? <ChevronRight className="size-4" /> : <ArrowRight className="size-4" />}</button></div>
            </div>
        </dialog>
    </section>;
}
