'use client';

import { SupportContactLinks } from '@/features/help/components/support-contact-links';
import { CatalogSearchInput } from '@/features/search/catalog-search-input';
import { ChevronDown, Gift, Heart, LifeBuoy, Menu, Search, Store, UserRound, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { VisitorIntroduction } from './visitor-introduction';
import { CartLink } from '@/features/cart/components/cart-link';
import type { MarketplaceCategoryMenuNode } from '@/features/catalog/services/marketplace-products.service';
import type { LocationPromptScope } from '@/features/location/location-prompt-policy';
import { LocationSelector } from '@/features/location/components/location-selector';
import { CategoryMegaMenu, fallbackMegaMenuCategories } from './category-mega-menu';
import { MobileCategoryMenu } from './mobile-category-menu';
import { eventNavigationLinks, shoppingMenuCategories, storefrontLinks } from './storefront-navigation';

const announcement = 'Discover Local Makers  •  Shop Unique Finds  •  Experience Something New  •  ';

export function SiteHeader({ categories = [], locationPromptScope }: { categories?: MarketplaceCategoryMenuNode[]; locationPromptScope?: LocationPromptScope }) {
    const menuCategories = shoppingMenuCategories(categories.length ? categories : fallbackMegaMenuCategories);
    const pathname = usePathname();
    const [menuOpen, setMenuOpen] = useState(false);
    const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
    const [eventMenuOpen, setEventMenuOpen] = useState(false);
    const eventToggleRef = useRef<HTMLButtonElement>(null);
    const categoryToggleRef = useRef<HTMLButtonElement>(null);
    const mobileToggleRef = useRef<HTMLButtonElement>(null);
    const headerRef = useRef<HTMLElement>(null);
    const eventMenuRef = useRef<HTMLElement>(null);
    const [eventMenuHeight, setEventMenuHeight] = useState<number>();
    const mobileMenuRef = useRef<HTMLElement>(null);
    const [mobileMenuHeight, setMobileMenuHeight] = useState<number>();
    useEffect(() => {
        if (!menuOpen && !eventMenuOpen) return;
        const resizeMenu = () => {
            if (eventMenuRef.current) setEventMenuHeight(Math.max(0, window.innerHeight - eventMenuRef.current.getBoundingClientRect().top - 12));
            if (mobileMenuRef.current) setMobileMenuHeight(Math.max(0, window.innerHeight - mobileMenuRef.current.getBoundingClientRect().top - 12));
        };
        resizeMenu();
        window.addEventListener('resize', resizeMenu);
        window.addEventListener('scroll', resizeMenu, { passive: true });
        return () => { window.removeEventListener('resize', resizeMenu); window.removeEventListener('scroll', resizeMenu); };
    }, [menuOpen, eventMenuOpen]);
    function closeMenus() { setMenuOpen(false); setCategoryMenuOpen(false); setEventMenuOpen(false); }
    useEffect(() => { closeMenus(); }, [pathname]);
    useEffect(() => {
        if (!categoryMenuOpen && !menuOpen && !eventMenuOpen) return;
        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                if (eventMenuOpen) eventToggleRef.current?.focus();
                else if (categoryMenuOpen) categoryToggleRef.current?.focus();
                else mobileToggleRef.current?.focus();
                closeMenus();
            }
        };
        const closeOnOutsideClick = (event: MouseEvent) => {
            if (!headerRef.current?.contains(event.target as Node)) closeMenus();
        };
        window.addEventListener('keydown', closeOnEscape);
        window.addEventListener('mousedown', closeOnOutsideClick);
        return () => {
            window.removeEventListener('keydown', closeOnEscape);
            window.removeEventListener('mousedown', closeOnOutsideClick);
        };
    }, [categoryMenuOpen, menuOpen, eventMenuOpen]);

    return <>
        <VisitorIntroduction />
        <div className="overflow-hidden bg-primary py-2.5 text-primary-foreground" aria-label="Discover local makers and experiences">
            <div className="marquee-track flex w-max">{[0, 1].map(index =>
                <span key={index} className="whitespace-nowrap px-4 text-[0.7rem] tracking-[0.28em] uppercase opacity-90">{announcement.repeat(4)}</span>)}</div>
        </div>
        <header ref={headerRef} onMouseLeave={() => { if (!headerRef.current?.contains(document.activeElement)) setCategoryMenuOpen(false); }} className="sticky top-0 z-50 border-b border-primary/20 bg-background/95 shadow-soft backdrop-blur-md">
            <div className="mx-auto w-full max-w-[1350px] px-6 md:px-12">
                <div className="flex min-h-[4.8rem] items-center gap-2 py-2.5 lg:gap-4">
                    <button ref={mobileToggleRef} type="button" onClick={() => { setMenuOpen(value => !value); setEventMenuOpen(false); setCategoryMenuOpen(false); }} aria-controls="mobile-category-menu" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-primary/15 bg-card transition hover:bg-secondary lg:hidden">
                        {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                    </button>
                    <Link href="/" className="shrink-0 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                        <img src="/brand/the-makers-bazar-green.png" alt="The Makers Bazar" width={2289} height={1461} className="mx-auto h-12 w-auto object-contain sm:h-14 lg:h-[3.75rem]" />
                    </Link>
                    <div className="hidden lg:block"><LocationSelector placement="desktop" autoPromptScope={locationPromptScope} /></div>
                    <div className="relative hidden lg:block">
                        <button ref={categoryToggleRef} type="button" onClick={() => { setCategoryMenuOpen(value => !value); setEventMenuOpen(false); setMenuOpen(false); }} aria-expanded={categoryMenuOpen} aria-controls="desktop-category-menu" onKeyDown={event => { if (event.key === 'ArrowDown') { event.preventDefault(); setCategoryMenuOpen(true); setEventMenuOpen(false); setMenuOpen(false); requestAnimationFrame(() => document.querySelector<HTMLAnchorElement>('#desktop-category-menu nav a')?.focus()); } }}
                            className={`inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition ${categoryMenuOpen ? 'bg-secondary text-primary' : 'hover:bg-secondary'}`}>
                            <Menu className="h-5 w-5" /> Categories <ChevronDown className={`h-3.5 w-3.5 transition-transform ${categoryMenuOpen ? 'rotate-180' : ''}`} />
                        </button>
                    </div>
                    <form role="search" aria-label="Search the marketplace" action="/shop" onSubmit={closeMenus} className="hidden h-12 min-w-0 flex-1 items-center rounded-full border-2 border-primary bg-card p-1 pl-5 focus-within:ring-2 focus-within:ring-primary/20 lg:flex">
                        <label htmlFor="desktop-marketplace-search" className="sr-only">Search The Makers Bazar</label>
                        <CatalogSearchInput id="desktop-marketplace-search" name="q" placeholder="Search products, services and more" className="min-w-0 flex-1 bg-transparent pr-3 text-sm outline-none placeholder:text-muted-foreground" />
                        <button type="submit" aria-label="Search" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition hover:bg-forest-deep"><Search className="h-5 w-5" /></button>
                    </form>
                    <div className="ml-auto flex shrink-0 items-center gap-1">
                        <Link href="/help" aria-label="Help & Support" title="Help & Support" className="hidden h-11 w-11 items-center justify-center rounded-full border border-primary/15 bg-card text-primary transition hover:bg-secondary lg:inline-flex"><LifeBuoy aria-hidden="true" className="size-5" /></Link>
                        <Link href="/apply/vendor" className="gold-button hidden items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold xl:inline-flex"><Store className="h-4 w-4" /> Sell on Makers Bazar</Link>
                        <Link href="/account" aria-label="Account" className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-primary/15 bg-card transition hover:-translate-y-0.5 hover:bg-secondary hover:text-clay"><UserRound className="h-[1.2rem] w-[1.2rem] stroke-[1.7]" /></Link>
                        <Link href="/dashboard/customer/wishlists" aria-label="Favorites" className="hidden h-11 w-11 items-center justify-center rounded-full border border-primary/15 bg-card transition hover:-translate-y-0.5 hover:bg-secondary hover:text-clay sm:inline-flex"><Heart className="h-[1.2rem] w-[1.2rem] stroke-[1.7]" /></Link>
                        <Link href="/shop?q=gift" aria-label="Gifts" className="hidden h-11 w-11 items-center justify-center rounded-full border border-primary/15 bg-card transition hover:-translate-y-0.5 hover:bg-secondary hover:text-clay sm:inline-flex"><Gift className="h-[1.2rem] w-[1.2rem] stroke-[1.7]" /></Link>
                        <CartLink />
                    </div>
                </div>
                <div className="flex items-center justify-between gap-3 pb-2 text-xs text-primary lg:hidden"><Link href="/help" className="inline-flex min-h-10 shrink-0 items-center gap-1.5 font-semibold"><LifeBuoy aria-hidden="true" className="size-3.5" />Help & Support</Link><LocationSelector placement="mobile" autoPromptScope={locationPromptScope} /></div>
                <form role="search" aria-label="Search the marketplace" action="/shop" onSubmit={closeMenus} className="mb-3 flex h-11 items-center rounded-full border-2 border-primary bg-card p-1 pl-4 lg:hidden">
                    <label htmlFor="mobile-marketplace-search" className="sr-only">Search The Makers Bazar</label>
                    <CatalogSearchInput id="mobile-marketplace-search" name="q" placeholder="Search products, services and more" className="min-w-0 flex-1 bg-transparent pr-3 text-sm outline-none" />
                    <button type="submit" aria-label="Search" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><Search className="h-4 w-4" /></button>
                </form>
            </div>
            <nav aria-label="Shop navigation" className="scrollbar-none flex h-12 items-center justify-start overflow-x-auto scroll-pl-28 bg-primary text-ivory lg:justify-center">
                {storefrontLinks.map(item => <div key={item.label} className={`flex h-full shrink-0 items-center ${item.href === '/shop' ? 'sticky left-0 z-10 bg-primary pl-3 pr-2 shadow-[6px_0_8px_-6px_rgba(0,0,0,0.45)]' : ''}`}>
                    <Link data-primary-navigation href={item.href} onClick={closeMenus} className={item.href === '/shop' ? 'inline-flex min-h-10 items-center whitespace-nowrap rounded-full bg-[#b78f58] px-5 text-[0.8rem] font-bold text-[#162f23] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white' : 'inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-3 text-[0.78rem] font-medium tracking-wide text-ivory/95 transition hover:bg-ivory/12 hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white'}>{item.label}</Link>
                    {item.href === '/events' ? <button ref={eventToggleRef} type="button" aria-label="Events & Workshops options" aria-controls="events-navigation-menu" aria-expanded={eventMenuOpen} onClick={() => { eventToggleRef.current?.parentElement?.scrollIntoView({ block: 'nearest', inline: 'start' }); setEventMenuOpen(value => !value); setCategoryMenuOpen(false); setMenuOpen(false); }} onKeyDown={event => { if (event.key === 'ArrowDown') { event.preventDefault(); eventToggleRef.current?.parentElement?.scrollIntoView({ block: 'nearest', inline: 'start' }); setEventMenuOpen(true); setCategoryMenuOpen(false); setMenuOpen(false); requestAnimationFrame(() => document.querySelector<HTMLAnchorElement>('#events-navigation-menu a')?.focus()); } }} className="mr-1 grid size-11 shrink-0 place-items-center rounded-full hover:bg-ivory/12 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"><ChevronDown aria-hidden="true" className={`size-4 transition-transform ${eventMenuOpen ? 'rotate-180' : ''}`} /></button> : null}
                </div>)}
            </nav>
            {eventMenuOpen ? <nav ref={eventMenuRef} style={{ maxHeight: eventMenuHeight === undefined ? '45dvh' : `min(45dvh, ${eventMenuHeight}px)` }} id="events-navigation-menu" aria-label="Events & Workshops" className="absolute inset-x-3 top-full z-[60] max-h-[45dvh] overflow-y-auto rounded-b-2xl border border-primary/15 bg-[#fffdf6] p-3 shadow-xl sm:left-auto sm:right-6 sm:w-96">{eventNavigationLinks.map(item => <Link key={item.href} href={item.href} onClick={closeMenus} className="block rounded-xl px-4 py-3 text-primary hover:bg-secondary focus-visible:outline-2 focus-visible:outline-primary"><span className="block text-sm font-semibold">{item.label}</span><span className="mt-1 block text-xs leading-5 text-muted-foreground">{item.description}</span></Link>)}</nav> : null}
            {menuOpen ? <nav id="mobile-category-menu" ref={mobileMenuRef} aria-label="Mobile categories" style={{ maxHeight: mobileMenuHeight === undefined ? '60dvh' : `min(60dvh, ${mobileMenuHeight}px)` }} className="space-y-5 overflow-y-auto border-t border-border bg-card p-4 lg:hidden">
                <div className="flex flex-wrap gap-2 border-b border-primary/15 pb-4">{storefrontLinks.filter(item => item.href === '/' || item.href === '/shop').map(item => <Link key={item.href} href={item.href} onClick={closeMenus} className="inline-flex min-h-11 items-center rounded-full bg-secondary px-4 text-sm font-semibold text-primary">{item.label}</Link>)}</div>
                <MobileCategoryMenu categories={menuCategories} onNavigate={closeMenus} />
                <div className="space-y-4 border-t border-primary/15 pt-4"><Link href="/help" onClick={closeMenus} className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-primary"><LifeBuoy aria-hidden="true" className="size-4" />Help & Support</Link><SupportContactLinks /><Link href="/apply/vendor" onClick={closeMenus} className="flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-ivory">Become a Seller</Link></div>
            </nav> : null}
            <CategoryMegaMenu open={categoryMenuOpen} categories={menuCategories} onNavigate={closeMenus} />
        </header>
        {categoryMenuOpen ? <button type="button" aria-label="Close categories menu" onClick={() => setCategoryMenuOpen(false)} className="fixed inset-0 z-40 hidden cursor-default bg-forest-deep/35 lg:block" /> : null}
    </>;
}
