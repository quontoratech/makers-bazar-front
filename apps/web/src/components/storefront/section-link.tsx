'use client';

import type { AnchorHTMLAttributes, MouseEvent } from 'react';

type SectionLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { href: `#${string}` };

/** Smoothly scroll to existing page content without a server navigation or prefetch. */
export function SectionLink({ href, onClick, children, ...props }: SectionLinkProps) {
    const navigate = (event: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(event);
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (event.currentTarget.hasAttribute('download') || (props.target && props.target !== '_self')) return;

        let id: string;
        try {
            id = decodeURIComponent(href.slice(1));
        } catch {
            return;
        }
        const section = document.getElementById(id);
        if (!section) return;

        event.preventDefault();
        // Next integrates the public History API with its router, preserving Back/Forward.
        if (window.location.hash !== href) window.history.pushState(null, '', href);
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        section.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' });

        // Keyboard users should continue from the destination after following a section link.
        const temporaryTabIndex = !section.hasAttribute('tabindex');
        if (temporaryTabIndex) section.setAttribute('tabindex', '-1');
        section.focus({ preventScroll: true });
        if (temporaryTabIndex) section.addEventListener('blur', () => section.removeAttribute('tabindex'), { once: true });
    };

    return <a {...props} href={href} onClick={navigate}>{children}</a>;
}
