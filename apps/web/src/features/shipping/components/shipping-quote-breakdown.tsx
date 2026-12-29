import { Truck } from 'lucide-react';
import { formatMoney } from '@/lib/format';
import { ProductDeliveryEstimate } from '@/features/catalog/components/product-delivery-estimate';
import type { MarketplaceShippingQuote } from '../types';

export function ShippingQuoteBreakdown({ quote, asOf }: { quote: MarketplaceShippingQuote; asOf?: string }) {
    return <div data-shipping-quote className="mt-4 space-y-3 text-xs">
        {quote.items.map(item => <article key={`${item.vendorId}:${item.profileId}`} className="rounded-lg border border-[#dce3d1] bg-[#f5f7ed] p-3">
            <div className="flex items-start justify-between gap-3"><p className="min-w-0 font-semibold text-[#255038]">{item.vendorName}<span className="mt-1 block font-normal text-[#687770]">{item.profileName}</span></p><strong data-shipping-rate className="shrink-0 text-[#255038]">{item.rate === 0 ? 'Free' : formatMoney(item.rate / 100)}</strong></div>
            {item.productNames.length ? <p className="mt-2 break-words leading-5 text-[#687770]">{item.productNames.join(', ')}</p> : null}
            <p className="mt-2 flex items-center gap-1.5 font-semibold text-[#526958]"><Truck aria-hidden="true" className="size-3.5" />Estimated arrival</p>
            <ProductDeliveryEstimate minDays={item.processingDays + item.minDeliveryDays} maxDays={item.processingDays + item.maxDeliveryDays} asOf={asOf} context="quote" />
            <p className="mt-2 leading-5 text-[#687770]">{item.processingDays} processing + {item.minDeliveryDays}–{item.maxDeliveryDays} transit days · {item.ruleName}</p>
        </article>)}
        <p className="flex justify-between gap-3 border-t border-[#dce3d1] pt-3 font-semibold text-[#255038]"><span>Total shipping</span><span>{quote.total === 0 ? 'Free' : formatMoney(quote.total / 100)}</span></p>
    </div>;
}
