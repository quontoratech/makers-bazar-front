'use client';

import Link from 'next/link';
import { ShipmentTrackingDetails } from '@/features/orders/components/shipment-tracking-details';
import { ArrowLeft, ArrowRight, Check, CircleHelp, Clock3, CreditCard, LoaderCircle, Package, PackageCheck, PackageSearch, RefreshCw, Search, ShieldCheck, Store, Truck } from 'lucide-react';
import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { orderUsesShipping, orderStatusLabel, orderStatusTone, orderTrackingSteps } from '@/features/orders/order-status';
import { PublicOrderShipment, PublicOrderTracking } from '../types';

function date(value: string | null, time = false) {
    if (!value || !Number.isFinite(new Date(value).getTime())) return '—';
    return new Intl.DateTimeFormat('en-PK', { day: 'numeric', month: 'short', year: 'numeric', ...(time ? { hour: 'numeric', minute: '2-digit' } : {}), timeZone: 'Asia/Karachi' }).format(new Date(value));
}
function statusColors(status: string) {
    const tone = orderStatusTone(status);
    return tone === 'danger' ? 'bg-[#fbebe5] text-[#a14b33]' : tone === 'warning' ? 'bg-[#fcf0d7] text-[#8b671d]' : tone === 'success' ? 'bg-[#e6f1e7] text-[#255038]' : 'bg-[#edf3ee] text-[#255038]';
}
function ShipmentProgress({ shipment, index }: { shipment: PublicOrderShipment; index: number }) {
    const steps = orderTrackingSteps(shipment.fulfillmentType);
    const current = shipment.status === 'FULFILLED' ? steps.length - 1 : steps.indexOf(shipment.status);
    const normal = current >= 0;
    return <article className="overflow-hidden rounded-2xl border border-[#dfd3b6] bg-[#fffdf7]">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#ece5d5] p-5 sm:p-6"><div className="flex items-center gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#f1eee0] text-[#8e744c]"><Store aria-hidden="true" className="size-5" /></span><div><p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#8b816b]">{steps.length > 4 ? 'Delivery' : 'Order'} {index + 1}</p><h3 className="mt-1 font-sans text-base font-bold text-primary">{shipment.vendorName}</h3></div></div><span className={`rounded-full px-3.5 py-2 text-xs font-semibold ${statusColors(shipment.status)}`}>{shipment.statusLabel}</span></div>
        <div className="p-5 sm:p-6"><p className="text-sm leading-6 text-[#627166]">{shipment.statusMessage}</p>
            {orderUsesShipping(shipment.fulfillmentType) ? <ShipmentTrackingDetails {...shipment} /> : null}
            <ol aria-label={`${shipment.vendorName} order progress`} className={`mt-7 grid gap-0 ${steps.length > 4 ? 'lg:grid-cols-7' : 'sm:grid-cols-4'}`}>
                {steps.map((step, stepIndex) => {
                    const done = normal && stepIndex < current;
                    const active = normal && stepIndex === current;
                    const reached = done || active;
                    const label = step === 'PENDING' ? 'Order placed' : orderStatusLabel(step, shipment.fulfillmentType);
                    return <li key={step} aria-current={active ? 'step' : undefined} className={`relative flex min-h-16 items-start gap-3 pb-4 last:min-h-0 last:pb-0 ${steps.length > 4 ? 'lg:flex-col lg:items-center lg:gap-2 lg:px-1 lg:pb-0 lg:text-center' : 'sm:flex-col sm:items-center sm:gap-2 sm:px-1 sm:pb-0 sm:text-center'}`}>
                        {stepIndex < steps.length - 1 ? <span aria-hidden="true" className={`absolute left-[15px] top-8 h-[calc(100%-2rem)] w-px ${reached && !active ? 'bg-[#739774]' : 'bg-[#e1dfd2]'} ${steps.length > 4 ? 'lg:left-[calc(50%+1rem)] lg:top-[15px] lg:h-px lg:w-[calc(100%-2rem)]' : 'sm:left-[calc(50%+1rem)] sm:top-[15px] sm:h-px sm:w-[calc(100%-2rem)]'}`} /> : null}
                        <span className={`relative z-10 grid size-8 shrink-0 place-items-center rounded-full border text-xs font-bold ${active ? 'border-[#255038] bg-[#255038] text-white ring-4 ring-[#eaf0e4]' : done ? 'border-[#739774] bg-[#e8efe1] text-[#255038]' : 'border-[#dedbc8] bg-[#fffdf7] text-[#aaa68f]'}`}>{done ? <Check aria-hidden="true" className="size-4" /> : active ? <span className="size-2 rounded-full bg-white" /> : stepIndex + 1}</span><span className={`pt-1.5 text-xs leading-5 ${active ? 'font-bold text-primary' : reached ? 'font-medium text-[#586d55]' : 'text-[#918f7f]'}`}>{label}{active ? <span className="mt-1 block text-[10px] font-semibold uppercase tracking-wider text-[#83916e]">Current status</span> : null}</span>
                    </li>;
                })}
            </ol>
            {!normal ? <p className={`mt-4 rounded-lg px-4 py-3 text-xs font-semibold leading-5 ${statusColors(shipment.status)}`}>Latest update: {shipment.statusLabel}. The progress above shows the standard order stages.</p> : null}
            <p className="mt-6 flex items-center gap-1.5 border-t border-[#ece5d5] pt-4 text-[11px] text-[#8a8c7a]"><Clock3 aria-hidden="true" className="size-3.5" />Last updated {date(shipment.updatedAt, true)}</p>
        </div>
    </article>;
}

