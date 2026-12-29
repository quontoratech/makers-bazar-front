'use client';

import { useEffect, useState } from 'react';
import { CART_STORAGE_KEY, CART_UPDATED_EVENT, cartQuantity, readCart } from './cart-storage';

export function useCartCount() {
    const [count, setCount] = useState(0);
    useEffect(() => {
        let timer: ReturnType<typeof setTimeout> | undefined;
        let updating = false;
        function update() {
            if (updating) return;
            updating = true;
            try {
                clearTimeout(timer);
                const items = readCart();
                setCount(cartQuantity(items));
                // Refresh as soon as the next reserved item expires, even without a page change.
                const expirations = items.map(item => Date.parse(item.reservationExpiresAt ?? '')).filter(Number.isFinite);
                if (expirations.length) timer = setTimeout(update, Math.min(2147483647, Math.max(50, Math.min(...expirations) - Date.now() + 50)));
            } finally { updating = false; }
        }
        const storageChanged = (event: StorageEvent) => { if (event.key === null || event.key === CART_STORAGE_KEY) update(); };
        const visible = () => { if (document.visibilityState === 'visible') update(); };
        update();
        window.addEventListener(CART_UPDATED_EVENT, update);
        window.addEventListener('storage', storageChanged);
        window.addEventListener('focus', update);
        window.addEventListener('pageshow', update);
        document.addEventListener('visibilitychange', visible);
        return () => {
            clearTimeout(timer);
            window.removeEventListener(CART_UPDATED_EVENT, update);
            window.removeEventListener('storage', storageChanged);
            window.removeEventListener('focus', update);
            window.removeEventListener('pageshow', update);
            document.removeEventListener('visibilitychange', visible);
        };
    }, []);
    return count;
}
