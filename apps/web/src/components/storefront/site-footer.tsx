import { Facebook, Instagram, Linkedin, Music2 } from 'lucide-react';
import Link from 'next/link';
import { SupportContactLinks } from '@/features/help/components/support-contact-links';
import { siteConfig } from '@/lib/site-config';

const footer: Array<{ title: string; links: Array<[string, string]> }> = [
    { title: 'Shop', links: [
        ['All Products', '/shop'], ['Recently viewed', '/recently-viewed'], ['Handmade', '/shop?type=handmade#products'], ['Food', '/food'],
        ['Organic Products', '/organic'], ['Gifts', '/shop?category=gifts-and-hampers#products'],
        ['Services', '/services'], ['Digital Downloads', '/digital'],
    ] },
    { title: 'Sell', links: [
        ['Sell On The Makers Bazar', '/apply/vendor'], ['How To Become A Seller', '/how-to-sell'],
        ['Vendor Policies', '/policies/vendor'], ['Affiliates & Creators', '/apply/influencer'],
    ] },
    { title: 'About', links: [
        ['The Makers Bazar', '/about'], ['Trust & Verification', '/trust'], ['Policies', '/policies'], ['Careers', '/careers'],
        ['Events & Workshops', '/events'], ['Collaborations', '/collabs'],
    ] },
    { title: 'Help & Support', links: [
        ['Help & Support Centre', '/help'],
        ['Track Your Order', '/track-order'],
        ['Contact Us', '/contact'], ['Customer Support', '/help'],
        ['Vendor Support', '/dashboard/vendor/cases'], ['Terms & Conditions', '/policies/terms'],
        ['FAQ’s', '/faq'], ['Testimonials', '/reviews'],
    ] },
];
const socials = [
    { name: 'Instagram', icon: Instagram, href: process.env.NEXT_PUBLIC_INSTAGRAM_URL },
    { name: 'Facebook', icon: Facebook, href: process.env.NEXT_PUBLIC_FACEBOOK_URL },
    { name: 'TikTok', icon: Music2, href: process.env.NEXT_PUBLIC_TIKTOK_URL },
    { name: 'LinkedIn', icon: Linkedin, href: process.env.NEXT_PUBLIC_LINKEDIN_URL },
];
function socialUrl(value?: string) {
    try { const url = new URL(value || ''); return url.protocol === 'https:' ? url.href : undefined; } catch { return undefined; }
}
export function SiteFooter() {
    return <footer className="bg-forest-deep pb-20 pt-7 text-ivory">
        <div className="mx-auto w-full max-w-[1350px] px-6 md:px-12">
            <div className="grid gap-6 lg:grid-cols-[0.85fr_2.2fr]">
                <div><Link href="/" className="inline-block"><img src="/brand/the-makers-bazar-light.png" alt={siteConfig.name} width={2289} height={1460} className="h-14 w-auto object-contain" /></Link><p className="mt-2 max-w-xs font-display text-lg leading-snug text-ivory">A marketplace made for people, not just products.</p><p className="mt-1.5 max-w-xs text-xs leading-5 text-ivory/60">{siteConfig.description}</p><div className="mt-3 border-t border-ivory/15 pt-2.5"><p className="mb-1.5 text-xs font-semibold text-gold">Contact our team</p><SupportContactLinks dark compact /></div><nav aria-label="Social media" className="mt-3 flex gap-2">{socials.map(({ name, icon: Icon, href }) => {
                    const url = socialUrl(href);
                    return <a key={name} href={url || '/contact#social'} target={url ? '_blank' : undefined} rel={url ? 'noopener noreferrer' : undefined} aria-label={url ? name : `${name} contact information`} title={name} className="grid size-9 place-items-center rounded-full border border-ivory/25 text-ivory/80 transition hover:bg-ivory/10 hover:text-ivory"><Icon className="size-4" /></a>;
                })}</nav></div>
                <div className="grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-4">{footer.map(column => <div key={column.title}><h2 className="text-base font-semibold leading-6 text-gold">{column.title}</h2><ul className="mt-2 space-y-1.5 text-xs leading-5">{column.links.map(([label, href]) => <li key={label}><Link href={href} className="text-xs leading-5 text-ivory/75 transition hover:text-ivory">{label}</Link></li>)}</ul></div>)}</div>
            </div>
            <div className="mt-5 flex flex-col gap-3 border-t border-ivory/15 pt-4 text-xs text-ivory/55 sm:flex-row sm:items-center sm:justify-between"><p>© {new Date().getFullYear()} {siteConfig.name}. Handmade in Pakistan.</p><div className="flex flex-wrap gap-x-3 gap-y-2"><Link href="/application-status" className="hover:text-ivory">Track vendor request</Link><Link href="/policies/shipping" className="hover:text-ivory">Shipping</Link><Link href="/policies/returns" className="hover:text-ivory">Returns & Refunds</Link><Link href="/policies/privacy" className="hover:text-ivory">Privacy</Link></div></div>
        </div>
    </footer>;
}
