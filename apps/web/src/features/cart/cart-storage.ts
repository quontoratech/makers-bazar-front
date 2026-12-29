'use client';

import { groupCartItems } from './cart-quantities';
import { MarketplaceCartItem } from './types';

export const CART_STORAGE_KEY = 'marketsquare-cart';
export const CART_TOKEN_STORAGE_KEY = 'marketsquare-cart-token';
export const BUY_NOW_STORAGE_KEY = 'marketsquare-buy-now';
export const CART_UPDATED_EVENT = 'marketsquare-cart-updated';

interface CartReservationResult {
    cartToken: string;
    variantId: string;
    quantity: number;
    expiresAt: string;
    saleableStock: number;
    message?: string;
}

function isCartItem(value: unknown): value is MarketplaceCartItem {
    if (!value || typeof value !== 'object') return false;
    const item = value as Partial<MarketplaceCartItem>;
    return Boolean(item.variantId && item.slug && item.name && Number(item.quantity) > 0);
}

function readStoredCart(): MarketplaceCartItem[] {
    if (typeof window === 'undefined') return [];
    try {
        const value = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? '[]') as unknown;
        return Array.isArray(value) ? value.filter(isCartItem) : [];
    } catch {
        return [];
    }
}

function notifyCartUpdated() {
    window.dispatchEvent(new Event(CART_UPDATED_EVENT));
}

async function reservationRequest(
    method: 'POST' | 'DELETE',
    input: { cartToken: string; variantId?: string; quantity?: number },
) {
    const response = await fetch('/api/cart/reservations', {
        method,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(input),
    });
    const result = await response.json() as CartReservationResult;
    if (!response.ok) throw new Error(result.message ?? 'Unable to update the stock reservation');
    return result;
}

export function getCartToken() {
    if (typeof window === 'undefined') return '';
    const existing = localStorage.getItem(CART_TOKEN_STORAGE_KEY);
    if (existing) return existing;
    const existingCartToken = readStoredCart().find(item => item.cartToken)?.cartToken;
    if (existingCartToken) {
        localStorage.setItem(CART_TOKEN_STORAGE_KEY, existingCartToken);
        return existingCartToken;
    }
    const token = typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${crypto.getRandomValues(new Uint32Array(4)).join('-')}`;
    localStorage.setItem(CART_TOKEN_STORAGE_KEY, token);
    return token;
}

export function readCart(): MarketplaceCartItem[] {
    const items = readStoredCart();
    const now = Date.now();
    const active = items.filter(item => !item.reservationExpiresAt || new Date(item.reservationExpiresAt).getTime() > now);
    if (active.length !== items.length && typeof window !== 'undefined') {
        const expired = items.filter(item => !active.includes(item));
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(active));
        notifyCartUpdated();
        for (const item of expired) {
            const cartToken = item.cartToken || getCartToken();
            void reservationRequest('DELETE', { cartToken, variantId: item.variantId }).catch(() => undefined);
        }
    }
    return active;
}

export function writeCart(items: MarketplaceCartItem[]) {
    if (typeof window === 'undefined') return;
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    notifyCartUpdated();
}

async function reserveVariantRows(items: MarketplaceCartItem[], variantId: string) {
    const rows = items.filter(item => item.variantId === variantId);
    const quantity = rows.reduce((sum, item) => sum + item.quantity, 0);
    const limit = Math.min(99, ...rows.map(item => item.maxOrderQuantity ?? 99));
    if (quantity > limit) throw new Error(`This option is limited to ${limit} per basket, including personalized units`);
    const cartToken = getCartToken();
    if (!quantity) { await reservationRequest('DELETE', { cartToken, variantId }); return items; }
    const reservation = await reservationRequest('POST', { cartToken, variantId, quantity });
    const totalAvailable = quantity + reservation.saleableStock;
    return items.map(item => item.variantId !== variantId ? item : { ...item, cartToken, reservationExpiresAt: reservation.expiresAt, stock: Math.max(item.quantity, Math.min(limit - (quantity - item.quantity), totalAvailable - (quantity - item.quantity))) });
}

// Serialize browser mutations so quick additions from different makers cannot overwrite each other.
let pendingCartMutation: Promise<unknown> = Promise.resolve();
function withCartMutation<T>(action: () => Promise<T>): Promise<T> {
    const result = pendingCartMutation.then(action, action);
    pendingCartMutation = result.then(() => undefined, () => undefined);
    return result;
}

export async function addCartItem(item: MarketplaceCartItem) {
    return withCartMutation(async () => {
        const items = readCart(); const existing = items.find(candidate => candidate.key === item.key);
        const next = existing ? items.map(candidate => candidate.key === item.key ? { ...candidate, quantity: candidate.quantity + item.quantity } : candidate) : [...items, item];
        const reserved = await reserveVariantRows(next, item.variantId); writeCart(reserved); return reserved;
    });
}

export async function updateCartItemQuantity(key: string, quantity: number) {
    return withCartMutation(async () => {
        const items = readCart(); const item = items.find(candidate => candidate.key === key); if (!item) return items;
        const nextQuantity = Math.max(1, Math.min(item.stock ?? 99, quantity));
        const next = await reserveVariantRows(items.map(candidate => candidate.key === key ? { ...candidate, quantity: nextQuantity } : candidate), item.variantId);
        writeCart(next); return next;
    });
}

export async function removeCartItem(key: string) {
    return withCartMutation(async () => {
        const items = readCart(); const item = items.find(candidate => candidate.key === key); if (!item) return items;
        const next = await reserveVariantRows(items.filter(candidate => candidate.key !== key), item.variantId);
        writeCart(next); return next;
    });
}

export async function synchronizeCartReservations() {
    return withCartMutation(async () => {
        const items = readCart();
        let synchronized = items;
        for (const item of groupCartItems(items)) synchronized = await reserveVariantRows(synchronized, item.variantId);
        writeCart(synchronized); return synchronized;
    });
}

export function cartQuantity(items = readCart()) {
    return items.reduce((total, item) => {
        const quantity = Number(item.quantity);
        return total + (Number.isSafeInteger(quantity) && quantity > 0 ? quantity : 0);
    }, 0);
}

export function writeBuyNowItem(item: MarketplaceCartItem) {
    if (typeof window === 'undefined') return;
    sessionStorage.setItem(BUY_NOW_STORAGE_KEY, JSON.stringify({ ...item, cartToken: crypto.randomUUID() }));
}

export function readBuyNowItem(): MarketplaceCartItem | null {
    if (typeof window === 'undefined') return null;
    try {
        const value = JSON.parse(sessionStorage.getItem(BUY_NOW_STORAGE_KEY) ?? 'null') as unknown;
        if (!isCartItem(value)) return null;
        if (!value.cartToken) { value.cartToken = crypto.randomUUID(); sessionStorage.setItem(BUY_NOW_STORAGE_KEY, JSON.stringify(value)); }
        return value;
    } catch {
        return null;
    }
}

export function clearBuyNowItem() {
    if (typeof window === 'undefined') return;
    sessionStorage.removeItem(BUY_NOW_STORAGE_KEY);
}
