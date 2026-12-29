import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { StorefrontShell } from '@/components/storefront/storefront-shell';
import { informationPages } from '@/features/storefront/information-pages';
export async function generateMetadata({ params }: { params: Promise<{ info: string }> }): Promise<Metadata> {
    const { info } = await params;
    const page = Object.prototype.hasOwnProperty.call(informationPages, info) ? informationPages[info] : undefined;
    return { title: page ? `${page.title} | The Makers Bazar` : 'Page not found' };
}
export default async function InformationPage({ params }: { params: Promise<{ info: string }> }) {
    const { info } = await params;
    const page = Object.prototype.hasOwnProperty.call(informationPages, info) ? informationPages[info] : undefined; if (!page) notFound();
    return <StorefrontShell><section className="mx-auto max-w-[1100px] px-6 py-10 md:px-12 md:py-14"><p className="eyebrow">{page.eyebrow}</p><h1 className="mt-3 text-5xl text-primary md:text-6xl">{page.title}</h1><p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground">{page.intro}</p><div className="mt-8 grid gap-4 md:grid-cols-2">{page.sections.map(section => <article key={section.title} className="rounded-2xl border border-border bg-card p-6"><h2 className="text-2xl text-primary">{section.title}</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">{section.body}</p>{section.href ? <Link href={section.href} className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">{section.action} →</Link> : null}</article>)}</div>{info === 'contact' ? <div id="social" className="mt-8 scroll-mt-40 rounded-2xl bg-sand/60 p-6"><h2 className="text-2xl text-primary">Connect with us</h2><p className="mt-3 text-sm text-muted-foreground">Our official social profiles will be linked here once they are confirmed. You can reach our team through the support options above.</p></div> : null}</section></StorefrontShell>;
}
