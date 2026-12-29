'use client';

import { MapPin } from 'lucide-react';
import Link from 'next/link';
import { DiscoveryCarousel } from './discovery-carousel';

import type { MarketplacePublicVendor } from '@/features/catalog/services/marketplace-products.service';
import { resolveCatalogAssetUrl } from '@/lib/catalog-asset-url';

const fallbackImages = ['/makers-assets/maker-1.jpg', '/makers-assets/maker-2.jpg', '/makers-assets/maker-3.jpg'];

function coverageLabel(vendor: MarketplacePublicVendor) {
    const labels = vendor.serviceAreas?.map(area => area.scope === 'COUNTRY' ? 'Pakistan' : area.scope === 'PROVINCE' ? area.province : area.scope === 'AREA' ? `${area.city} (${area.areas.join(', ')})` : area.city).filter(Boolean);
    return labels?.length ? labels.join(' · ') : vendor.operatingLocations?.join(', ') || 'Pakistan';
}

export function MakerSlider({ vendors }: { vendors: MarketplacePublicVendor[] }) {
    return <DiscoveryCarousel id="makers" eyebrow="Local stories" title="People Behind the Things You Love" copy="Meet the independent hands, ideas and traditions behind every find." href="/vendors" action="Browse all makers">{vendors.map((vendor, index) => <article key={vendor.id} className={`group min-w-0 snap-start ${index % 2 === 1 ? 'lg:mt-6' : ''}`}><Link href={`/vendors/${vendor.slug}`} className="block overflow-hidden rounded-2xl bg-muted"><img src={vendor.bannerUrl ? resolveCatalogAssetUrl(vendor.bannerUrl) : fallbackImages[index % fallbackImages.length]!} alt={`${vendor.shopName} maker story`} className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-105" /></Link><div className="pt-2"><p className="flex items-center gap-2 text-xs text-muted-foreground"><MapPin className="h-3.5 w-3.5" />{coverageLabel(vendor)}{vendor.categories?.[0] ? <><span>·</span><span className="text-clay">{vendor.categories[0]}</span></> : null}</p><h3 className="mt-1 text-2xl text-primary">{vendor.shopName}</h3><p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{vendor.description || 'Meet the independent maker and discover the story behind their work.'}</p><div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold"><Link href={`/vendors/${vendor.slug}`} className="text-primary hover:underline">Meet the maker →</Link><Link href={`/vendors/${vendor.slug}#products`} className="text-muted-foreground hover:text-primary">Shop their products</Link></div></div></article>)}</DiscoveryCarousel>;
}