export function OrderTracking({ initialCode }: { initialCode: string }) {
    const [code, setCode] = useState(initialCode);
    const [order, setOrder] = useState<PublicOrderTracking | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [notFound, setNotFound] = useState(false);
    const controller = useRef<AbortController | null>(null);
    const input = useRef<HTMLInputElement>(null);
    const resultPanel = useRef<HTMLElement>(null);
    const lookup = useCallback(async (value: string) => {
        controller.current?.abort();
        const active = new AbortController(); controller.current = active;
        const trimmed = value.trim();
        if (!/^[a-zA-Z0-9][a-zA-Z0-9_-]{7,63}$/.test(trimmed) || !/[a-zA-Z]/.test(trimmed)) {
            setError('Enter the full order ID from your checkout confirmation or email.'); setNotFound(false); setOrder(null); setLoading(false); input.current?.focus(); return;
        }
        setLoading(true); setError(''); setNotFound(false); setOrder(null);
        try {
            const response = await fetch('/api/orders/track', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: trimmed }), cache: 'no-store', signal: active.signal });
            const result = await response.json() as { order?: PublicOrderTracking; message?: string };
            if (!response.ok || !result.order) { if (!active.signal.aborted) { setNotFound(response.status === 404); setError(result.message || 'Unable to load your order. Please try again.'); } return; }
            if (!active.signal.aborted) { setOrder(result.order); setCode(result.order.code); const url = new URL(window.location.href); url.searchParams.set('code', result.order.code); window.history.replaceState(window.history.state, '', url.pathname + url.search); }
        } catch { if (!active.signal.aborted) setError('Order tracking is temporarily unavailable. Please try again shortly.'); }
        finally { if (!active.signal.aborted) setLoading(false); }
    }, []);
    useEffect(() => { if (initialCode) void lookup(initialCode); return () => controller.current?.abort(); }, [initialCode, lookup]);
    useEffect(() => { if (order) { resultPanel.current?.scrollIntoView({ behavior: 'instant', block: 'start' }); resultPanel.current?.focus({ preventScroll: true }); } }, [order]);
    function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); void lookup(code); }

    return <div className="mx-auto w-full max-w-[1160px] px-5 pb-16 pt-9 sm:px-8 sm:pb-20 sm:pt-12">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-medium text-[#7e8272] hover:text-primary"><ArrowLeft aria-hidden="true" className="size-3.5" />Back to the Bazar</Link>
        <header className="mx-auto mb-8 mt-7 max-w-2xl text-center"><span className="mx-auto grid size-14 place-items-center rounded-full border border-[#dfd1ae] bg-[#f2ecd9] text-[#8d744a]"><PackageSearch aria-hidden="true" className="size-7 stroke-[1.5]" /></span><p className="eyebrow mt-5">From our makers to your doorstep</p><h1 className="mt-3 font-display text-5xl leading-[1.05] tracking-[-0.025em] text-primary sm:text-6xl">Track your order</h1><p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-[#717d6d]">A little closer to something special. Enter your order ID to see the latest updates from your makers.</p></header>
        <section aria-label="Find your order" className="mx-auto max-w-[900px] rounded-2xl border border-[#dfd1ae] bg-[#fffdf7] p-5 shadow-[0_8px_28px_rgba(67,66,36,0.04)] sm:p-7"><form method="post" onSubmit={submit} noValidate><label htmlFor="tracking-order-id" className="block text-xs font-bold text-[#40563f]">Order ID / order number</label><div className="mt-2 flex flex-col gap-3 sm:flex-row"><div className="relative min-w-0 flex-1"><Search aria-hidden="true" className="absolute left-4 top-3.5 size-5 text-[#929779]" /><input ref={input} id="tracking-order-id" name="code" required maxLength={64} autoComplete="off" spellCheck={false} autoCapitalize="characters" aria-invalid={Boolean(error && !notFound)} aria-describedby="tracking-order-help tracking-order-error" value={code} onChange={event => setCode(event.target.value)} placeholder="Enter your order ID" className="h-12 w-full rounded-xl border border-[#d8cfb4] bg-[#fffef9] pl-12 pr-4 font-sans text-sm tracking-wide text-primary outline-none focus:border-[#6f8f64] focus:ring-2 focus:ring-[#eaf0e1]" /></div><button type="submit" disabled={loading} className="inline-flex min-h-12 shrink-0 items-center justify-center gap-3 rounded-xl bg-primary px-7 text-sm font-bold text-white transition hover:bg-[#326447] disabled:opacity-60">{loading ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <PackageSearch aria-hidden="true" className="size-4" />}{loading ? 'Finding your order' : 'Track order'}{!loading ? <ArrowRight aria-hidden="true" className="size-4" /> : null}</button></div><p id="tracking-order-help" className="mt-3 text-xs leading-5 text-[#8a8b77]">You’ll find this number on your checkout confirmation or order email.</p>{error && !notFound ? <p id="tracking-order-error" role="alert" className="mt-3 text-sm font-medium text-[#a14b33]">{error}</p> : null}</form></section>

        <div aria-live="polite" aria-busy={loading}>
            {notFound ? <div role="alert" className="mx-auto mt-6 max-w-[900px] rounded-2xl border border-[#e5d5bb] bg-[#fbf5e9] p-6 text-center"><PackageSearch aria-hidden="true" className="mx-auto size-8 text-[#9c8356]" /><h2 className="mt-3 font-display text-2xl font-semibold text-primary">Let’s check that order number</h2><p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[#7f806e]">{error}</p></div> : null}
            {order ? <section ref={resultPanel} tabIndex={-1} aria-labelledby="tracked-order-title" className="mt-8 scroll-mt-[285px] outline-none lg:scroll-mt-[180px]"><div className="overflow-hidden rounded-2xl border border-[#d0dbc8] bg-[#f0f4e8]"><div className="flex flex-wrap items-start justify-between gap-4 p-5 sm:p-7"><div className="flex items-start gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/80 text-primary"><PackageCheck aria-hidden="true" className="size-5" /></span><div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7c8969]">Order found</p><h2 id="tracked-order-title" className="mt-1 break-all font-sans text-lg font-bold tracking-wide text-primary">{order.code}</h2><p className="mt-2 max-w-xl text-sm leading-6 text-[#63735a]">{order.statusMessage}</p></div></div><span className={`rounded-full border border-white/70 px-4 py-2 text-xs font-bold ${statusColors(order.status)}`}>{order.statusLabel}</span></div><dl className="grid gap-4 border-t border-[#dbe3d2] bg-white/35 px-5 py-5 sm:grid-cols-3 sm:px-7"><div><dt className="flex items-center gap-1.5 text-[11px] text-[#849077]"><Clock3 aria-hidden="true" className="size-3.5" />Placed on</dt><dd className="mt-1.5 text-xs font-semibold text-[#3f573b]">{date(order.placedAt)}</dd></div><div><dt className="flex items-center gap-1.5 text-[11px] text-[#849077]"><CreditCard aria-hidden="true" className="size-3.5" />Payment</dt><dd className="mt-1.5 text-xs font-semibold text-[#3f573b]">{order.paymentLabel}</dd></div><div><dt className="flex items-center gap-1.5 text-[11px] text-[#849077]"><Truck aria-hidden="true" className="size-3.5" />Maker updates</dt><dd className="mt-1.5 text-xs font-semibold text-[#3f573b]">{order.shipments.length} {order.shipments.length === 1 ? 'vendor' : 'vendors'}</dd></div></dl></div><div className="mb-4 mt-7 flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-2xl font-semibold text-primary">Your order’s journey</h2><button type="button" onClick={() => void lookup(order.code)} disabled={loading} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#d7d5bd] px-4 text-xs font-semibold text-primary hover:bg-[#f0f2e5]"><RefreshCw aria-hidden="true" className="size-3.5" />Refresh status</button></div><div className="space-y-5">{order.shipments.map((shipment, index) => <ShipmentProgress key={`${order.code}-${index}`} shipment={shipment} index={index} />)}</div><p className="mt-4 flex items-center gap-2 text-[11px] leading-5 text-[#8a8c7a]"><ShieldCheck aria-hidden="true" className="size-3.5 shrink-0" />Updates follow each maker’s confirmed order status. Latest update: {date(order.updatedAt, true)}.</p></section> : null}
        </div>

        {!order && !notFound ? <div className="mx-auto mt-7 grid max-w-[900px] gap-5 sm:grid-cols-3">{[{ icon: Package, title: 'Find your order ID', text: 'Copy the full number from your order confirmation.' }, { icon: Truck, title: 'Follow the progress', text: 'See updates as your maker prepares your order.' }, { icon: PackageCheck, title: 'Keep in the know', text: 'Check back anytime for the latest status.' }].map(({ icon: Icon, title, text }) => <div key={title} className="flex items-start gap-3 rounded-xl border border-[#e8e1cb] bg-[#fbf9ee] p-4"><Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 stroke-[1.5] text-[#9b885e]" /><div><h2 className="font-sans text-xs font-bold text-[#4a5e42]">{title}</h2><p className="mt-1.5 text-xs leading-5 text-[#8a8b77]">{text}</p></div></div>)}</div> : null}
        <div className="mx-auto mt-8 flex max-w-[900px] flex-wrap items-center justify-between gap-4 border-t border-[#e1dcc7] pt-5"><p className="flex items-center gap-2 text-xs text-[#879078]"><CircleHelp aria-hidden="true" className="size-4" />Need a hand with your order?</p><Link href="/faq?audience=shopping" className="inline-flex items-center gap-2 text-xs font-semibold text-primary hover:underline">Visit our help & FAQs<ArrowRight aria-hidden="true" className="size-3.5" /></Link></div>
    </div>;
}
