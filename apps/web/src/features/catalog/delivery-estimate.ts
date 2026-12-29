export interface DeliveryDateRange { earliest: string; latest: string; label: string; sameDay: boolean }

/** Delivery profiles express processing + transit in calendar days. Keep storefront dates in Pakistan time. */
export function deliveryDateRange(minDays: number | null | undefined, maxDays: number | null | undefined, now: Date | string = new Date()): DeliveryDateRange | null {
    if (typeof minDays !== 'number' || typeof maxDays !== 'number' || !Number.isFinite(minDays) || !Number.isFinite(maxDays) || minDays < 0 || maxDays < minDays) return null;
    const current = new Date(now); if (!Number.isFinite(current.getTime())) return null;
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Karachi', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(current);
    const part = (name: string) => Number(parts.find(item => item.type === name)?.value);
    const today = Date.UTC(part('year'), part('month') - 1, part('day'));
    const first = new Date(today + Math.ceil(minDays) * 86400000);
    const last = new Date(today + Math.ceil(maxDays) * 86400000);
    if (!Number.isFinite(first.getTime()) || !Number.isFinite(last.getTime())) return null;
    const format = new Intl.DateTimeFormat('en-PK', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short', ...(first.getUTCFullYear() !== last.getUTCFullYear() || first.getUTCFullYear() !== part('year') ? { year: 'numeric' } : {}) });
    const sameDate = first.getTime() === last.getTime();
    return { earliest: first.toISOString().slice(0, 10), latest: last.toISOString().slice(0, 10), sameDay: maxDays === 0, label: `${maxDays === 0 ? 'Today · ' : ''}${format.format(first)}${sameDate ? '' : ` – ${format.format(last)}`}` };
}
