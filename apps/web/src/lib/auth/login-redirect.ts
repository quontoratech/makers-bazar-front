/** Preserve a helpful destination without allowing external URLs or another role's workspace. */
export function loginRedirect(session: { role: string; dashboardPath: string; mustChangePassword?: boolean }, returnTo: unknown): string {
    if (session.mustChangePassword) return '/change-password';
    if (typeof returnTo !== 'string' || !returnTo.startsWith('/') || returnTo.startsWith('//') || /[\\\u0000-\u001f\u007f]/.test(returnTo)) return session.dashboardPath;
    try {
        const target = new URL(returnTo, 'https://makers-bazar.local');
        if (target.origin !== 'https://makers-bazar.local') return session.dashboardPath;
        if (session.role === 'customer' || (session.role === 'vendor' && (target.pathname === '/dashboard/vendor' || target.pathname.startsWith('/dashboard/vendor/')))) {
            return target.pathname + target.search + target.hash;
        }
    } catch { /* Invalid destinations fall back to the assigned workspace. */ }
    return session.dashboardPath;
}
