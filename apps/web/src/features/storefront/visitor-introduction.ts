export const VISITOR_INTRODUCTION_KEY = 'makers:visitor-introduction-seen';
export const VISITOR_INTRODUCTION_DISMISSED = 'makers:visitor-introduction-dismissed';

let dismissedInMemory = false;

export function visitorIntroductionEligible(pathname: string) {
    return !/^\/(cart|checkout|auth|dashboard|login|signup)(\/|$)/.test(pathname);
}

export function hasSeenVisitorIntroduction() {
    if (typeof window === 'undefined') return false;
    if (dismissedInMemory) return true;
    for (const storage of ['localStorage', 'sessionStorage'] as const) {
        try { if (window[storage].getItem(VISITOR_INTRODUCTION_KEY) === '1') return true; }
        catch { /* Keep the introduction usable when browser storage is unavailable. */ }
    }
    return false;
}

export function dismissVisitorIntroduction() {
    if (typeof window === 'undefined') return;
    dismissedInMemory = true;
    for (const storage of ['localStorage', 'sessionStorage'] as const) {
        try { window[storage].setItem(VISITOR_INTRODUCTION_KEY, '1'); }
        catch { /* The in-memory flag still prevents repeats during this visit. */ }
    }
    window.dispatchEvent(new Event(VISITOR_INTRODUCTION_DISMISSED));
}
