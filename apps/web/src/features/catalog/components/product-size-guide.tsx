'use client';
import { Ruler, X } from 'lucide-react';
import { useRef } from 'react';
import type { ProductSizeGuide as Guide } from '@/features/vendor-catalog/product-extras';

export function ProductSizeGuide({ guide }: { guide?: Guide }) {
    const dialog = useRef<HTMLDialogElement>(null);
    if (!guide?.enabled) return null;
    return <><button type="button" onClick={() => dialog.current?.showModal()} className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-primary underline underline-offset-4"><Ruler aria-hidden="true" className="size-4" />{guide.title}</button>
        <dialog ref={dialog} aria-label={guide.title} onClick={event => { if (event.target === event.currentTarget) { const r=event.currentTarget.getBoundingClientRect(); if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom) event.currentTarget.close(); } }} className="makers-theme fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-24px)] max-w-2xl overflow-y-auto rounded-2xl border border-primary/15 bg-card p-5 text-foreground shadow-xl backdrop:bg-black/45 sm:p-7">
            <div className="mb-5 flex items-center justify-between gap-3"><h2 className="font-display text-2xl text-primary">{guide.title}</h2><button type="button" aria-label="Close size guide" onClick={() => dialog.current?.close()} className="grid size-10 shrink-0 place-items-center rounded-full border border-primary/20"><X className="size-5" /></button></div>
            {guide.rows.length ? <><p className="mb-3 text-sm text-muted-foreground">Measurements in {guide.unit === 'cm' ? 'centimetres (cm)' : 'inches'}.</p><div className="overflow-x-auto rounded-lg border border-primary/15"><table className="w-full border-collapse text-left text-sm"><thead className="bg-primary text-ivory"><tr>{guide.columns.map((label, i) => <th key={i} scope="col" className="whitespace-nowrap px-4 py-3 font-semibold">{label}</th>)}</tr></thead><tbody>{guide.rows.map((row,i) => <tr key={i} className="border-t border-primary/10 even:bg-secondary">{row.map((cell,j) => j===0 ? <th scope="row" key={j} className="whitespace-nowrap px-4 py-3 font-semibold">{cell}</th> : <td key={j} className="whitespace-nowrap px-4 py-3">{cell}</td>)}</tr>)}</tbody></table></div></> : null}
            {guide.imageUrl ? <img src={guide.imageUrl} alt={`${guide.title} measurements`} className="mt-5 h-auto w-full rounded-lg object-contain" /> : null}
            {guide.instructions ? <p className="mt-5 whitespace-pre-line text-sm leading-7 text-muted-foreground">{guide.instructions}</p> : null}
        </dialog></>;
}
