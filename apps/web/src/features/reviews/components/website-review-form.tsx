'use client';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

export function WebsiteReviewForm() {
    const router = useRouter();
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState('');
    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault(); setBusy(true); setMessage('');
        const form = new FormData(event.currentTarget);
        try {
            const response = await fetch('/api/reviews', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ orderId: 'WEBSITE', targetType: 'WEBSITE', rating: Number(form.get('rating')), title: form.get('title'), body: form.get('body') }) });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'Unable to save your review');
            setMessage('Your website review has been saved.'); router.refresh();
        } catch (error) { setMessage(error instanceof Error ? error.message : 'Unable to save your review'); }
        finally { setBusy(false); }
    }
    const field = 'mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-gold';
    return <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold text-primary">Rating<select name="rating" required className={field} defaultValue="5">{[5, 4, 3, 2, 1].map(value => <option key={value} value={value}>{value} star{value === 1 ? '' : 's'}</option>)}</select></label><label className="text-sm font-semibold text-primary">Review title<input name="title" required maxLength={140} className={field} /></label><label className="text-sm font-semibold text-primary sm:col-span-2">Your website experience<textarea name="body" required minLength={10} maxLength={3000} rows={4} className={field} /></label>{message ? <p role="status" className="text-sm text-primary sm:col-span-2">{message}</p> : null}<div className="sm:col-span-2"><button disabled={busy} className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-ivory disabled:opacity-60">{busy ? 'Saving…' : 'Save website review'}</button></div></form>;
}
