'use client';

import { ChevronDown } from 'lucide-react';
import Link from 'next/link';
import type { MarketplaceCategoryMenuNode } from '@/features/catalog/services/marketplace-products.service';
import { categoryDestination } from './storefront-navigation';

function CategoryBranch({ category, onNavigate, nested = false }: { category: MarketplaceCategoryMenuNode; onNavigate: () => void; nested?: boolean }) {
    const children = category.children ?? [];
    if (!children.length) return <Link href={categoryDestination(category)} onClick={onNavigate} className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-medium text-primary hover:bg-secondary focus-visible:outline-2 focus-visible:outline-primary">{category.name}</Link>;
    return <details data-mobile-category={category.code} className={nested ? 'rounded-lg border border-primary/10' : 'rounded-xl border border-primary/15 bg-background'}>
        <summary className="flex min-h-11 cursor-pointer list-none items-start justify-between gap-3 rounded-lg px-3 py-3 text-sm font-semibold text-primary [&::-webkit-details-marker]:hidden"><span>{category.name}{!nested && category.description ? <span className="mt-1 block text-xs font-normal leading-5 text-muted-foreground">{category.description}</span> : null}</span><ChevronDown aria-hidden="true" className="mt-0.5 size-4 shrink-0" /></summary>
        <div className="space-y-1 border-t border-primary/10 p-2"><Link href={categoryDestination(category)} onClick={onNavigate} className="flex min-h-11 items-center rounded-lg bg-secondary px-3 py-2 text-sm font-semibold text-primary">Shop all {category.name}</Link>{children.map(child => <CategoryBranch key={child.id} category={child} onNavigate={onNavigate} nested />)}</div>
    </details>;
}

export function MobileCategoryMenu({ categories, onNavigate }: { categories: MarketplaceCategoryMenuNode[]; onNavigate: () => void }) {
    return <div className="space-y-2"><h2 className="mb-3 px-1 text-xs font-bold uppercase tracking-wider text-clay">Shop by Category</h2>{categories.map(category => <CategoryBranch key={category.id} category={category} onNavigate={onNavigate} />)}</div>;
}
